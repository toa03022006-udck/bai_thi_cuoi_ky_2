const express = require('express');
const router = express.Router();
const repairController = require('../controllers/repairController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, repairController.getAllRepairs);
router.post('/', auth, repairController.createRepair);
router.put('/:id', auth, repairController.updateRepair);
router.delete('/:id', auth, repairController.deleteRepair);

module.exports = router;
