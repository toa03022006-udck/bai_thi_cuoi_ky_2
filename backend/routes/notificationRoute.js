const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const auth = require('../middlewares/authMiddleware');

router.get('/', notificationController.getAllNotifications);
router.post('/', auth, notificationController.createNotification);
router.put('/:id', auth, notificationController.updateNotification);
router.delete('/:id', auth, notificationController.deleteNotification);

module.exports = router;
