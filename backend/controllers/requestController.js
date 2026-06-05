const db = require('../config/db');

// Move-out requests
exports.createMoveOutRequest = async (req, res) => {
    const { studentId, reason } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO move_out_requests (student_id, reason) VALUES (?, ?)',
            [studentId, reason]
        );
        res.status(201).json({ message: 'Yêu cầu không ở nữa đã được gửi', id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMoveOutRequests = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM move_out_requests ORDER BY created_at DESC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMoveOutRequestsByStudent = async (req, res) => {
    const { studentId } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT * FROM move_out_requests WHERE student_id = ? ORDER BY created_at DESC',
            [studentId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateMoveOutRequest = async (req, res) => {
    const { id } = req.params;
    const { status, adminNote } = req.body;
    try {
        await db.query(
            'UPDATE move_out_requests SET status = ?, admin_note = ?, reviewed_at = NOW() WHERE id = ?',
            [status, adminNote, id]
        );
        res.json({ message: 'Yêu cầu không ở nữa đã được cập nhật' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Room-change requests
exports.createRoomChangeRequest = async (req, res) => {
    const { studentId, currentRoomId, requestedRoomId, reason } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO room_change_requests (student_id, current_room_id, requested_room_id, reason) VALUES (?, ?, ?, ?)',
            [studentId, currentRoomId, requestedRoomId, reason]
        );
        res.status(201).json({ message: 'Yêu cầu đổi phòng đã được gửi', id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getRoomChangeRequests = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT rcr.*, r1.room_number as current_room_number, r2.room_number as requested_room_number ' +
            'FROM room_change_requests rcr ' +
            'LEFT JOIN rooms r1 ON rcr.current_room_id = r1.id ' +
            'LEFT JOIN rooms r2 ON rcr.requested_room_id = r2.id ' +
            'ORDER BY rcr.created_at DESC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getRoomChangeRequestsByStudent = async (req, res) => {
    const { studentId } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT rcr.*, r1.room_number as current_room_number, r2.room_number as requested_room_number ' +
            'FROM room_change_requests rcr ' +
            'LEFT JOIN rooms r1 ON rcr.current_room_id = r1.id ' +
            'LEFT JOIN rooms r2 ON rcr.requested_room_id = r2.id ' +
            'WHERE rcr.student_id = ? ' +
            'ORDER BY rcr.created_at DESC',
            [studentId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateRoomChangeRequest = async (req, res) => {
    const { id } = req.params;
    const { status, adminNote } = req.body;
    try {
        await db.query(
            'UPDATE room_change_requests SET status = ?, admin_note = ?, reviewed_at = NOW() WHERE id = ?',
            [status, adminNote, id]
        );
        res.json({ message: 'Yêu cầu đổi phòng đã được cập nhật' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Feedback
exports.createFeedback = async (req, res) => {
    const { studentId, category, title, content } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO feedback (student_id, category, title, content) VALUES (?, ?, ?, ?)',
            [studentId, category, title, content]
        );
        res.status(201).json({ message: 'Góp ý đã được gửi', id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getFeedback = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT f.*, s.full_name FROM feedback f ' +
            'LEFT JOIN students s ON f.student_id = s.id ' +
            'ORDER BY f.created_at DESC'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getFeedbackByStudent = async (req, res) => {
    const { studentId } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT * FROM feedback WHERE student_id = ? ORDER BY created_at DESC',
            [studentId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateFeedback = async (req, res) => {
    const { id } = req.params;
    const { status, adminReply } = req.body;
    try {
        await db.query(
            'UPDATE feedback SET status = ?, admin_reply = ?, reviewed_at = NOW() WHERE id = ?',
            [status, adminReply, id]
        );
        res.json({ message: 'Góp ý đã được cập nhật' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
