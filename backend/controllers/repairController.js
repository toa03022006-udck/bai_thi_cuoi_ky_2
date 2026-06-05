const db = require('../config/db');

exports.getAllRepairs = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT repairs.*, rooms.room_number AS room_number
             FROM repairs
             LEFT JOIN rooms ON repairs.room_id = rooms.id`
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createRepair = async (req, res) => {
    const { room_id, description, status } = req.body;
    try {
        await db.query('INSERT INTO repairs (room_id, description, status) VALUES (?, ?, ?)', [room_id, description, status || 'Chờ xử lý']);
        res.status(201).json({ message: 'Thêm phản ánh thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateRepair = async (req, res) => {
    const { status } = req.body;
    try {
        await db.query('UPDATE repairs SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Cập nhật phản ánh thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteRepair = async (req, res) => {
    try {
        await db.query('DELETE FROM repairs WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa phản ánh thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
