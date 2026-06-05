const db = require('../config/db');

exports.getAllUtilities = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT utilities.*,
                    rooms.room_number,
                    COALESCE(students.full_name, '---') AS student_name,
                    COALESCE(students.student_code, '---') AS student_code,
                    COALESCE(students.phone, '---') AS student_phone,
                    COALESCE(students.class_name, '---') AS student_class,
                    COALESCE(students.bed_number, '---') AS student_bed_number
             FROM utility_readings AS utilities
             LEFT JOIN rooms ON utilities.room_id = rooms.id
             LEFT JOIN students ON utilities.room_id = students.room_id
             ORDER BY utilities.month DESC`
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getUtilitiesByRoom = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT utilities.*,
                    rooms.room_number,
                    COALESCE(students.full_name, '---') AS student_name,
                    COALESCE(students.student_code, '---') AS student_code,
                    COALESCE(students.phone, '---') AS student_phone,
                    COALESCE(students.class_name, '---') AS student_class,
                    COALESCE(students.bed_number, '---') AS student_bed_number
             FROM utility_readings AS utilities
             LEFT JOIN rooms ON utilities.room_id = rooms.id
             LEFT JOIN students ON utilities.room_id = students.room_id
             WHERE utilities.room_id = ?
             ORDER BY utilities.month DESC`,
            [req.params.roomId]
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createUtility = async (req, res) => {
    const { room_id, month, old_electric, old_water, status } = req.body;
    try {
        const electricity_amount = (old_electric || 0) * 3500;
        const water_amount = (old_water || 0) * 1500;
        const total_amount = electricity_amount + water_amount;
        await db.query(
            'INSERT INTO utility_readings (room_id, month, old_electric, new_electric, old_water, new_water, total_amount, status) VALUES (?, ?, ?, 0, ?, 0, ?, ?)',
            [room_id, month, old_electric || 0, old_water || 0, total_amount, status || 'Chưa thanh toán']
        );
        res.status(201).json({ message: 'Thêm chỉ số điện nước thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateUtility = async (req, res) => {
    const { room_id, month, old_electric, old_water, status } = req.body;
    try {
        const electricity_amount = (old_electric || 0) * 3500;
        const water_amount = (old_water || 0) * 1500;
        const total_amount = electricity_amount + water_amount;
        await db.query(
            'UPDATE utility_readings SET room_id = ?, month = ?, old_electric = ?, new_electric = 0, old_water = ?, new_water = 0, total_amount = ?, status = ? WHERE id = ?',
            [room_id, month, old_electric || 0, old_water || 0, total_amount, status || 'Chưa thanh toán', req.params.id]
        );
        res.json({ message: 'Cập nhật chỉ số điện nước thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteUtility = async (req, res) => {
    try {
        await db.query('DELETE FROM utility_readings WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa bản ghi điện nước thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
