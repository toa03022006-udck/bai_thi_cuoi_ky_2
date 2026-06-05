const express = require('express');
const router = express.Router();
const utilityController = require('../controllers/utilityController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, utilityController.getAllUtilities);
router.get('/room/:roomId', auth, utilityController.getUtilitiesByRoom);
router.post('/', auth, utilityController.createUtility);
router.put('/:id', auth, utilityController.updateUtility);
router.delete('/:id', auth, utilityController.deleteUtility);

module.exports = router;
