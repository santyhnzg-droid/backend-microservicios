const router = require('express').Router();
const controller = require('../controllers/reportController');
router.get('/reportes/personas', controller.people);
module.exports = router;
