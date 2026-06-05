const db = require('../config/db');

exports.getAllNotifications = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM notifications ORDER BY id DESC LIMIT 10');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createNotification = async (req, res) => {
    const { title, body } = req.body;
    try {
        await db.query('INSERT INTO notifications (title, body) VALUES (?, ?)', [title, body]);
        res.status(201).json({ message: 'Tạo thông báo thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateNotification = async (req, res) => {
    const { title, body } = req.body;
    try {
        await db.query('UPDATE notifications SET title = ?, body = ? WHERE id = ?', [title, body, req.params.id]);
        res.json({ message: 'Cập nhật thông báo thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteNotification = async (req, res) => {
    try {
        await db.query('DELETE FROM notifications WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa thông báo thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
