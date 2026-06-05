const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, studentController.getAllStudents);
router.get('/me', auth, studentController.getMyStudent);
router.put('/me', auth, studentController.updateMyStudent);
router.post('/', auth, studentController.createStudent);
router.put('/:id', auth, studentController.updateStudent);
router.delete('/:id', auth, studentController.deleteStudent);

module.exports = router;
