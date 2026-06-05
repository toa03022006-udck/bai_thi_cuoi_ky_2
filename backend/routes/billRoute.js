const express = require('express');
const router = express.Router();
const billController = require('../controllers/billController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, billController.getAllBills);
router.get('/room/:roomId', auth, billController.getBillsByRoom);
router.post('/', auth, billController.createBill);
router.put('/:id', auth, billController.updateBill);
router.delete('/:id', auth, billController.deleteBill);

module.exports = router;
