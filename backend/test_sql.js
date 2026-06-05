const db = require('./config/db');
(async () => {
  try {
    const params = [16, 'ato.k24tt@kontum.udn.vn', '4'];
    const sql = `SELECT contracts.*, COALESCE(students.full_name,'N/A') AS student_name, COALESCE(students.student_code,'N/A') AS student_code, COALESCE(rooms.room_number,'N/A') AS room_number FROM contracts LEFT JOIN students ON contracts.student_id = students.id LEFT JOIN rooms ON contracts.room_id = rooms.id WHERE (students.user_id = ? OR students.email = ? OR students.student_code = ?) ORDER BY contracts.id DESC`;
    const [rows] = await db.query(sql, params);
    console.log('rows:', JSON.stringify(rows, null, 2));
  } catch (e) {
    console.error('error:', e.message);
  } finally {
    process.exit(0);
  }
})();
