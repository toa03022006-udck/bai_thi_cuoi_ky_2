const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, accountController.getAllUsers);
router.post('/', auth, accountController.createUser);
router.put('/:id', auth, accountController.updateUser);
router.delete('/:id', auth, accountController.deleteUser);

module.exports = router;
