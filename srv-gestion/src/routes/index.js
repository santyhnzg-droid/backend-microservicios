const router = require('express').Router();
const controller = require('../controllers/gestionController');
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const phone = controller.generic('telefono', ['usuario_id', 'tipo', 'numero', 'activo'], { required: ['usuario_id', 'tipo', 'numero'] });
const network = controller.generic('red_social', ['nombre', 'url_base'], { required: ['nombre', 'url_base'], url: 'url_base' });
const profile = controller.generic('perfil_social', ['red_social_id', 'usuario_id', 'url_perfil'], { required: ['red_social_id', 'usuario_id', 'url_perfil'] , url: 'url_perfil' });
router.route('/usuarios').get(asyncRoute(controller.listUsers)).post(asyncRoute(controller.createUser));
router.get('/usuarios/detalle', asyncRoute(controller.detailUsers));
router.get('/usuarios/:id', asyncRoute(controller.getUser));
router.put('/usuarios/:id', asyncRoute(controller.updateUser));
router.delete('/usuarios/:id', asyncRoute(controller.deleteUser));
router.get('/telefonos/usuario/:usuarioId', asyncRoute(phone.getByUser));
router.get('/perfiles-sociales/usuario/:usuarioId', asyncRoute(profile.getByUser));
router.put('/perfiles-sociales/:redSocialId/:usuarioId', asyncRoute(profile.profileByKey));
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', asyncRoute(profile.deleteProfile));
for (const [path, service] of [['telefonos', phone], ['redes-sociales', network], ['perfiles-sociales', profile]]) { router.get('/' + path, asyncRoute(service.list)); router.post('/' + path, asyncRoute(service.create)); router.put('/' + path + '/:id', asyncRoute(service.update)); router.delete('/' + path + '/:id', asyncRoute(service.remove)); }
module.exports = router;
