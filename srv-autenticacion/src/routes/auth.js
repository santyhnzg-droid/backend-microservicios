const router=require('express').Router(); const service=require('../services/authService');
const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
router.post('/registro',asyncRoute(async(req,res)=>res.status(201).json(await service.register(req.body))));
router.post('/verificar',asyncRoute(async(req,res)=>res.json(await service.verify(req.body.codigo))));
router.post('/login',asyncRoute(async(req,res)=>res.json(await service.login(req.body))));
router.get('/perfil',asyncRoute(async(req,res)=>{const h=req.headers.authorization||'';const jwt=require('jsonwebtoken');if(!h.startsWith('Bearer '))return res.status(401).json({error:'Token requerido',detalles:[]});try{const p=jwt.verify(h.slice(7),process.env.JWT_SECRET,{algorithms:['HS256']});res.json(await service.profile(p.sub));}catch(e){res.status(401).json({error:'Token inválido',detalles:[]});}}));
for(const provider of ['google','facebook']){router.get('/'+provider,asyncRoute(async(req,res)=>res.redirect(await service.oauthStart(provider))));router.get('/'+provider+'/callback',asyncRoute(async(req,res)=>{if(req.query.error||req.query.error_code||!req.query.code)return res.status(400).json({error:req.query.error_message||'El proveedor canceló o rechazó el ingreso',detalles:[]});const code=await service.oauthCallback(provider,req.query);res.redirect(`${process.env.APP_REDIRECT_URL||'/api/auth/oauth/resultado'}?codigo=${encodeURIComponent(code)}`);}));}
router.post('/oauth/token',asyncRoute(async(req,res)=>res.json(await service.exchangeOAuthCode(req.body.codigo))));
router.get('/oauth/resultado',(req,res)=>res.json({mensaje:'OAuth completado',codigo:req.query.codigo||null}));
module.exports=router;
