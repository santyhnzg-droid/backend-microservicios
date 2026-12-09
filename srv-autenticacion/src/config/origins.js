// Origenes web permitidos para CORS y para volver al frontend despues de OAuth.
const localFrontendOrigins = ['http://localhost:8081', 'http://localhost:19006', 'http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'];
// Esquemas de enlace profundo de la app: personalapp (build propia) y exp/exps (Expo Go).
const appSchemes = ['personalapp:', 'exp:', 'exps:'];

// Expo web en desarrollo: localhost en cualquier puerto o IP de la red local.
function isDevOrigin(origin) {
  try { const u = new URL(origin); return u.protocol === 'http:' && (/^(localhost|127\.0\.0\.1)$/.test(u.hostname) || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname)); } catch { return false; }
}

function configuredOrigins() {
  return new Set([...(process.env.CORS_ORIGINS || '').split(','), process.env.CORS_ORIGIN].map(value => String(value || '').trim().replace(/\/$/, '')).filter(Boolean));
}

function isAllowedOrigin(origin) {
  const configured = configuredOrigins();
  return configured.has('*') || configured.has(origin) || localFrontendOrigins.includes(origin) || isDevOrigin(origin);
}

// Devuelve la direccion de retorno si es segura, o null si no esta permitida.
function allowedRedirect(raw) {
  const value = String(raw || '').trim();
  if (!value || value.length > 150) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (appSchemes.includes(url.protocol)) return value;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (isDevOrigin(url.origin)) return value;
  const configured = configuredOrigins();
  return configured.has(url.origin) ? value : null;
}

module.exports = { isAllowedOrigin, allowedRedirect };
