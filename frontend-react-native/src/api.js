const config = {
  auth: process.env.EXPO_PUBLIC_AUTH_URL || 'https://backend-autenticacion-xynt.onrender.com',
  gestion: process.env.EXPO_PUBLIC_GESTION_URL || 'https://backend-gestion-wk9g.onrender.com',
  reportes: process.env.EXPO_PUBLIC_REPORTES_URL || 'https://backend-reportes-q4u5.onrender.com'
};

async function request(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) throw new Error(body?.error || body?.message || `Error ${response.status}`);
  return body;
}

const authHeaders = token => ({ Authorization: `Bearer ${token}` });
exports.login = data => request(`${config.auth}/api/auth/login`, { method: 'POST', body: JSON.stringify(data) });
exports.register = data => request(`${config.auth}/api/auth/registro`, { method: 'POST', body: JSON.stringify(data) });
exports.verify = data => request(`${config.auth}/api/auth/verificar`, { method: 'POST', body: JSON.stringify(data) });
exports.resendVerification = correo => request(`${config.auth}/api/auth/reenviar-verificacion`, { method: 'POST', body: JSON.stringify({ correo }) });
exports.oauthUrl = provider => `${config.auth}/api/auth/${provider}`;
exports.profile = token => request(`${config.auth}/api/auth/perfil`, { headers: authHeaders(token) });
exports.people = token => request(`${config.gestion}/api/usuarios`, { headers: authHeaders(token) });
exports.networks = token => request(`${config.gestion}/api/redes-sociales`, { headers: authHeaders(token) });
exports.socialProfiles = (token, userId) => request(`${config.gestion}/api/perfiles-sociales/usuario/${userId}`, { headers: authHeaders(token) });
exports.saveSocialProfile = (token, data) => request(`${config.gestion}/api/perfiles-sociales`, { method: 'POST', headers: authHeaders(token), body: JSON.stringify(data) });
exports.updateSocialProfile = (token, redSocialId, userId, url) => request(`${config.gestion}/api/perfiles-sociales/${redSocialId}/${userId}`, { method: 'PUT', headers: authHeaders(token), body: JSON.stringify({ url_perfil: url }) });
exports.downloadReport = (token, path) => ({ url: `${config.reportes}/api/reportes/personas`, headers: authHeaders(token), path });
