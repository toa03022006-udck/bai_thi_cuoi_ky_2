const db = require('./config/db');
(async () => {
  try {
    const [rows] = await db.query(
      "SELECT id, student_id, full_name, student_code, room_id, bed_number, status, created_at FROM registration_requests WHERE status = 'Đã duyệt' ORDER BY created_at DESC"
    );
    console.log(JSON.stringify(rows, null, 2));
  } catch (e) {
    console.error('ERROR', e);
    process.exit(1);
  }
  process.exit();
})();