const db = require('./config/db');
(async()=>{
  try {
    const [reqs] = await db.query(`SELECT id, student_id, full_name, student_code, phone, email, room_id, bed_number, status, created_at FROM registration_requests ORDER BY created_at DESC LIMIT 20`);
    console.log('registration_requests:', JSON.stringify(reqs, null, 2));
    const [contracts] = await db.query(`SELECT id, id_sinh_vien, id_phong, ngay_bat_dau, ngay_ket_thuc, trang_thai FROM hop_dong ORDER BY id DESC LIMIT 20`);
    console.log('hop_dong:', JSON.stringify(contracts, null, 2));
    const [students] = await db.query(`SELECT id, ma_sinh_vien, ho_va_ten, email, id_tai_khoan, id_phong, so_giuong FROM sinh_vien ORDER BY id DESC LIMIT 20`);
    console.log('sinh_vien:', JSON.stringify(students, null, 2));
  } catch (err) { console.error(err); }
  process.exit();
})();
