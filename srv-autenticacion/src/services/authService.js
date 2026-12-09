const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const repo = require('../repositories/authRepository');
const { allowedRedirect } = require('../config/origins');
const Cuenta = require('../models/Cuenta');

const validationError = message => Object.assign(new Error(message), { status: 400, publicMessage: message, detalles: [message] });
const buildAccount = body => { try { return new Cuenta(body || {}); } catch (error) { throw validationError(error.message); } };

async function sendVerificationEmail({ to_email, to_name, verification_code }) {
  const required = ['EMAILJS_SERVICE_ID', 'EMAILJS_TEMPLATE_ID', 'EMAILJS_PUBLIC_KEY', 'EMAILJS_PRIVATE_KEY'];
  if (required.some(name => !process.env[name])) throw Object.assign(new Error('Falta la configuracion de EmailJS'), { status: 503, publicMessage: 'El servicio de correo no esta configurado' });
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service_id: process.env.EMAILJS_SERVICE_ID, template_id: process.env.EMAILJS_TEMPLATE_ID, user_id: process.env.EMAILJS_PUBLIC_KEY, accessToken: process.env.EMAILJS_PRIVATE_KEY, template_params: { to_email, to_name, verification_code } }) });
    if (!response.ok) { const reason = await response.text().catch(() => ''); console.error('EmailJS rechazo el envio', response.status, reason); throw new Error(`EmailJS ${response.status}: ${reason}`); }
  } catch (error) { console.error('EmailJS no disponible', error.message); throw Object.assign(new Error('No fue posible enviar el correo'), { status: 503, publicMessage: 'El servicio de correo no esta disponible' }); }
}

function sign(account) { return jwt.sign({ sub: account.id, correo: account.correo }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '2h' }); }

exports.register = async body => { const account = buildAccount(body); if (await repo.findByEmail(account.correo)) throw Object.assign(new Error('El correo ya esta registrado'), { status: 409 }); const salt = await bcrypt.genSalt(12); const hash = await bcrypt.hash(account.password, salt); const created = await repo.create({ correo: account.correo, nombre: account.nombre, password_hash: hash, salt }); const code = String(crypto.randomInt(100000, 999999)); await repo.code(created.id, crypto.createHash('sha256').update(code).digest('hex'), new Date(Date.now() + 15 * 60000)); await sendVerificationEmail({ to_email: created.correo, to_name: created.nombre, verification_code: code }); return { id: created.id, correo: created.correo, nombre: created.nombre, verificada: false }; };
exports.verify = async ({ correo, codigo } = {}) => { const normalized = String(correo || '').trim().toLowerCase(); const raw = String(codigo || '').trim(); if (!/^\S+@\S+\.\S+$/.test(normalized)) throw validationError('correo invalido'); if (!/^\d{6}$/.test(raw)) throw validationError('codigo debe tener 6 digitos'); const hash = crypto.createHash('sha256').update(raw).digest('hex'); const row = await repo.findPendingCodeByEmail(normalized); if (!row) throw validationError('Codigo invalido, vencido o bloqueado'); if (row.codigo_hash !== hash) { await repo.failCode(row.id); throw validationError('Codigo invalido'); } await repo.useCode(row.id); return repo.verify(row.cuenta_id); };
exports.resendVerification = async correo => { const normalized = String(correo || '').trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(normalized)) throw validationError('correo invalido'); const account = await repo.findByEmail(normalized); if (!account) throw Object.assign(new Error('Cuenta no encontrada'), { status: 404 }); if (account.verificada) return { mensaje: 'La cuenta ya esta verificada' }; const code = String(crypto.randomInt(100000, 999999)); await repo.code(account.id, crypto.createHash('sha256').update(code).digest('hex'), new Date(Date.now() + 15 * 60000)); await sendVerificationEmail({ to_email: account.correo, to_name: account.nombre, verification_code: code }); return { mensaje: 'Codigo reenviado' }; };
exports.login = async ({ correo, password } = {}) => { const normalized = String(correo || '').trim().toLowerCase(); if (!normalized || !password) throw validationError('correo y password son obligatorios'); const account = await repo.findByEmail(normalized); if (!account || !await bcrypt.compare(password, account.password_hash || '')) throw Object.assign(new Error('Credenciales incorrectas'), { status: 401 }); if (!account.verificada) throw Object.assign(new Error('La cuenta no esta verificada'), { status: 403 }); return { token: sign(account), cuenta: { id: account.id, correo: account.correo, nombre: account.nombre } }; };
exports.profile = id => repo.findById(id);

const providerConfig = { google: { authorize: 'https://accounts.google.com/o/oauth2/v2/auth', scope: 'openid email profile' }, facebook: { authorize: 'https://www.facebook.com/v19.0/dialog/oauth', scope: 'email,public_profile' } };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const sha256 = value => crypto.createHash('sha256').update(String(value)).digest('hex');

// El state lleva la direccion de retorno de la app (validada) para volver al mismo cliente que inicio el ingreso.
exports.redirectFromState = state => {
  const encoded = String(state || '').split('.')[1];
  if (!encoded) return null;
  try { return allowedRedirect(Buffer.from(encoded, 'base64url').toString('utf8')); } catch { return null; }
};

exports.oauthStart = async (provider, redirect) => {
  const cfg = providerConfig[provider];
  let state = crypto.randomBytes(24).toString('hex');
  if (redirect) {
    const safe = allowedRedirect(redirect);
    if (!safe) throw Object.assign(new Error('redirect no permitido'), { status: 400, publicMessage: 'La direccion de retorno de la app no esta permitida. Agrega el origen a CORS_ORIGINS.' });
    state += '.' + Buffer.from(safe, 'utf8').toString('base64url');
  }
  console.log('OAuth iniciado', provider, redirect ? 'con retorno a la app' : 'sin retorno');
  await Promise.race([repo.saveState(state), new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('Timeout al guardar OAuth state'), { status: 503, publicMessage: 'Base de datos temporalmente no disponible' })), 10000))]);
  const base = process.env.PUBLIC_BASE_URL || 'http://localhost:3001'; const callback = `${base}/api/auth/${provider}/callback`; const clientId = provider === 'google' ? process.env.GOOGLE_CLIENT_ID : process.env.FACEBOOK_APP_ID;
  const url = new URL(cfg.authorize); url.searchParams.set('client_id', clientId); url.searchParams.set('redirect_uri', callback); url.searchParams.set('response_type', 'code'); url.searchParams.set('scope', cfg.scope); url.searchParams.set('state', state);
  if (provider === 'google') url.searchParams.set('prompt', 'select_account');
  if (provider === 'facebook') { url.searchParams.set('auth_type', 'reauthorize'); url.searchParams.set('display', 'page'); }
  return url.toString();
};

async function providerProfile(provider, code, callback) {
  if (provider === 'google') {
    const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, redirect_uri: callback, grant_type: 'authorization_code' }) });
    const token = await response.json();
    if (!response.ok) { console.error('Google rechazo el intercambio OAuth', { error: token.error, descripcion: token.error_description }); throw Object.assign(new Error('Google rechazo el codigo OAuth'), { status: 400, publicMessage: 'Google rechazo el codigo OAuth. Revisa el cliente, secreto y URI de redireccion.' }); }
    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${token.access_token}` } }); const data = await profileResponse.json();
    if (!profileResponse.ok) throw Object.assign(new Error('Google no devolvio el perfil'), { status: 400, publicMessage: 'Google no devolvio los datos del perfil' });
    return { idExterno: data.sub, correo: data.email, nombre: data.name || data.email };
  }
  const response = await fetch(`https://graph.facebook.com/v19.0/oauth/access_token?${new URLSearchParams({ client_id: process.env.FACEBOOK_APP_ID, client_secret: process.env.FACEBOOK_APP_SECRET, redirect_uri: callback, code })}`); const token = await response.json();
  if (!response.ok) { console.error('Facebook rechazo el intercambio OAuth', { error: token.error?.message || token.error }); throw Object.assign(new Error('Facebook rechazo el codigo OAuth'), { status: 400, publicMessage: 'Facebook rechazo el codigo OAuth' }); }
  const profileResponse = await fetch(`https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(token.access_token)}`); const data = await profileResponse.json();
  if (!profileResponse.ok) throw Object.assign(new Error('Facebook no devolvio el perfil'), { status: 400, publicMessage: 'Facebook no devolvio los datos del perfil' });
  return { idExterno: data.id, correo: data.email, nombre: data.name };
}

async function issueOAuthCode(cuentaId) {
  const raw = crypto.randomBytes(32).toString('hex');
  await repo.saveOAuthCode(sha256(raw), cuentaId);
  return raw;
}

// El navegador puede repetir el callback (recarga, peticion duplicada o servidor lento).
// Si es el mismo codigo del proveedor, se espera a que la primera peticion termine y se entrega otro codigo de un solo uso.
async function waitForBoundState(state, providerHash) {
  for (let attempt = 0; attempt < 15; attempt++) {
    const bound = await repo.boundState(state, providerHash);
    if (bound) return bound.cuenta_id;
    const pending = await repo.pendingState(state);
    if (!pending) return null;
    await sleep(1000);
  }
  return null;
}

exports.oauthCallback = async (provider, { code, state }) => {
  if (!code || !state) throw Object.assign(new Error('OAuth incompleto'), { status: 400 });
  const providerHash = sha256(code);
  const consumed = await repo.consumeState(state);
  if (!consumed) {
    const cuentaId = await waitForBoundState(state, providerHash);
    if (!cuentaId) {
      console.error('OAuth state no coincide', await repo.stateStatus(state));
      throw Object.assign(new Error('state invalido o vencido'), { status: 400, publicMessage: 'El enlace de ingreso ya fue usado o vencio. Vuelve a intentar el ingreso con Google.' });
    }
    return issueOAuthCode(cuentaId);
  }
  const base = process.env.PUBLIC_BASE_URL || 'http://localhost:3001'; const callback = `${base}/api/auth/${provider}/callback`; let profile;
  try { profile = await providerProfile(provider, code, callback); } catch (error) { await repo.releaseState(state); throw error; }
  if (!profile.correo) { await repo.releaseState(state); throw Object.assign(new Error('El proveedor no entrego un correo'), { status: 400 }); }
  const correo = profile.correo.toLowerCase();
  let account = await repo.findByEmail(correo);
  if (!account) account = await repo.create({ correo, nombre: profile.nombre || correo, password_hash: null, salt: null });
  // El proveedor ya verifico el correo: la cuenta queda verificada y, si no lo estaba, se anula su contrasena.
  await repo.markOAuthVerified(account.id);
  await repo.identity(provider, profile.idExterno, account.id);
  await repo.bindState(state, account.id, providerHash);
  return issueOAuthCode(account.id);
};
exports.exchangeOAuthCode = async raw => { const row = await repo.consumeOAuthCode(crypto.createHash('sha256').update(String(raw)).digest('hex')); if (!row) throw Object.assign(new Error('Codigo OAuth invalido o vencido'), { status: 401 }); const account = await repo.findById(row.cuenta_id); return { token: sign(account), cuenta: account }; };
