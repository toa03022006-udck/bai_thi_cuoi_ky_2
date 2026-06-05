const db = require('../config/db');

exports.getAllContracts = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT hop_dong.id,
                    hop_dong.id_sinh_vien AS student_id,
                    hop_dong.id_phong AS room_id,
                    hop_dong.ngay_bat_dau AS start_date,
                    hop_dong.ngay_ket_thuc AS end_date,
                    hop_dong.trang_thai AS status,
                    COALESCE(students.ho_va_ten, 'N/A') AS student_name,
                    COALESCE(students.ma_sinh_vien, 'N/A') AS student_code,
                    COALESCE(students.dien_thoai, '---') AS student_phone,
                    COALESCE(students.lop, '---') AS student_class,
                    COALESCE(students.so_giuong, '---') AS bed_number,
                    COALESCE(rooms.so_phong, 'N/A') AS room_number,
                    COALESCE(rooms.loai, 'N/A') AS room_type,
                    COALESCE(rooms.gia, 0) AS room_price,
                    DATEDIFF(hop_dong.ngay_ket_thuc, hop_dong.ngay_bat_dau) AS duration_days
             FROM hop_dong
             LEFT JOIN sinh_vien AS students ON hop_dong.id_sinh_vien = students.id
             LEFT JOIN phong AS rooms ON hop_dong.id_phong = rooms.id
             ORDER BY hop_dong.id DESC`
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getMyContracts = async (req, res) => {
    try {
        let email = req.user.email || null;
        let username = req.user.username || null;
        if (!email || !username) {
            try {
                const [uRows] = await db.query('SELECT ten AS username, dia_chi_email AS email FROM tai_khoan WHERE id = ? LIMIT 1', [req.user.id]);
                if (uRows && uRows.length > 0) {
                    username = username || uRows[0].username;
                    email = email || uRows[0].email;
                }
            } catch (e) {
                // ignore
            }
        }

        const [rows] = await db.query(
            `SELECT hop_dong.id,
                    hop_dong.id_sinh_vien AS student_id,
                    hop_dong.id_phong AS room_id,
                    hop_dong.ngay_bat_dau AS start_date,
                    hop_dong.ngay_ket_thuc AS end_date,
                    hop_dong.trang_thai AS status,
                    COALESCE(students.ho_va_ten, 'N/A') AS student_name,
                    COALESCE(students.ma_sinh_vien, 'N/A') AS student_code,
                    COALESCE(students.dien_thoai, '---') AS student_phone,
                    COALESCE(students.lop, '---') AS student_class,
                    COALESCE(students.so_giuong, '---') AS bed_number,
                    COALESCE(rooms.so_phong, 'N/A') AS room_number,
                    COALESCE(rooms.loai, 'N/A') AS room_type,
                    COALESCE(rooms.gia, 0) AS room_price,
                    DATEDIFF(hop_dong.ngay_ket_thuc, hop_dong.ngay_bat_dau) AS duration_days
             FROM hop_dong
             LEFT JOIN sinh_vien AS students ON hop_dong.id_sinh_vien = students.id
             LEFT JOIN phong AS rooms ON hop_dong.id_phong = rooms.id
             WHERE (students.id_tai_khoan = ? OR students.email = ? OR students.ma_sinh_vien = ?)
             ORDER BY hop_dong.id DESC`,
            [req.user.id, email, username]
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createContract = async (req, res) => {
    const { student_id, room_id, start_date, end_date, status } = req.body;
    try {
        await db.query(
            'INSERT INTO hop_dong (id_sinh_vien, id_phong, ngay_bat_dau, ngay_ket_thuc, trang_thai) VALUES (?, ?, ?, ?, ?)',
            [student_id, room_id, start_date, end_date, status || 'Đang hoạt động']
        );
        res.status(201).json({ message: 'Tạo hợp đồng thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateContract = async (req, res) => {
    const { student_id, room_id, start_date, end_date, status } = req.body;
    try {
        await db.query(
            'UPDATE hop_dong SET id_sinh_vien = ?, id_phong = ?, ngay_bat_dau = ?, ngay_ket_thuc = ?, trang_thai = ? WHERE id = ?',
            [student_id, room_id, start_date, end_date, status, req.params.id]
        );
        res.json({ message: 'Cập nhật hợp đồng thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteContract = async (req, res) => {
    try {
        await db.query('DELETE FROM hop_dong WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa hợp đồng thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
