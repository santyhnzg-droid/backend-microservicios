const db=require('../config/db');
async function one(q,...p){const rows=await db().unsafe(q,p);return rows[0];}
exports.findByEmail=e=>one('SELECT * FROM authentication.cuentas WHERE correo=$1',e);
exports.findById=id=>one('SELECT id,correo,nombre,verificada,creada_en FROM authentication.cuentas WHERE id=$1',id);
exports.create=async({correo,nombre,password_hash,salt})=>one('INSERT INTO authentication.cuentas(correo,nombre,password_hash,salt) VALUES($1,$2,$3,$4) RETURNING id,correo,nombre,verificada',correo,nombre,password_hash,salt);
exports.verify=async id=>one('UPDATE authentication.cuentas SET verificada=true WHERE id=$1 RETURNING id,correo,nombre,verificada',id);
exports.code=async(cuenta_id,codigo_hash,vence_en)=>{await db().unsafe('UPDATE authentication.codigos_verificacion SET usado=true WHERE cuenta_id=$1 AND usado=false',[cuenta_id]);return one('INSERT INTO authentication.codigos_verificacion(cuenta_id,codigo_hash,tipo,vence_en) VALUES($1,$2,$3,$4) RETURNING id',cuenta_id,codigo_hash,'codigo',vence_en);};
exports.findCode=async(codigo_hash)=>one('SELECT * FROM authentication.codigos_verificacion WHERE codigo_hash=$1 AND usado=false AND vence_en>now()',codigo_hash);
exports.findPendingCodeByEmail=async correo=>one('SELECT v.* FROM authentication.codigos_verificacion v JOIN authentication.cuentas c ON c.id=v.cuenta_id WHERE c.correo=$1 AND v.usado=false AND v.vence_en>now() ORDER BY v.id DESC LIMIT 1',correo);
exports.useCode=async id=>one('UPDATE authentication.codigos_verificacion SET usado=true WHERE id=$1 RETURNING cuenta_id',id);
exports.failCode=async id=>one('UPDATE authentication.codigos_verificacion SET intentos=intentos+1, usado=(intentos+1>=5) WHERE id=$1 AND usado=false RETURNING intentos',id);
exports.saveState=state=>db().unsafe("INSERT INTO authentication.oauth_states(state,vence_en) VALUES($1,now()+interval '10 minutes')",[state]);
exports.consumeState=async state=>one('UPDATE authentication.oauth_states SET usado=true WHERE state=$1 AND usado=false AND vence_en>now() RETURNING state',state);
exports.stateStatus=async state=>one('SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE oauth_states.state=$1)::int AS coincide, COUNT(*) FILTER (WHERE usado=false AND vence_en>now())::int AS vigentes FROM authentication.oauth_states',state);
exports.bindState=(state,cuenta_id,providerHash)=>db().unsafe('UPDATE authentication.oauth_states SET cuenta_id=$2,proveedor_code_hash=$3 WHERE state=$1',[state,cuenta_id,providerHash]);
exports.boundState=(state,providerHash)=>one('UPDATE authentication.oauth_states SET repeticiones=repeticiones+1 WHERE state=$1 AND usado=true AND proveedor_code_hash=$2 AND vence_en>now() AND repeticiones=0 RETURNING cuenta_id',state,providerHash);
exports.identity=async(proveedor,id_externo,cuenta_id)=>one('INSERT INTO authentication.identidades_oauth(proveedor,id_externo,cuenta_id) VALUES($1,$2,$3) ON CONFLICT (proveedor,id_externo) DO UPDATE SET cuenta_id=EXCLUDED.cuenta_id RETURNING cuenta_id',proveedor,id_externo,cuenta_id);
exports.saveOAuthCode=async(hash,cuenta_id)=>one("INSERT INTO authentication.oauth_codigos(codigo_hash,cuenta_id,vence_en) VALUES($1,$2,now()+interval '5 minutes') RETURNING codigo_hash",hash,cuenta_id);
exports.consumeOAuthCode=async hash=>one('UPDATE authentication.oauth_codigos SET usado=true WHERE codigo_hash=$1 AND usado=false AND vence_en>now() RETURNING cuenta_id',hash);
