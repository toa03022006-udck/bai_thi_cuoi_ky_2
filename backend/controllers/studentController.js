const db = require('../config/db');
const bcrypt = require('bcryptjs');

const normalizeStudent = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        student_code: row.ma_sinh_vien || row.student_code || null,
        full_name: row.ho_va_ten || row.full_name || null,
        gender: row.gioi_tinh || row.gender || null,
        phone: row.dien_thoai || row.phone || null,
        email: row.email || null,
        class_name: row.lop || row.class_name || null,
        room_id: row.id_phong || row.room_id || null,
        bed_number: row.so_giuong || row.bed_number || null,
        room_number: row.room_number || null,
        room_type: row.room_type || null,
        room_price: row.room_price ? Number(row.room_price) : null,
        user_id: row.id_tai_khoan || row.user_id || null,
    };
};

exports.getAllStudents = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT sinh_vien.*, phong.so_phong AS room_number, phong.loai AS room_type, phong.gia AS room_price FROM sinh_vien LEFT JOIN phong ON sinh_vien.id_phong = phong.id'
        );
        res.json(rows.map(normalizeStudent));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMyStudent = async (req, res) => {
    try {
        let [rows] = await db.query(
            `SELECT sinh_vien.*, phong.so_phong AS room_number, phong.loai AS room_type, phong.gia AS room_price
             FROM sinh_vien
             LEFT JOIN phong ON sinh_vien.id_phong = phong.id
             WHERE sinh_vien.id_tai_khoan = ?
             ORDER BY (sinh_vien.lop IS NOT NULL) DESC, (sinh_vien.dien_thoai IS NOT NULL) DESC, sinh_vien.id DESC
             LIMIT 1`,
            [req.user.id]
        );

        if (rows.length === 0) {
            const [accounts] = await db.query('SELECT dia_chi_email AS email, ten AS username FROM tai_khoan WHERE id = ? LIMIT 1', [req.user.id]);
            if (accounts.length > 0) {
                const email = accounts[0].email || null;
                const username = accounts[0].username || (email ? email.split('@')[0] : 'Sinh viên');
                await db.query(
                    'INSERT INTO sinh_vien (id_tai_khoan, ma_sinh_vien, ho_va_ten, gioi_tinh, email) VALUES (?, ?, ?, ?, ?)',
                    [req.user.id, username, username, 'Khác', email]
                );
                [rows] = await db.query(
                    `SELECT sinh_vien.*, phong.so_phong AS room_number, phong.loai AS room_type, phong.gia AS room_price
                     FROM sinh_vien
                     LEFT JOIN phong ON sinh_vien.id_phong = phong.id
                     WHERE sinh_vien.id_tai_khoan = ?
                     LIMIT 1`,
                    [req.user.id]
                );
            }
        }

        if (rows.length === 0) {
            return res.json({});
        }
        res.json(normalizeStudent(rows[0]));
    } catch (err) {
        console.error('getMyStudent error:', err.message);
        res.status(500).json({ error: err.message });
    }
};

exports.createStudent = async (req, res) => {
    const { student_code, full_name, gender, phone, email, class_name, room_id, bed_number, password } = req.body;
    try {
        if (room_id && bed_number) {
            const [conf] = await db.query('SELECT id FROM sinh_vien WHERE id_phong = ? AND so_giuong = ?', [room_id, bed_number]);
            if (conf.length > 0) {
                return res.status(400).json({ message: 'Giường đã có người ở trong phòng này.' });
            }
        }

        let userId = null;
        if (password) {
            const username = student_code || full_name;
            const [existingUser] = await db.query('SELECT id FROM tai_khoan WHERE ten = ? OR dia_chi_email = ?', [username, email || null]);
            if (existingUser.length > 0) {
                return res.status(400).json({ message: 'Tài khoản hoặc email đã tồn tại, vui lòng kiểm tra lại.' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const [userResult] = await db.query(
                'INSERT INTO tai_khoan (ten, dia_chi_email, mat_khau, vai_tro, trang_thai) VALUES (?, ?, ?, ?, ?)',
                [username, email || null, hashedPassword, 'khách', 'Hoạt động']
            );
            userId = userResult.insertId;
        }

        await db.query(
            'INSERT INTO sinh_vien (ma_sinh_vien, ho_va_ten, gioi_tinh, dien_thoai, email, lop, id_phong, so_giuong, id_tai_khoan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [student_code, full_name, gender, phone, email, class_name, room_id || null, bed_number || null, userId || null]
        );
        res.status(201).json({ message: 'Thêm sinh viên' + (userId ? ' và tạo tài khoản' : '') + ' thành công!' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Mã sinh viên hoặc thông tin đã tồn tại.' });
        }
        res.status(500).json({ error: err.message });
    }
};

exports.updateStudent = async (req, res) => {
    const { student_code, full_name, gender, phone, email, class_name, room_id, bed_number } = req.body;
    try {
        if (room_id && bed_number) {
            const [conf] = await db.query('SELECT id FROM sinh_vien WHERE id_phong = ? AND so_giuong = ? AND id != ?', [room_id, bed_number, req.params.id]);
            if (conf.length > 0) {
                return res.status(400).json({ message: 'Giường đã có người ở trong phòng này.' });
            }
        }
        await db.query('UPDATE sinh_vien SET ma_sinh_vien = ?, ho_va_ten = ?, gioi_tinh = ?, dien_thoai = ?, email = ?, lop = ?, id_phong = ?, so_giuong = ? WHERE id = ?',
            [student_code, full_name, gender, phone, email, class_name, room_id || null, bed_number || null, req.params.id]);
        res.json({ message: 'Cập nhật sinh viên thành công!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateMyStudent = async (req, res) => {
    const { student_code, full_name, gender, phone, email, class_name } = req.body;
    console.log('updateMyStudent called by user:', req.user && req.user.id, 'payload:', req.body);
    try {
        let [rows] = await db.query('SELECT id FROM sinh_vien WHERE id_tai_khoan = ? LIMIT 1', [req.user.id]);
        if (rows.length === 0) {
            const [accounts] = await db.query('SELECT ten AS username, dia_chi_email AS email FROM tai_khoan WHERE id = ? LIMIT 1', [req.user.id]);
            if (accounts.length > 0) {
                const userEmail = accounts[0].email;
                const username = accounts[0].username || (userEmail ? userEmail.split('@')[0] : '');
                if (userEmail) {
                    [rows] = await db.query('SELECT id, id_tai_khoan FROM sinh_vien WHERE email = ? LIMIT 1', [userEmail]);
                }
                if (rows && rows.length > 0) {
                    const existing = rows[0];
                    if (!existing.id_tai_khoan) {
                        await db.query('UPDATE sinh_vien SET id_tai_khoan = ?, ma_sinh_vien = ?, ho_va_ten = ? WHERE id = ?', [req.user.id, username, username, existing.id]);
                        rows = [{ id: existing.id }];
                    }
                } else {
                    const [ins] = await db.query('INSERT INTO sinh_vien (id_tai_khoan, ma_sinh_vien, ho_va_ten, gioi_tinh, email) VALUES (?, ?, ?, ?, ?)', [req.user.id, username, username, 'Khác', userEmail || null]);
                    rows = [{ id: ins.insertId }];
                }
            }
        }

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Sinh viên không tồn tại.' });
        }

        const studentId = rows[0].id;
        await db.query('UPDATE sinh_vien SET ma_sinh_vien = ?, ho_va_ten = ?, gioi_tinh = ?, dien_thoai = ?, email = ?, lop = ? WHERE id = ?',
            [student_code || null, full_name || null, gender || null, phone || null, email || null, class_name || null, studentId]);
        res.json({ message: 'Cập nhật hồ sơ thành công!' });
    } catch (err) {
        console.error('updateMyStudent error:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        await db.query('DELETE FROM sinh_vien WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa sinh viên thành công!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
