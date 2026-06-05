const db = require('./config/db');
const userId = Number(process.argv[2] || 31); // account id to inspect (pass as first arg)
(async()=>{
  try {
    console.log('=== /students/me logic ===');
    let [rows] = await db.query(
      `SELECT sinh_vien.*, phong.so_phong AS room_number, phong.loai AS room_type, phong.gia AS room_price
             FROM sinh_vien
             LEFT JOIN phong ON sinh_vien.id_phong = phong.id
             WHERE sinh_vien.id_tai_khoan = ?
             ORDER BY (sinh_vien.lop IS NOT NULL) DESC, (sinh_vien.dien_thoai IS NOT NULL) DESC, sinh_vien.id DESC
             LIMIT 1`,
      [userId]
    );
    if (rows.length === 0) {
      const [accounts] = await db.query('SELECT dia_chi_email AS email, ten AS username FROM tai_khoan WHERE id = ? LIMIT 1', [userId]);
      console.log('account row:', accounts);
      if (accounts.length > 0 && accounts[0].email) {
        [rows] = await db.query(
          `SELECT sinh_vien.*, phong.so_phong AS room_number, phong.loai AS room_type, phong.gia AS room_price
                     FROM sinh_vien
                     LEFT JOIN phong ON sinh_vien.id_phong = phong.id
                     WHERE sinh_vien.email = ? AND sinh_vien.id_tai_khoan IS NULL
                     ORDER BY (sinh_vien.lop IS NOT NULL) DESC, (sinh_vien.dien_thoai IS NOT NULL) DESC, sinh_vien.id DESC
                     LIMIT 1`,
          [accounts[0].email]
        );
        console.log('found by email rows:', rows);
      }
    }
    console.log('student/me result:', rows[0]||null);

    console.log('\n=== /registrations/me logic ===');
    let userEmail = null;
    const [acct] = await db.query('SELECT dia_chi_email AS email FROM tai_khoan WHERE id = ? LIMIT 1', [userId]);
    if (acct.length>0) userEmail = acct[0].email;
    const [studentRows] = await db.query('SELECT id FROM sinh_vien WHERE id_tai_khoan = ?', [userId]);
    const studentId = studentRows.length > 0 ? studentRows[0].id : null;
    const [reqs] = await db.query(`SELECT requests.*, phong.so_phong AS room_number
             FROM registration_requests AS requests
             LEFT JOIN phong ON requests.room_id = phong.id
             WHERE requests.student_id = ? OR requests.email = ?
             ORDER BY requests.created_at DESC`,
      [studentId, userEmail]
    );
    console.log('registrations/me result:', reqs);

    console.log('\n=== /contracts/me logic ===');
    let email = null;
    let username = null;
    const [urows] = await db.query('SELECT ten AS username, dia_chi_email AS email FROM tai_khoan WHERE id = ? LIMIT 1', [userId]);
    if (urows.length>0) { username = urows[0].username; email = urows[0].email; }
    const [contractRows] = await db.query(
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
      [userId, email, username]
    );
    console.log('contracts/me result:', contractRows);

  } catch (err) { console.error(err); }
  process.exit();
})();
