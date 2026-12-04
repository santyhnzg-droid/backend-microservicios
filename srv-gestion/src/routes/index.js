const r=require('express').Router(),repo=require('../repositories/gestionRepository');
const ar=fn=>(q,s,n)=>Promise.resolve(fn(q,s,n)).catch(n);
const age=d=>{const x=new Date(d),t=new Date();let a=t.getFullYear()-x.getFullYear();if(t<new Date(t.getFullYear(),x.getMonth(),x.getDate()))a--;return a};
const users=r.route('/usuarios');
users.get(ar(async(q,s)=>s.json((await repo.listUsers()).map(x=>({...x,edad:age(x.fecha_nacimiento)})))))
  .post(ar(async(q,s)=>{const x=await repo.create(q.body);s.status(201).json({...x,edad:age(x.fecha_nacimiento)})}));
r.get('/usuarios/detalle',ar(async(q,s)=>s.json((await repo.detail()).map(x=>({...x,edad:age(x.fecha_nacimiento)})))));
r.get('/usuarios/:id',ar(async(q,s)=>{const x=(await repo.getUser(Number(q.params.id)))[0];if(!x)return s.status(404).json({error:'Persona no encontrada',detalles:[]});s.json({...x,edad:age(x.fecha_nacimiento)})}));
r.put('/usuarios/:id',ar(async(q,s)=>s.json(await repo.update(Number(q.params.id),q.body))));
r.delete('/usuarios/:id',ar(async(q,s)=>s.json(await repo.remove(Number(q.params.id)))));
const phoneRepo=repo.generic('telefono',['usuario_id','tipo','numero','activo']);
r.get('/telefonos/usuario/:usuarioId',ar(async(q,s)=>s.json(await repo.byUser('telefono',Number(q.params.usuarioId)))));
const profileRepo=repo.generic('perfil_social',['red_social_id','usuario_id','url_perfil']);
r.get('/perfiles-sociales/usuario/:usuarioId',ar(async(q,s)=>s.json(await repo.byUser('perfil_social',Number(q.params.usuarioId)))));
r.put('/perfiles-sociales/:redSocialId/:usuarioId',ar(async(q,s)=>s.json((await repo.profileKey(Number(q.params.redSocialId),Number(q.params.usuarioId)))[0]||{})));
r.delete('/perfiles-sociales/:redSocialId/:usuarioId',ar(async(q,s)=>{await repo.deleteProfile(Number(q.params.redSocialId),Number(q.params.usuarioId));s.status(204).end()}));
for(const [path,table,fields] of [['telefonos','telefono',['usuario_id','tipo','numero','activo']],['redes-sociales','red_social',['nombre','url_base']],['perfiles-sociales','perfil_social',['red_social_id','usuario_id','url_perfil']]]){const x=repo.generic(table,fields);r.get('/'+path,ar(async(q,s)=>s.json(await x.list())));r.post('/'+path,ar(async(q,s)=>s.status(201).json((await x.create(q.body))[0])));r.put('/'+path+'/:id',ar(async(q,s)=>s.json((await x.update(Number(q.params.id),q.body))[0])));r.delete('/'+path+'/:id',ar(async(q,s)=>{await x.remove(Number(q.params.id));s.status(204).end()}));}
module.exports=r;
