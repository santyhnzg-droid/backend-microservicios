const router=require('express').Router(); const service=require('../services/authService');
const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
router.post('/registro',asyncRoute(async(req,res)=>res.status(201).json(await service.register(req.body))));
router.post('/verificar',asyncRoute(async(req,res)=>res.json(await service.verify(req.body.codigo))));
router.post('/login',asyncRoute(async(req,res)=>res.json(await service.login(req.body))));
router.get('/perfil',asyncRoute(async(req,res)=>{const h=req.headers.authorization||'';const jwt=require('jsonwebtoken');if(!h.startsWith('Bearer '))return res.status(401).json({error:'Token requerido',detalles:[]});try{const p=jwt.verify(h.slice(7),process.env.JWT_SECRET,{algorithms:['HS256']});res.json(await service.profile(p.sub));}catch(e){res.status(401).json({error:'Token inválido',detalles:[]});}}));
router.get('/google',(req,res)=>res.status(501).json({error:'Configura Google OAuth en variables de entorno',detalles:[]}));
router.get('/facebook',(req,res)=>res.status(501).json({error:'Configura Facebook OAuth en variables de entorno',detalles:[]}));
module.exports=router;
