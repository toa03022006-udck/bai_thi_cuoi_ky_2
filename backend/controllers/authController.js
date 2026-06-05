const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const isStudentRole = (role) => role === 'khách' || role === 'khach';

exports.login = async (req, res) => {
    const { username, password, role = 'student' } = req.body;
    try {
        let rows;
        if (!username && role === 'admin') {
            const [adminRows] = await db.query('SELECT * FROM tai_khoan WHERE vai_tro = ? LIMIT 1', ['admin']);
            rows = adminRows;
        } else {
            const [userRows] = await db.query('SELECT * FROM tai_khoan WHERE ten = ?', [username]);
            rows = userRows;
        }

        if (!rows || rows.length === 0) {
            return res.status(404).json({ message: 'Tài khoản không tồn tại!' });
        }

        const user = rows[0];

        if (role === 'admin' && user.vai_tro !== 'admin') {
            return res.status(403).json({ message: 'Chỉ admin mới được phép đăng nhập tại đây.' });
        }

        if (role === 'student' && !isStudentRole(user.vai_tro)) {
            return res.status(403).json({ message: 'Chỉ tài khoản khách mới được phép đăng nhập tại đây.' });
        }

        let isMatch = false;
        if (typeof user.mat_khau === 'string' && (user.mat_khau.startsWith('$2a$') || user.mat_khau.startsWith('$2b$') || user.mat_khau.startsWith('$2y$'))) {
            isMatch = await bcrypt.compare(password, user.mat_khau);
        } else {
            isMatch = password === user.mat_khau;
        }

        if (!isMatch) {
            return res.status(401).json({ message: 'Mật khẩu không đúng!' });
        }

        let studentId = null;
        let student = null;
        if (isStudentRole(user.vai_tro)) {
            const [students] = await db.query(
                'SELECT id, ma_sinh_vien, ho_va_ten, gioi_tinh, dien_thoai, email, lop FROM sinh_vien WHERE id_tai_khoan = ? ORDER BY (lop IS NOT NULL) DESC, (dien_thoai IS NOT NULL) DESC, id DESC LIMIT 1',
                [user.id]
            );
            if (students.length > 0) {
                studentId = students[0].id;
                student = students[0];
            } else if (user.dia_chi_email) {
                const [emailStudents] = await db.query(
                    'SELECT id, ma_sinh_vien, ho_va_ten, gioi_tinh, dien_thoai, email, lop FROM sinh_vien WHERE email = ? ORDER BY (id_tai_khoan IS NULL) DESC, (lop IS NOT NULL) DESC, (dien_thoai IS NOT NULL) DESC, id DESC LIMIT 1',
                    [user.dia_chi_email]
                );
                if (emailStudents.length > 0) {
                    studentId = emailStudents[0].id;
                    student = emailStudents[0];
                }
            }
        }

        const token = jwt.sign({ id: user.id, role: user.vai_tro }, process.env.JWT_SECRET, { expiresIn: '1d' });
        const responseUser = {
            id: user.id,
            username: user.ten,
            email: user.dia_chi_email,
            role: user.vai_tro,
            studentId,
        };
        if (student) {
            responseUser.student = student;
        }

        res.json({ token, user: responseUser });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.register = async (req, res) => {
    const { username, email, password, student_code, class_name, phone } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Vui lòng điền tài khoản và mật khẩu.' });
    }

    try {
        const [existing] = await db.query('SELECT id FROM tai_khoan WHERE ten = ? OR dia_chi_email = ?', [username, email || null]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Tên đăng nhập hoặc email đã tồn tại, vui lòng kiểm tra lại.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [userResult] = await db.query('INSERT INTO tai_khoan (ten, dia_chi_email, mat_khau, vai_tro, trang_thai) VALUES (?, ?, ?, ?, ?)',
            [username, email || null, hashedPassword, 'khách', 'Hoạt động']);

        const userId = userResult.insertId;
        const studentCode = student_code || username;
        const fullName = username;
        const gender = 'Khác';

        await db.query(
            'INSERT INTO sinh_vien (id_tai_khoan, ma_sinh_vien, ho_va_ten, gioi_tinh, email, lop, dien_thoai) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, studentCode, fullName, gender, email || null, class_name || null, phone || null]
        );

        res.status(201).json({ message: 'Đăng ký khách thành công! Bạn có thể đăng nhập ngay.' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Tên đăng nhập hoặc email đã tồn tại, vui lòng kiểm tra lại.' });
        }
        res.status(500).json({ error: err.message });
    }
};