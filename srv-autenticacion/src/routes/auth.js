const router = require('express').Router();
const controller = require('../controllers/authController');
router.post('/registro', controller.registro);
router.post('/verificar', controller.verificar);
router.post('/verificar/reenviar', controller.reenviarVerificacion);
router.post('/reenviar-verificacion', controller.reenviarVerificacion);
router.post('/login', controller.login);
router.get('/perfil', controller.perfil);
for (const provider of ['google', 'facebook']) {
  router.get('/' + provider, controller.iniciarOAuth(provider));
  router.get('/' + provider + '/callback', controller.callbackOAuth(provider));
}
router.post('/oauth/token', controller.tokenOAuth);
router.get('/oauth/resultado',(req,res)=>res.json({mensaje:'OAuth completado',codigo:req.query.codigo||null}));
module.exports=router;
