const router = require('express').Router();
const controller = require('../controllers/stationController');

router.get('/nearby', controller.nearby);
router.get('/:id', controller.byId);

module.exports = router;
