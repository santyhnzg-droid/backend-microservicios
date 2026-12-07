const router = require('express').Router();
const controller = require('../controllers/gestionController');
const v = require('../validators/chain');
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const phone = controller.generic('telefono', ['usuario_id', 'tipo', 'numero', 'activo'], { validators: [v.required('usuario_id'), v.positiveInteger('usuario_id'), v.required('tipo'), v.oneOf('tipo', ['Celular', 'Fijo', 'Trabajo', 'Otro']), v.required('numero'), v.phone('numero')] });
const network = controller.generic('red_social', ['nombre', 'url_base'], { validators: [v.required('nombre'), v.maxLength('nombre', 50), v.required('url_base'), v.url('url_base')] });
const profile = controller.generic('perfil_social', ['red_social_id', 'usuario_id', 'url_perfil'], { validators: [v.required('red_social_id'), v.positiveInteger('red_social_id'), v.required('usuario_id'), v.positiveInteger('usuario_id'), v.required('url_perfil'), v.url('url_perfil')] });
router.route('/usuarios').get(asyncRoute(controller.listUsers)).post(asyncRoute(controller.createUser));
router.get('/usuarios/detalle', asyncRoute(controller.detailUsers));
router.get('/usuarios/:id', asyncRoute(controller.getUser));
router.put('/usuarios/:id', asyncRoute(controller.updateUser));
router.delete('/usuarios/:id', asyncRoute(controller.deleteUser));
router.get('/telefonos/usuario/:usuarioId', asyncRoute(phone.getByUser));
router.get('/perfiles-sociales/usuario/:usuarioId', asyncRoute(profile.getByUser));
router.put('/perfiles-sociales/:redSocialId/:usuarioId', asyncRoute(profile.updateProfile));
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', asyncRoute(profile.deleteProfile));
for (const [path, service] of [['telefonos', phone], ['redes-sociales', network], ['perfiles-sociales', profile]]) { router.get('/' + path, asyncRoute(service.list)); router.post('/' + path, asyncRoute(service.create)); router.put('/' + path + '/:id', asyncRoute(service.update)); router.delete('/' + path + '/:id', asyncRoute(service.remove)); }
module.exports = router;
