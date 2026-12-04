// Prueba de la cuenta de correo: verifica la conexión y envía UN correo de prueba a MAIL_TO.
// No imprime nunca la contraseña. Uso:  docker compose run --rm api node test-send.mjs
import nodemailer from 'nodemailer';
const e = (k) => process.env[k] || '';
const faltan = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_TO', 'MAIL_FROM'].filter((k) => !e(k));
if (faltan.length) { console.error('Faltan estos valores en .env.api: ' + faltan.join(', ')); process.exit(1); }
const t = nodemailer.createTransport({ host: e('SMTP_HOST'), port: Number(e('SMTP_PORT') || 587), secure: e('SMTP_SECURE') === '1', auth: { user: e('SMTP_USER'), pass: e('SMTP_PASS') }, connectionTimeout: 10000, socketTimeout: 15000 });
try {
  await t.verify();
  console.log('1/2 Conexión y credenciales correctas.');
  await t.sendMail({ from: e('MAIL_FROM'), to: e('MAIL_TO'), subject: 'Prueba del formulario de contacto', text: 'Si lees esto, el envío desde tu página funciona.' });
  console.log('2/2 Correo de prueba enviado a ' + e('MAIL_TO') + '. Revisa tu bandeja (y spam la primera vez).');
} catch (err) {
  console.error('Falló: ' + (err.code || '') + ' ' + (err.responseCode || '') + ' ' + String(err.message).split('\n')[0]);
  process.exit(2);
}
