// Servicio mínimo del formulario de contacto.
// Diseño: pocas piezas y pocas dependencias (solo nodemailer) para reducir la superficie de ataque.
// Nada de lo que escribe el visitante se usa en cabeceras ni en HTML: el correo sale en texto plano.
import http from 'node:http';
import crypto from 'node:crypto';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const env = (k, d) => process.env[k] ?? d;

export function createApp(cfg = {}) {
  const c = {
    allowedOrigins: (cfg.allowedOrigins ?? env('ALLOWED_ORIGINS', 'http://localhost:4321')).split(',').map((s) => s.trim()).filter(Boolean),
    maxPerIp: Number(cfg.maxPerIp ?? env('MAX_PER_IP', 3)),            // mensajes por IP...
    maxPerEmail: Number(cfg.maxPerEmail ?? env('MAX_PER_EMAIL', 3)),   // ...y por correo (cada límite cubre lo que el otro no)
    windowMs: Number(cfg.windowMs ?? env('WINDOW_MS', 24 * 3600 * 1000)), // ...en esta ventana (24 h)
    minGapMs: Number(cfg.minGapMs ?? env('MIN_GAP_MS', 20000)),         // espera mínima entre dos intentos
    maxTries: Number(cfg.maxTries ?? env('MAX_TRIES', 20)),             // intentos por visitante...
    triesWindowMs: Number(cfg.triesWindowMs ?? env('TRIES_WINDOW_MS', 10 * 60 * 1000)), // ...cada 10 min
    globalMax: Number(cfg.globalMax ?? env('GLOBAL_MAX', 40)),          // tope total por ventana: válvula de seguridad
    minFillMs: Number(cfg.minFillMs ?? env('MIN_FILL_MS', 4000)),       // un humano no llena el formulario en menos de esto
    maxFillMs: Number(cfg.maxFillMs ?? env('MAX_FILL_MS', 2 * 3600 * 1000)),
    maxBody: Number(cfg.maxBody ?? env('MAX_BODY', 8 * 1024)),
    trustProxy: (cfg.trustProxy ?? env('TRUST_PROXY', '0')) === '1',
    secret: cfg.secret ?? env('FORM_SECRET', crypto.randomBytes(32).toString('hex')),
    mailTo: cfg.mailTo ?? env('MAIL_TO', ''),
    mailFrom: cfg.mailFrom ?? env('MAIL_FROM', env('SMTP_USER', '')),
    now: cfg.now ?? (() => Date.now()),
  };
  const outbox = []; // solo se usa con transporte "memory" (pruebas)
  const transport = cfg.transport ?? (env('SMTP_HOST', '')
    ? nodemailer.createTransport({ host: env('SMTP_HOST'), port: Number(env('SMTP_PORT', 587)), secure: env('SMTP_SECURE', '0') === '1', auth: env('SMTP_USER', '') ? { user: env('SMTP_USER'), pass: env('SMTP_PASS', '') } : undefined, connectionTimeout: 8000, socketTimeout: 12000 })
    : (env("MAIL_MODE", "") === "log" ? { sendMail: async (m) => console.log("[correo simulado]", m.subject, "->", m.to) } : null));

  const hits = new Map();          // ip -> marcas de ENVÍOS reales (o bots atrapados)
  const emailHits = new Map();     // correo normalizado -> marcas de envíos
  const tries = new Map();         // ip -> marcas de intentos (cualquier POST aceptable), límite holgado contra inundaciones
  let globalHits = [];
  const usedNonces = new Map();    // nonce -> expira

  const hashIp = (ip) => crypto.createHash('sha256').update(c.secret + ip).digest('hex').slice(0, 10);
  const emailKey = (e) => { const p = e.toLowerCase().split('@'); let l = p[0], d = p[1] || ''; if (d === 'googlemail.com') d = 'gmail.com'; l = l.split('+')[0]; if (d === 'gmail.com') l = l.split('.').join(''); return l + '@' + d; };
  const prune = (arr, t) => arr.filter((x) => t - x < c.windowMs);

  function clientIp(req) {
    const ra = req.socket.remoteAddress || '';
    const direct = ra.replace(/^::ffff:/, '');
    // Solo se confía en X-Forwarded-For si la petición llega desde el proxy local (Nginx) y está activado
    if (c.trustProxy && (direct === '127.0.0.1' || direct === '::1' || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(direct))) {
      const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
      if (net.isIP(xff)) return xff;
    }
    return direct;
  }

  const sign = (payload) => crypto.createHmac('sha256', c.secret).update(payload).digest('base64url');
  function makeToken() { const p = `${c.now()}.${crypto.randomBytes(8).toString('hex')}`; return `${p}.${sign(p)}`; }
  function checkToken(tok) {
    if (typeof tok !== 'string' || tok.length > 100) return 'token';
    const parts = tok.split('.');
    if (parts.length !== 3) return 'token';
    const p = `${parts[0]}.${parts[1]}`;
    const good = Buffer.from(sign(p)), got = Buffer.from(parts[2]);
    if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) return 'token';
    const age = c.now() - Number(parts[0]);
    if (!(age >= c.minFillMs)) return 'rapido';
    if (age > c.maxFillMs) return 'caducado';
    const t = c.now();
    for (const [k, exp] of usedNonces) if (exp < t) usedNonces.delete(k);
    if (usedNonces.has(parts[1])) return 'usado';
    usedNonces.set(parts[1], t + c.maxFillMs);
    return null;
  }

  const clean = (s, max) => String(s).replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, (ch) => (ch === '\n' || ch === '\t' ? ch : '')).trim().slice(0, max);
  const oneLine = (s, max) => clean(s, max * 2).replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max);
  const EMAIL = /^[^\s@<>(),;:"'\\\[\]]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9.-]{0,251}[A-Za-z0-9])?\.[A-Za-z]{2,24}$/;

  function baseHeaders(extra = {}) {
    return { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", 'Cross-Origin-Resource-Policy': 'same-site', ...extra };
  }
  function send(res, status, body, extra) { res.writeHead(status, baseHeaders(extra)); res.end(JSON.stringify(body)); }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://x');
    const origin = req.headers.origin;
    const originOk = !!origin && c.allowedOrigins.includes(origin);
    const cors = originOk ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };

    if (url.pathname === '/api/contact/token' && req.method === 'GET') {
      if (origin && !originOk) return send(res, 403, { error: 'origen' });
      return send(res, 200, { token: makeToken() }, cors);
    }
    if (url.pathname !== '/api/contact') return send(res, 404, { error: 'no_encontrado' });
    if (req.method === 'OPTIONS') {
      if (!originOk) return send(res, 403, { error: 'origen' });
      res.writeHead(204, baseHeaders({ ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' })); return res.end();
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'metodo' }, { Allow: 'POST' });
    if (!originOk) return send(res, 403, { error: 'origen' });
    if (!/^application\/json(\s*;|$)/i.test(String(req.headers['content-type'] || ''))) return send(res, 415, { error: 'tipo' }, cors);
    const declared = Number(req.headers['content-length'] || 0);
    if (declared > c.maxBody) return send(res, 413, { error: 'muy_grande' }, cors);

    // Límite de intentos (holgado): frena inundaciones de peticiones sin castigar a quien se equivoca al escribir
    const t = c.now();
    const ip = clientIp(req);
    const tr = (tries.get(ip) || []).filter((x) => t - x < c.triesWindowMs);
    if (tr.length >= c.maxTries) return send(res, 429, { error: 'muchos_intentos' }, { ...cors, 'Retry-After': String(Math.ceil(c.triesWindowMs / 1000)) });
    tr.push(t); tries.set(ip, tr);
    if (tries.size > 5000) for (const [k, v] of tries) if (!v.some((x) => t - x < c.triesWindowMs)) tries.delete(k);

    let raw = '';
    try {
      raw = await new Promise((resolve, reject) => {
        let size = 0; const parts = [];
        req.on('data', (d) => { size += d.length; if (size > c.maxBody) { reject(Object.assign(new Error('big'), { code: 413 })); req.destroy(); return; } parts.push(d); });
        req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
        req.on('error', reject);
      });
    } catch (e) { return e.code === 413 ? send(res, 413, { error: 'muy_grande' }, cors) : send(res, 400, { error: 'lectura' }, cors); }

    let b;
    try { b = JSON.parse(raw); } catch { return send(res, 400, { error: 'json' }, cors); }
    if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { error: 'json' }, cors);
    for (const k of ['nombre', 'correo', 'mensaje', 'token']) if (typeof b[k] !== 'string') return send(res, 400, { error: 'campos' }, cors);

    // Límite estricto de envíos reales por visitante (por defecto 3 cada 24 h) y tope global
    const quota = (ek) => {
      if (ek) { const el = prune(emailHits.get(ek) || [], t); if (el.length >= c.maxPerEmail) return { s: 429, e: 'limite_correo', h: String(Math.ceil((c.windowMs - (t - el[0])) / 1000)) }; }
      const list = prune(hits.get(ip) || [], t); globalHits = prune(globalHits, t);
      if (list.length && t - list[list.length - 1] < c.minGapMs) return { s: 429, e: 'muy_seguido', h: String(Math.ceil((c.minGapMs - (t - list[list.length - 1])) / 1000)) };
      if (list.length >= c.maxPerIp) return { s: 429, e: 'limite', h: String(Math.ceil((c.windowMs - (t - list[0])) / 1000)) };
      if (globalHits.length >= c.globalMax) return { s: 429, e: 'limite_global', h: '3600' };
      return null;
    };
    const take = (ek) => { if (ek) { const el = prune(emailHits.get(ek) || [], t); el.push(t); emailHits.set(ek, el); if (emailHits.size > 5000) for (const [k, v] of emailHits) if (!prune(v, t).length) emailHits.delete(k); }
       const list = prune(hits.get(ip) || [], t); list.push(t); hits.set(ip, list); globalHits.push(t); if (hits.size > 5000) for (const [k, v] of hits) if (!prune(v, t).length) hits.delete(k); };

    // Señuelo: un campo invisible que solo los bots rellenan. Se responde "ok" sin enviar nada, pero gasta su cuota.
    if (typeof b.web === 'string' && b.web.length > 0) { const q0 = quota(); if (!q0) take(); return send(res, 200, { ok: true }, cors); }

    const tokErr = checkToken(b.token);
    if (tokErr) return send(res, 400, { error: tokErr }, cors);

    const nombre = oneLine(b.nombre, 80), correo = oneLine(b.correo, 120), mensaje = clean(b.mensaje, 2000);
    if (nombre.length < 2) return send(res, 400, { error: 'nombre' }, cors);
    if (!EMAIL.test(correo)) return send(res, 400, { error: 'correo' }, cors);
    if (mensaje.length < 10) return send(res, 400, { error: 'mensaje' }, cors);

    if (!transport || !c.mailTo || !c.mailFrom) return send(res, 503, { error: 'no_configurado' }, cors);
    const ek = emailKey(correo);
    const q = quota(ek);
    if (q) return send(res, q.s, { error: q.e }, { ...cors, 'Retry-After': q.h });
    take(ek);
    const mail = {
      from: c.mailFrom, to: c.mailTo, replyTo: correo,
      subject: `Contacto web · ${nombre.slice(0, 60)}`,
      text: `Mensaje desde el formulario del portafolio\n\nNombre: ${nombre}\nCorreo: ${correo}\n\n${mensaje}\n\n— visitante ${hashIp(ip)}`,
    };
    try {
      if (transport === 'memory') outbox.push(mail); else await transport.sendMail(mail);
    } catch { return send(res, 502, { error: 'envio' }, cors); }
    return send(res, 200, { ok: true }, cors);
  }

  const server = http.createServer((req, res) => { handle(req, res).catch(() => { if (!res.headersSent) send(res, 500, { error: 'interno' }); else res.end(); }); });
  server.requestTimeout = 15000; server.headersTimeout = 10000; server.keepAliveTimeout = 5000; server.maxHeadersCount = 40;
  return { server, outbox, config: c };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { server, config } = createApp();
  const port = Number(env('PORT', 3000));
  if (!process.env.FORM_SECRET) console.warn('FORM_SECRET no definido: se usa uno aleatorio (los tokens se invalidan al reiniciar).');
  if (!config.mailTo) console.warn('MAIL_TO no definido: el servicio responderá 503 hasta configurarlo.');
  server.listen(port, env('HOST', '0.0.0.0'), () => console.log(`API de contacto escuchando en :${port}`));
}
