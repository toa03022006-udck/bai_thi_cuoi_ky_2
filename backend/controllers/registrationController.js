const db = require('../config/db');

exports.getAllRequests = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT requests.*, students.ho_va_ten AS student_name, students.ma_sinh_vien AS student_code, phong.so_phong AS room_number
             FROM registration_requests AS requests
             LEFT JOIN sinh_vien AS students ON requests.student_id = students.id
             LEFT JOIN phong ON requests.room_id = phong.id
             ORDER BY requests.created_at DESC`
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createRequest = async (req, res) => {
    let { full_name, student_code, phone, email, room_id, bed_number, start_date, end_date } = req.body;
    try {
        let studentId = null;
        if (req.user?.role === 'khách') {
            const [students] = await db.query(
                'SELECT id, id_phong AS room_id, ho_va_ten AS full_name, ma_sinh_vien AS student_code, dien_thoai AS phone, email FROM sinh_vien WHERE id_tai_khoan = ?',
                [req.user.id]
            );
            if (students.length > 0) {
                const student = students[0];
                studentId = student.id;

                if (student.room_id) {
                    return res.status(400).json({ message: 'Tài khoản của bạn đã có phòng. Không thể đăng ký thêm.' });
                }

                full_name = full_name || student.full_name;
                student_code = student_code || student.student_code;
                phone = phone || student.phone;
                email = email || student.email;
            }
        }

        let userEmail = req.user?.email || null;
        if (req.user && !userEmail) {
            const [accountRows] = await db.query('SELECT dia_chi_email AS email FROM tai_khoan WHERE id = ? LIMIT 1', [req.user.id]);
            if (accountRows.length > 0) {
                userEmail = accountRows[0].email;
            }
        }

        if (room_id && bed_number) {
            const [existingStudents] = await db.query('SELECT id FROM sinh_vien WHERE id_phong = ? AND so_giuong = ?', [room_id, bed_number]);
            if (existingStudents.length > 0) {
                return res.status(400).json({ message: 'Giường đã có người ở trong phòng này. Vui lòng chọn giường khác.' });
            }
            const [existingRequests] = await db.query(
                'SELECT id FROM registration_requests WHERE room_id = ? AND bed_number = ? AND status = ? LIMIT 1',
                [room_id, bed_number, 'Chờ duyệt']
            );
            if (existingRequests.length > 0) {
                return res.status(400).json({ message: 'Giường này đang có đơn đăng ký chờ duyệt. Vui lòng chọn giường khác.' });
            }
        }

        if (req.user) {
            const [existingReqs] = await db.query(
                'SELECT id FROM registration_requests WHERE (email = ? OR student_id = ?) AND status = ? LIMIT 1',
                [userEmail, studentId, 'Chờ duyệt']
            );
            if (existingReqs.length > 0) {
                return res.status(400).json({ message: 'Bạn đã gửi đơn đăng ký. Vui lòng đợi admin xử lý hoặc liên hệ admin để xóa.' });
            }
        }

        await db.query(
            'INSERT INTO registration_requests (student_id, full_name, student_code, phone, email, room_id, bed_number, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [studentId || null, full_name, student_code, phone, email, room_id || null, bed_number || null, start_date || null, end_date || null, 'Chờ duyệt']
        );
        res.status(201).json({ message: 'Tạo đơn đăng ký thành công!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateRequestStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const [requests] = await db.query('SELECT * FROM registration_requests WHERE id = ?', [req.params.id]);
        if (requests.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy đơn đăng ký.' });
        }
        const request = requests[0];

        if (status === 'Đã duyệt') {
            let studentId = request.student_id;
            let userId = null;

            if (!studentId) {
                const [users] = await db.query(
                    'SELECT id FROM tai_khoan WHERE dia_chi_email = ? LIMIT 1',
                    [request.email]
                );
                if (users.length > 0) {
                    userId = users[0].id;
                }

                const [candidates] = await db.query(
                    'SELECT id FROM sinh_vien WHERE email = ? OR ma_sinh_vien = ? LIMIT 1',
                    [request.email, request.student_code]
                );
                if (candidates.length > 0) {
                    studentId = candidates[0].id;
                }
            }

            if (request.room_id && request.bed_number) {
                const [conflict] = await db.query(
                    'SELECT id FROM sinh_vien WHERE id_phong = ? AND so_giuong = ? AND id != ?',
                    [request.room_id, request.bed_number, studentId || 0]
                );
                if (conflict.length > 0) {
                    return res.status(400).json({ message: 'Giường đã có người ở trong phòng này. Vui lòng kiểm tra lại.' });
                }
            }

            if (studentId) {
                await db.query(
                    'UPDATE sinh_vien SET ho_va_ten = ?, ma_sinh_vien = ?, dien_thoai = ?, email = ?, id_phong = ?, so_giuong = ?, id_tai_khoan = ? WHERE id = ?',
                    [request.full_name, request.student_code, request.phone, request.email, request.room_id || null, request.bed_number || null, userId || request.student_id || null, studentId]
                );
                await db.query('UPDATE registration_requests SET student_id = ? WHERE id = ?', [studentId, req.params.id]);
            } else {
                const [result] = await db.query(
                    'INSERT INTO sinh_vien (ma_sinh_vien, ho_va_ten, gioi_tinh, dien_thoai, email, id_phong, so_giuong, id_tai_khoan) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [request.student_code, request.full_name, 'Khác', request.phone, request.email, request.room_id || null, request.bed_number || null, userId || null]
                );
                studentId = result.insertId;
                await db.query('UPDATE registration_requests SET student_id = ? WHERE id = ?', [studentId, req.params.id]);
            }

            if (request.start_date && request.end_date && request.room_id && studentId) {
                try {
                    await db.query(
                        'INSERT INTO hop_dong (id_sinh_vien, id_phong, ngay_bat_dau, ngay_ket_thuc, trang_thai) VALUES (?, ?, ?, ?, ?)',
                        [studentId, request.room_id, request.start_date, request.end_date, 'Đang hoạt động']
                    );
                } catch (contractErr) {
                    console.error('Failed to create contract:', contractErr.message);
                }
            }
        }

        await db.query('UPDATE registration_requests SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Cập nhật trạng thái đơn thành công!' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Giường đã có người ở trong phòng này. Vui lòng kiểm tra lại.' });
        }
        res.status(500).json({ error: err.message });
    }
};

exports.deleteRequest = async (req, res) => {
    try {
        await db.query('DELETE FROM registration_requests WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa đơn đăng ký thành công!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMyRequests = async (req, res) => {
    try {
        let userEmail = req.user?.email || null;
        const userId = req.user?.id;
        if (!userEmail) {
            const [accountRows] = await db.query('SELECT dia_chi_email AS email FROM tai_khoan WHERE id = ? LIMIT 1', [userId]);
            if (accountRows.length > 0) {
                userEmail = accountRows[0].email;
            }
        }
        const [studentRows] = await db.query('SELECT id FROM sinh_vien WHERE id_tai_khoan = ? LIMIT 1', [userId]);
        const studentId = studentRows.length > 0 ? studentRows[0].id : null;

        const [rows] = await db.query(
            `SELECT requests.*, phong.so_phong AS room_number
             FROM registration_requests AS requests
             LEFT JOIN phong ON requests.room_id = phong.id
             WHERE requests.student_id = ? OR requests.email = ?
             ORDER BY requests.created_at DESC`,
            [studentId, userEmail]
        );

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
