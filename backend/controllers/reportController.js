const db = require('../config/db');

exports.getReportSummary = async (req, res) => {
    try {
        const [[{ total_students }]] = await db.query('SELECT COUNT(*) AS total_students FROM students');
        const [[{ total_rooms }]] = await db.query('SELECT COUNT(*) AS total_rooms FROM rooms');
        const [[{ rooms_vacant }]] = await db.query('SELECT COUNT(*) AS rooms_vacant FROM rooms WHERE status = "Còn trống"');
        const [[{ active_contracts }]] = await db.query('SELECT COUNT(*) AS active_contracts FROM contracts WHERE status = "Đang hoạt động"');
        const [[{ pending_repairs }]] = await db.query('SELECT COUNT(*) AS pending_repairs FROM repairs WHERE status = "Chờ xử lý"');
        const [[{ monthly_revenue }]] = await db.query(
            'SELECT COALESCE(SUM(room_cost + electricity_cost + water_cost), 0) AS monthly_revenue FROM bills WHERE bill_month = DATE_FORMAT(CURRENT_DATE(), "%Y-%m")'
        );
        const [[{ current_month }]] = await db.query('SELECT DATE_FORMAT(CURRENT_DATE(), "%Y-%m") AS current_month');

        res.json({ total_students, total_rooms, rooms_vacant, active_contracts, pending_repairs, monthly_revenue, current_month });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
