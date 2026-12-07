const jwt = require('jsonwebtoken');
const service = require('../services/authService');

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.registro = asyncRoute(async (req, res) => res.status(201).json(await service.register(req.body)));
exports.verificar = asyncRoute(async (req, res) => res.json(await service.verify(req.body.codigo)));
exports.reenviarVerificacion = asyncRoute(async (req, res) => res.json(await service.resendVerification(req.body.correo)));
exports.login = asyncRoute(async (req, res) => res.json(await service.login(req.body)));

exports.perfil = asyncRoute(async (req, res) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'Token requerido', detalles: [] });
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] });
    return res.json(await service.profile(payload.sub));
  } catch {
    return res.status(401).json({ error: 'Token inválido', detalles: [] });
  }
});

exports.iniciarOAuth = provider => asyncRoute(async (req, res) => res.redirect(await service.oauthStart(provider)));
exports.callbackOAuth = provider => asyncRoute(async (req, res) => {
  if (req.query.error || req.query.error_code || !req.query.code) {
    return res.status(400).json({ error: req.query.error_message || 'El proveedor canceló o rechazó el ingreso', detalles: [] });
  }
  const code = await service.oauthCallback(provider, req.query);
  return res.redirect(`${process.env.APP_REDIRECT_URL || '/api/auth/oauth/resultado'}?codigo=${encodeURIComponent(code)}`);
});
exports.tokenOAuth = asyncRoute(async (req, res) => res.json(await service.exchangeOAuthCode(req.body.codigo)));
