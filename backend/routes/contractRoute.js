const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, contractController.getAllContracts);
router.get('/me', auth, contractController.getMyContracts);
router.post('/', auth, contractController.createContract);
router.put('/:id', auth, contractController.updateContract);
router.delete('/:id', auth, contractController.deleteContract);

module.exports = router;
