const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getAllUsers = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, ten AS username, dia_chi_email AS email, vai_tro AS role, IFNULL(trang_thai, "Hoạt động") AS status, created_at FROM tai_khoan');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createUser = async (req, res) => {
    const { username, email, password, role, status } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password || '123456', 10);
        await db.query('INSERT INTO tai_khoan (ten, dia_chi_email, mat_khau, vai_tro, trang_thai) VALUES (?, ?, ?, ?, ?)',
            [username, email || null, hashedPassword, role || 'Nhân viên quản lý', status || 'Hoạt động']);
        res.status(201).json({ message: 'Tạo tài khoản thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateUser = async (req, res) => {
    const { email, password, role, status } = req.body;
    try {
        let query = 'UPDATE tai_khoan SET dia_chi_email = ?, vai_tro = ?, trang_thai = ?';
        const params = [email || null, role || 'Nhân viên quản lý', status || 'Hoạt động'];
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            query += ', mat_khau = ?';
            params.push(hashedPassword);
        }
        query += ' WHERE id = ?';
        params.push(req.params.id);
        await db.query(query, params);
        res.json({ message: 'Cập nhật tài khoản thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteUser = async (req, res) => {
    try {
        await db.query('DELETE FROM tai_khoan WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa tài khoản thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
