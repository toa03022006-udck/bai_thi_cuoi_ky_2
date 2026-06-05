const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const authMiddleware = require('../middlewares/authMiddleware');

// Move-out requests
router.post('/move-out', authMiddleware, requestController.createMoveOutRequest);
router.get('/move-out', authMiddleware, requestController.getMoveOutRequests);
router.get('/move-out/student/:studentId', authMiddleware, requestController.getMoveOutRequestsByStudent);
router.put('/move-out/:id', authMiddleware, requestController.updateMoveOutRequest);

// Room-change requests
router.post('/room-change', authMiddleware, requestController.createRoomChangeRequest);
router.get('/room-change', authMiddleware, requestController.getRoomChangeRequests);
router.get('/room-change/student/:studentId', authMiddleware, requestController.getRoomChangeRequestsByStudent);
router.put('/room-change/:id', authMiddleware, requestController.updateRoomChangeRequest);

// Feedback
router.post('/feedback', authMiddleware, requestController.createFeedback);
router.get('/feedback', authMiddleware, requestController.getFeedback);
router.get('/feedback/student/:studentId', authMiddleware, requestController.getFeedbackByStudent);
router.put('/feedback/:id', authMiddleware, requestController.updateFeedback);

module.exports = router;
