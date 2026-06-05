const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, registrationController.getAllRequests);
router.get('/me', auth, registrationController.getMyRequests);
router.post('/', registrationController.createRequest);
router.patch('/:id/status', auth, registrationController.updateRequestStatus);
router.delete('/:id', auth, registrationController.deleteRequest);

module.exports = router;
