const db = require('../config/db');

exports.getAllBills = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT b.*, r.room_number, r.type AS room_type, r.price AS room_price,
                s.full_name AS student_full_name, s.student_code AS student_code, s.bed_number AS student_bed_number,
                rr.full_name AS registration_full_name, rr.student_code AS registration_student_code, rr.bed_number AS registration_bed_number,
                (SELECT ss.full_name FROM students ss WHERE ss.room_id = b.room_id LIMIT 1) AS room_student_full_name,
                (SELECT ss.student_code FROM students ss WHERE ss.room_id = b.room_id LIMIT 1) AS room_student_code,
                (SELECT ss.bed_number FROM students ss WHERE ss.room_id = b.room_id LIMIT 1) AS room_student_bed_number
             FROM bills b
             LEFT JOIN rooms r ON b.room_id = r.id
             LEFT JOIN students s ON b.student_id = s.id
             LEFT JOIN registration_requests rr ON b.registration_id = rr.id
             ORDER BY b.bill_month DESC`
        );
        for (const r of rows) {
            if (r.student_full_name) {
                r.full_name = r.student_full_name;
                r.student_code = r.student_code;
                r.bed_number = r.student_bed_number;
            } else if (r.registration_full_name) {
                r.full_name = r.registration_full_name;
                r.student_code = r.registration_student_code;
                r.bed_number = r.registration_bed_number;
            } else {
                r.full_name = r.room_student_full_name;
                r.student_code = r.room_student_code;
                r.bed_number = r.room_student_bed_number;
            }
        }
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getBillsByRoom = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT b.*, r.room_number, r.type AS room_type, r.price AS room_price,
                s.full_name AS student_full_name, s.student_code AS student_code, s.bed_number AS student_bed_number,
                rr.full_name AS registration_full_name, rr.student_code AS registration_student_code, rr.bed_number AS registration_bed_number,
                (SELECT ss.full_name FROM students ss WHERE ss.room_id = b.room_id LIMIT 1) AS room_student_full_name,
                (SELECT ss.student_code FROM students ss WHERE ss.room_id = b.room_id LIMIT 1) AS room_student_code,
                (SELECT ss.bed_number FROM students ss WHERE ss.room_id = b.room_id LIMIT 1) AS room_student_bed_number
             FROM bills b
             LEFT JOIN rooms r ON b.room_id = r.id
             LEFT JOIN students s ON b.student_id = s.id
             LEFT JOIN registration_requests rr ON b.registration_id = rr.id
             WHERE b.room_id = ?
             ORDER BY b.bill_month DESC`,
            [req.params.roomId]
        );
        for (const r of rows) {
            if (r.student_full_name) {
                r.full_name = r.student_full_name;
                r.student_code = r.student_code;
                r.bed_number = r.student_bed_number;
            } else if (r.registration_full_name) {
                r.full_name = r.registration_full_name;
                r.student_code = r.registration_student_code;
                r.bed_number = r.registration_bed_number;
            } else {
                r.full_name = r.room_student_full_name;
                r.student_code = r.room_student_code;
                r.bed_number = r.room_student_bed_number;
            }
        }
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createBill = async (req, res) => {
    const { room_id, student_id, registration_id, bill_month, electricity_cost, water_cost, room_cost, status } = req.body;
    try {
        await db.query(
            'INSERT INTO bills (room_id, student_id, registration_id, bill_month, electricity_cost, water_cost, room_cost, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [room_id, student_id || null, registration_id || null, bill_month, electricity_cost, water_cost, room_cost, status || 'Chưa thanh toán']
        );
        res.status(201).json({ message: 'Tạo hóa đơn thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateBill = async (req, res) => {
    const { room_id, student_id, registration_id, bill_month, electricity_cost, water_cost, room_cost, status } = req.body;
    try {
        await db.query(
            'UPDATE bills SET room_id = ?, student_id = ?, registration_id = ?, bill_month = ?, electricity_cost = ?, water_cost = ?, room_cost = ?, status = ? WHERE id = ?',
            [room_id, student_id || null, registration_id || null, bill_month, electricity_cost, water_cost, room_cost, status, req.params.id]
        );
        res.json({ message: 'Cập nhật hóa đơn thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteBill = async (req, res) => {
    try {
        await db.query('DELETE FROM bills WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa hóa đơn thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
