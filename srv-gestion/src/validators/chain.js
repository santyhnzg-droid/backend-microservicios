class Validator {
  constructor(fn, next = null) { this.fn = fn; this.nextValidator = next; }
  siguiente(next) { this.nextValidator = next; return next; }
  check(value) {
    const error = this.fn(value);
    if (error) throw Object.assign(new Error(error), { status: 400, publicMessage: error, detalles: [error] });
    return this.nextValidator ? this.nextValidator.check(value) : true;
  }
}
const required = field => new Validator(value => value[field] === undefined || value[field] === null || String(value[field]).trim() === '' ? `${field} es obligatorio` : null);
const maxLength = (field, max) => new Validator(value => String(value[field] || '').length > max ? `${field} no puede superar ${max} caracteres` : null);
const positiveInteger = field => new Validator(value => !Number.isInteger(Number(value[field])) || Number(value[field]) < 1 ? `${field} debe ser un entero positivo` : null);
const url = field => new Validator(value => { try { const parsed = new URL(value[field]); return ['http:', 'https:'].includes(parsed.protocol) ? null : `${field} debe iniciar con http:// o https://`; } catch { return `${field} debe iniciar con http:// o https://`; } });
const dateNotFuture = field => new Validator(value => { const date = new Date(value[field]); return Number.isNaN(date.getTime()) || date > new Date() ? `${field} debe ser una fecha válida y no futura` : null; });
const phone = field => new Validator(value => /^\+?\d{7,15}$/.test(String(value[field] || '').replace(/[ -]/g, '')) ? null : `${field} debe tener entre 7 y 15 dígitos`);
const oneOf = (field, values) => new Validator(value => values.includes(value[field]) ? null : `${field} no es válido`);
module.exports = { Validator, required, maxLength, positiveInteger, url, dateNotFuture, phone, oneOf };
