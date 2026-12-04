const db=require('../config/db');
async function one(q,...p){const rows=await db().unsafe(q,p);return rows[0];}
exports.findByEmail=e=>one('SELECT * FROM authentication.cuentas WHERE correo=$1',e);
exports.findById=id=>one('SELECT id,correo,nombre,verificada,creada_en FROM authentication.cuentas WHERE id=$1',id);
exports.create=async({correo,nombre,password_hash,salt})=>one('INSERT INTO authentication.cuentas(correo,nombre,password_hash,salt) VALUES($1,$2,$3,$4) RETURNING id,correo,nombre,verificada',correo,nombre,password_hash,salt);
exports.verify=async id=>one('UPDATE authentication.cuentas SET verificada=true WHERE id=$1 RETURNING id,correo,nombre,verificada',id);
exports.code=async(cuenta_id,codigo_hash,vence_en)=>{await db().unsafe('UPDATE authentication.codigos_verificacion SET usado=true WHERE cuenta_id=$1 AND usado=false',[cuenta_id]);return one('INSERT INTO authentication.codigos_verificacion(cuenta_id,codigo_hash,tipo,vence_en) VALUES($1,$2,$3,$4) RETURNING id',cuenta_id,codigo_hash,'codigo',vence_en);};
exports.findCode=async(codigo_hash)=>one('SELECT * FROM authentication.codigos_verificacion WHERE codigo_hash=$1 AND usado=false AND vence_en>now()',codigo_hash);
exports.useCode=async id=>one('UPDATE authentication.codigos_verificacion SET usado=true WHERE id=$1 RETURNING cuenta_id',id);
