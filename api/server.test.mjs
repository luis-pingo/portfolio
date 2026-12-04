// Pruebas de seguridad y de comportamiento del servicio de contacto. Se ejecutan con: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from './server.mjs';

const ORIGIN = 'http://sitio.test';
const CRLF = String.fromCharCode(13, 10);

async function arrancar(extra = {}) {
  const clock = { t: 1_700_000_000_000 };
  const app = createApp({ transport: 'memory', mailTo: 'dueno@example.com', mailFrom: 'web@example.com', allowedOrigins: ORIGIN, secret: 'secreto-de-pruebas', now: () => clock.t, ...extra });
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port;
  const raw = (method, path, { headers = {}, body } = {}) => new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path, headers }, (res) => {
      let d = ''; res.on('data', (x) => (d += x)); res.on('end', () => { let j = null; try { j = JSON.parse(d); } catch {} resolve({ status: res.statusCode, headers: res.headers, json: j, text: d }); });
    });
    req.on('error', reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
  const token = async () => { const r = await raw('GET', '/api/contact/token', { headers: { Origin: ORIGIN } }); clock.t += 5000; return r.json.token; };
  const enviar = async (campos = {}, { headers = {}, conToken = true } = {}) => {
    const body = { nombre: 'Persona de prueba', correo: 'persona@ejemplo.com', mensaje: 'Hola, quiero cotizar un proyecto de ERP.', web: '', ...campos };
    if (conToken && body.token === undefined) body.token = await token();
    return raw('POST', '/api/contact', { headers: { Origin: ORIGIN, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  };
  const cerrar = () => new Promise((r) => app.server.close(r));
  return { ...app, raw, token, enviar, clock, cerrar };
}

test('un mensaje válido llega al correo del dueño, en texto plano', async () => {
  const s = await arrancar();
  const r = await s.enviar();
  assert.equal(r.status, 200); assert.deepEqual(r.json, { ok: true });
  assert.equal(s.outbox.length, 1);
  const m = s.outbox[0];
  assert.equal(m.to, 'dueno@example.com'); assert.equal(m.from, 'web@example.com'); assert.equal(m.replyTo, 'persona@ejemplo.com');
  assert.ok(m.text.includes('Hola, quiero cotizar')); assert.equal(m.html, undefined);
  await s.cerrar();
});

test('LÍMITE: solo 3 envíos por visitante; el 4.º recibe 429', async () => {
  const s = await arrancar();
  for (let i = 0; i < 3; i++) { assert.equal((await s.enviar({ correo: 'u' + i + '@ejemplo.com' })).status, 200); s.clock.t += 21_000; }
  const r = await s.enviar({ correo: 'nuevo@ejemplo.com' }); // correo distinto: aquí frena el límite por IP
  assert.equal(r.status, 429); assert.equal(r.json.error, 'limite'); assert.ok(Number(r.headers['retry-after']) > 0);
  assert.equal(s.outbox.length, 3);
  await s.cerrar();
});

test('LÍMITE: el límite vuelve a abrirse pasadas 24 horas', async () => {
  const s = await arrancar();
  for (let i = 0; i < 3; i++) { await s.enviar(); s.clock.t += 21_000; }
  assert.equal((await s.enviar()).status, 429);
  s.clock.t += 24 * 3600 * 1000;
  assert.equal((await s.enviar()).status, 200);
  await s.cerrar();
});

test('LÍMITE: dos envíos seguidos (menos de 20 s) → el segundo se rechaza', async () => {
  const s = await arrancar();
  assert.equal((await s.enviar()).status, 200);
  const r = await s.enviar();
  assert.equal(r.status, 429); assert.equal(r.json.error, 'muy_seguido');
  await s.cerrar();
});

test('LÍMITE: equivocarse al escribir no gasta los envíos', async () => {
  const s = await arrancar();
  for (let i = 0; i < 4; i++) { assert.equal((await s.enviar({ correo: 'no-es-un-correo' })).status, 400); }
  for (let i = 0; i < 3; i++) { assert.equal((await s.enviar()).status, 200); s.clock.t += 21_000; }
  assert.equal(s.outbox.length, 3);
  await s.cerrar();
});

test('LÍMITE: inundar con intentos inválidos acaba en 429', async () => {
  const s = await arrancar({ maxTries: 5 });
  const estados = [];
  for (let i = 0; i < 8; i++) estados.push((await s.enviar({ correo: 'x' })).status);
  assert.ok(estados.includes(429)); assert.equal(s.outbox.length, 0);
  await s.cerrar();
});

test('LÍMITE: cambiar la cabecera X-Forwarded-For NO permite evadir el límite', async () => {
  const s = await arrancar();
  for (let i = 0; i < 3; i++) { await s.enviar({}, { headers: { 'X-Forwarded-For': '8.8.8.' + i } }); s.clock.t += 21_000; }
  const r = await s.enviar({}, { headers: { 'X-Forwarded-For': '1.2.3.4' } });
  assert.equal(r.status, 429); assert.equal(s.outbox.length, 3);
  await s.cerrar();
});

test('LÍMITE GLOBAL: tope total aunque cambien los visitantes', async () => {
  const s = await arrancar({ globalMax: 2, maxPerIp: 99 });
  s.clock.t += 0;
  assert.equal((await s.enviar()).status, 200); s.clock.t += 21_000;
  assert.equal((await s.enviar()).status, 200); s.clock.t += 21_000;
  const r = await s.enviar();
  assert.equal(r.status, 429); assert.equal(r.json.error, 'limite_global');
  await s.cerrar();
});

test('BOTS: el campo señuelo relleno responde ok pero no envía nada', async () => {
  const s = await arrancar();
  const r = await s.enviar({ web: 'http://spam.example' });
  assert.equal(r.status, 200); assert.equal(s.outbox.length, 0);
  await s.cerrar();
});

test('BOTS: sin token, token falso, manipulado, reutilizado, demasiado rápido y caducado', async () => {
  const s = await arrancar();
  assert.equal((await s.raw('POST', '/api/contact', { headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: 'Ana', correo: 'a@b.co', mensaje: 'Mensaje de prueba largo', token: '' }) })).status, 400);
  s.clock.t += 21_000;
  assert.equal((await s.enviar({ token: '123.abc.firmafalsa' })).status, 400);
  s.clock.t += 21_000;
  const buen = await s.token();
  const partes = buen.split('.'); partes[0] = String(Number(partes[0]) - 1);
  assert.equal((await s.enviar({ token: partes.join('.') })).status, 400);
  s.clock.t += 21_000;
  const t1 = await s.token();
  assert.equal((await s.enviar({ token: t1 })).status, 200); s.clock.t += 21_000;
  const reuso = await s.enviar({ token: t1 });
  assert.equal(reuso.status, 400); assert.equal(reuso.json.error, 'usado'); s.clock.t += 21_000;
  const rapido = await s.raw('GET', '/api/contact/token', { headers: { Origin: ORIGIN } });
  const r2 = await s.enviar({ token: rapido.json.token });
  assert.equal(r2.status, 400); assert.equal(r2.json.error, 'rapido'); s.clock.t += 21_000;
  const viejo = (await s.raw('GET', '/api/contact/token', { headers: { Origin: ORIGIN } })).json.token;
  s.clock.t += 3 * 3600 * 1000;
  const r3 = await s.enviar({ token: viejo });
  assert.equal(r3.status, 400); assert.equal(r3.json.error, 'caducado');
  assert.equal(s.outbox.length, 1);
  await s.cerrar();
});

test('INYECCIÓN DE CABECERAS: saltos de línea en el nombre no llegan al asunto ni crean Bcc/Cc', async () => {
  const s = await arrancar();
  const r = await s.enviar({ nombre: 'Ana' + CRLF + 'Bcc: victima@ejemplo.com' + CRLF + 'Subject: hackeado' });
  assert.equal(r.status, 200);
  const m = s.outbox[0];
  assert.ok(!/[\r\n]/.test(m.subject)); assert.equal(m.bcc, undefined); assert.equal(m.cc, undefined);
  assert.equal(m.to, 'dueno@example.com');
  await s.cerrar();
});

test('INYECCIÓN DE CABECERAS: un correo con saltos de línea, comas o varios destinatarios se rechaza', async () => {
  const s = await arrancar();
  const malos = ['a@b.co' + CRLF + 'Bcc: x@y.co', 'a@b.co, x@y.co', 'a@b.co;x@y.co', '<a@b.co>', '"a b"@c.co', 'a b@c.co', 'a@b', '@b.co', 'a@b.co' + CRLF + 'x'];
  for (const c of malos) { s.clock.t += 21_000; const r = await s.enviar({ correo: c }); assert.equal(r.status, 400, 'debió rechazar: ' + JSON.stringify(c)); }
  assert.equal(s.outbox.length, 0);
  // Espacios o saltos de línea SOLO al final se limpian: el destinatario queda exactamente a@b.co, sin cabeceras extra
  s.clock.t += 21_000;
  assert.equal((await s.enviar({ correo: 'a@b.co ' + CRLF })).status, 200);
  assert.equal(s.outbox[0].replyTo, 'a@b.co');
  await s.cerrar();
});

test('XSS / HTML: el contenido se envía como texto, nunca como HTML', async () => {
  const s = await arrancar();
  await s.enviar({ mensaje: '<script>alert(1)</script> <img src=x onerror=alert(1)> mensaje largo' });
  const m = s.outbox[0];
  assert.equal(m.html, undefined); assert.ok(m.text.includes('<script>'));
  await s.cerrar();
});

test('LIMPIEZA: caracteres de control y el nombre se recortan; emojis y acentos se conservan', async () => {
  const s = await arrancar();
  const r = await s.enviar({ nombre: 'Ñandú 🚀' + String.fromCharCode(0, 7) + 'x'.repeat(200), mensaje: 'Acentos áéíóú y emoji 🚀 ' + String.fromCharCode(0) + 'fin del mensaje' });
  assert.equal(r.status, 200);
  const m = s.outbox[0];
  assert.ok(!m.text.includes(String.fromCharCode(0))); assert.ok(m.text.includes('🚀')); assert.ok(m.subject.length < 100);
  await s.cerrar();
});

test('TAMAÑO: cuerpo gigante → 413 (por cabecera y por transmisión), mensaje largo → recortado a 2000', async () => {
  const s = await arrancar();
  const grande = JSON.stringify({ nombre: 'a', correo: 'a@b.co', mensaje: 'x'.repeat(20000), token: 't' });
  const r = await s.raw('POST', '/api/contact', { headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'Content-Length': String(grande.length) }, body: grande });
  assert.equal(r.status, 413);
  s.clock.t += 21_000;
  const r2 = await s.enviar({ mensaje: 'y'.repeat(1900) });
  assert.equal(r2.status, 200);
  await s.cerrar();
});

test('FORMATO: tipo de contenido, método, ruta, JSON roto, tipos incorrectos', async () => {
  const s = await arrancar();
  const h = { Origin: ORIGIN };
  assert.equal((await s.raw('POST', '/api/contact', { headers: { ...h, 'Content-Type': 'text/plain' }, body: 'hola' })).status, 415);
  assert.equal((await s.raw('GET', '/api/contact', { headers: h })).status, 405);
  assert.equal((await s.raw('PUT', '/api/contact', { headers: h })).status, 405);
  assert.equal((await s.raw('GET', '/admin', { headers: h })).status, 404);
  assert.equal((await s.raw('GET', '/api/contact/../../etc/passwd', { headers: h })).status, 404);
  s.clock.t += 21_000;
  assert.equal((await s.raw('POST', '/api/contact', { headers: { ...h, 'Content-Type': 'application/json' }, body: '{roto' })).status, 400);
  s.clock.t += 21_000;
  assert.equal((await s.raw('POST', '/api/contact', { headers: { ...h, 'Content-Type': 'application/json' }, body: '[1,2,3]' })).status, 400);
  s.clock.t += 21_000;
  assert.equal((await s.raw('POST', '/api/contact', { headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: { a: 1 }, correo: ['x'], mensaje: 5, token: null }) })).status, 400);
  await s.cerrar();
});

test('POLLUTION: __proto__ y campos extra no rompen nada ni se usan', async () => {
  const s = await arrancar();
  const body = '{"__proto__":{"to":"atacante@example.com"},"constructor":{"x":1},"to":"atacante@example.com","bcc":"atacante@example.com","nombre":"Ana","correo":"a@b.co","mensaje":"Mensaje de prueba largo","web":"","token":"' + (await s.token()) + '"}';
  const r = await s.raw('POST', '/api/contact', { headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body });
  assert.equal(r.status, 200);
  const m = s.outbox[0];
  assert.equal(m.to, 'dueno@example.com'); assert.equal(m.bcc, undefined); assert.equal(({}).to, undefined);
  await s.cerrar();
});

test('CORS / ORIGEN: orígenes ajenos o sin origen reciben 403; nunca se usa *', async () => {
  const s = await arrancar();
  const cuerpo = JSON.stringify({ nombre: 'Ana', correo: 'a@b.co', mensaje: 'Mensaje de prueba largo', token: 'x' });
  for (const origen of ['http://malo.example', 'null', 'http://sitio.test.malo.example', 'https://sitio.test']) {
    assert.equal((await s.raw('POST', '/api/contact', { headers: { Origin: origen, 'Content-Type': 'application/json' }, body: cuerpo })).status, 403, origen);
    assert.equal((await s.raw('OPTIONS', '/api/contact', { headers: { Origin: origen } })).status, 403, origen);
    assert.equal((await s.raw('GET', '/api/contact/token', { headers: { Origin: origen } })).status, 403, origen);
  }
  assert.equal((await s.raw('POST', '/api/contact', { headers: { 'Content-Type': 'application/json' }, body: cuerpo })).status, 403);
  const ok = await s.raw('OPTIONS', '/api/contact', { headers: { Origin: ORIGIN } });
  assert.equal(ok.status, 204); assert.equal(ok.headers['access-control-allow-origin'], ORIGIN); assert.equal(ok.headers['access-control-allow-methods'], 'POST');
  assert.notEqual(ok.headers['access-control-allow-origin'], '*');
  await s.cerrar();
});

test('CABECERAS de seguridad en todas las respuestas', async () => {
  const s = await arrancar();
  for (const r of [await s.raw('GET', '/nada'), await s.raw('GET', '/api/contact/token', { headers: { Origin: ORIGIN } }), await s.raw('GET', '/api/contact', { headers: { Origin: ORIGIN } })]) {
    assert.equal(r.headers['x-content-type-options'], 'nosniff'); assert.equal(r.headers['cache-control'], 'no-store');
    assert.match(r.headers['content-security-policy'], /default-src 'none'/); assert.equal(r.headers['referrer-policy'], 'no-referrer');
    assert.equal(r.headers['x-powered-by'], undefined);
  }
  await s.cerrar();
});

test('FALLOS: sin configuración → 503; si el correo falla → 502 sin revelar detalles', async () => {
  const sin = await arrancar({ transport: null, mailTo: '' });
  assert.equal((await sin.enviar()).status, 503); await sin.cerrar();
  const roto = await arrancar({ transport: { sendMail: async () => { throw new Error('SMTP usuario=secreto clave=1234 host=interno'); } } });
  const r = await roto.enviar();
  assert.equal(r.status, 502); assert.ok(!r.text.includes('secreto') && !r.text.includes('1234') && !r.text.includes('interno'));
  await roto.cerrar();
});

test('LÍMITE por CORREO: 3 por correo aunque el límite por IP sea alto; otro correo sí pasa', async () => {
  const s = await arrancar({ maxPerIp: 99 });
  for (let i = 0; i < 3; i++) { assert.equal((await s.enviar({ correo: 'ana@ejemplo.com' })).status, 200); s.clock.t += 21_000; }
  const r = await s.enviar({ correo: 'ana@ejemplo.com' });
  assert.equal(r.status, 429); assert.equal(r.json.error, 'limite_correo');
  s.clock.t += 21_000;
  assert.equal((await s.enviar({ correo: 'otra@ejemplo.com' })).status, 200);
  assert.equal(s.outbox.length, 4);
  await s.cerrar();
});

test('LÍMITE por CORREO: variantes del mismo Gmail (puntos, +etiqueta, mayúsculas, googlemail) cuentan como uno', async () => {
  const s = await arrancar({ maxPerIp: 99 });
  for (const c of ['ana.perez@gmail.com', 'anaperez+promo@gmail.com', 'ANA.PEREZ@googlemail.com']) { assert.equal((await s.enviar({ correo: c })).status, 200); s.clock.t += 21_000; }
  const r = await s.enviar({ correo: 'a.n.a.perez+otra@gmail.com' });
  assert.equal(r.status, 429); assert.equal(r.json.error, 'limite_correo');
  await s.cerrar();
});
