const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

async function ensureSchema() {
    try {
        const [rows] = await promisePool.query("SHOW COLUMNS FROM students LIKE 'bed_number'");
        if (rows.length === 0) {
            await promisePool.query('ALTER TABLE students ADD COLUMN bed_number INT NULL');
            console.log('=== Đã thêm cột bed_number vào bảng students ===');
        }
        try {
            const [idx] = await promisePool.query("SHOW INDEX FROM students WHERE Key_name = 'ux_room_bed'");
            if (idx.length === 0) {
                await promisePool.query('CREATE UNIQUE INDEX ux_room_bed ON students (room_id, bed_number)');
                console.log('=== Đã tạo index ux_room_bed (room_id, bed_number) ===');
            }
        } catch (err) {
            console.error('Lỗi khi kiểm tra/tạo index:', err.message);
        }

        try {
            const [tables] = await promisePool.query("SHOW TABLES LIKE 'sinh_vien'");
            if (tables.length > 0) {
                const [idx2] = await promisePool.query("SHOW INDEX FROM sinh_vien WHERE Key_name = 'ux_room_bed'");
                if (idx2.length === 0) {
                    await promisePool.query('CREATE UNIQUE INDEX ux_room_bed ON sinh_vien (id_phong, so_giuong)');
                    console.log('=== Đã tạo index ux_room_bed trên sinh_vien (id_phong, so_giuong) ===');
                }
            }
        } catch (err) {
            console.error('Lỗi khi kiểm tra/tạo index trên sinh_vien:', err.message);
        }
    } catch (err) {
        console.error('Lỗi kiểm tra/điều chỉnh schema:', err.message);
    }

    try {
        const [billStudentCols] = await promisePool.query("SHOW COLUMNS FROM bills LIKE 'student_id'");
        if (billStudentCols.length === 0) {
            await promisePool.query('ALTER TABLE bills ADD COLUMN student_id INT NULL');
            console.log('=== Đã thêm cột student_id vào bảng bills ===');
        }
        const [billRegCols] = await promisePool.query("SHOW COLUMNS FROM bills LIKE 'registration_id'");
        if (billRegCols.length === 0) {
            await promisePool.query('ALTER TABLE bills ADD COLUMN registration_id INT NULL');
            console.log('=== Đã thêm cột registration_id vào bảng bills ===');
        }
    } catch (err) {
        console.error('Lỗi khi kiểm tra/điều chỉnh bills schema:', err.message);
    }

    try {
        const [requestCols] = await promisePool.query("SHOW COLUMNS FROM registration_requests LIKE 'bed_number'");
        if (requestCols.length === 0) {
            await promisePool.query('ALTER TABLE registration_requests ADD COLUMN bed_number INT NULL');
            console.log('=== Đã thêm cột bed_number vào bảng registration_requests ===');
        }
    } catch (err) {
        console.error('Lỗi khi kiểm tra/điều chỉnh registration_requests schema:', err.message);
    }
    // Ensure registration_requests table exists with bed_number
    try {
        const [tables] = await promisePool.query("SHOW TABLES LIKE 'registration_requests'");
        if (tables.length === 0) {
            await promisePool.query(
                `CREATE TABLE registration_requests (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    student_id INT NULL,
                    full_name VARCHAR(100) NOT NULL,
                    student_code VARCHAR(20) NOT NULL,
                    phone VARCHAR(15),
                    email VARCHAR(50),
                    room_id INT NULL,
                    bed_number INT NULL,
                    start_date DATE NULL,
                    end_date DATE NULL,
                    status VARCHAR(20) DEFAULT 'Chờ duyệt',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL,
                    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
                )`
            );
            console.log('=== Đã tạo bảng registration_requests ===');
        } else {
            const [reqCols] = await promisePool.query("SHOW COLUMNS FROM registration_requests LIKE 'bed_number'");
            if (reqCols.length === 0) {
                await promisePool.query('ALTER TABLE registration_requests ADD COLUMN bed_number INT NULL');
                console.log('=== Đã thêm cột bed_number vào bảng registration_requests ===');
            }
            const [dateCols] = await promisePool.query("SHOW COLUMNS FROM registration_requests LIKE 'start_date'");
            if (dateCols.length === 0) {
                await promisePool.query('ALTER TABLE registration_requests ADD COLUMN start_date DATE NULL');
                console.log('=== Đã thêm cột start_date vào bảng registration_requests ===');
            }
            const [endDateCols] = await promisePool.query("SHOW COLUMNS FROM registration_requests LIKE 'end_date'");
            if (endDateCols.length === 0) {
                await promisePool.query('ALTER TABLE registration_requests ADD COLUMN end_date DATE NULL');
                console.log('=== Đã thêm cột end_date vào bảng registration_requests ===');
            }
        }
    } catch (err) {
        console.error('Lỗi khi kiểm tra/điều chỉnh registration_requests schema:', err.message);
    }
    // Ensure users.status column exists (older DBs may miss it)
    try {
        const [uRows] = await promisePool.query("SHOW COLUMNS FROM users LIKE 'status'");
        if (uRows.length === 0) {
            await promisePool.query("ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT 'Hoạt động'");
            console.log('=== Đã thêm cột status vào bảng users ===');
        }
    } catch (err) {
        console.error('Lỗi khi kiểm tra/điều chỉnh users schema:', err.message);
    }

    // Ensure students.user_id exists (for linking created users to student records)
    try {
        const [uCols] = await promisePool.query("SHOW COLUMNS FROM students LIKE 'user_id'");
        if (uCols.length === 0) {
            await promisePool.query('ALTER TABLE students ADD COLUMN user_id INT NULL');
            console.log('=== Đã thêm cột user_id vào bảng students ===');
        }
    } catch (err) {
        console.error('Lỗi khi kiểm tra/điều chỉnh students.user_id:', err.message);

        // Ensure notifications table exists
        try {
            const [tables] = await promisePool.query("SHOW TABLES LIKE 'notifications'");
            if (tables.length === 0) {
                await promisePool.query(`CREATE TABLE IF NOT EXISTS notifications (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    title VARCHAR(200) NOT NULL,
                    body TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`);
                console.log('=== Đã tạo bảng notifications (nếu chưa tồn tại) ===');
            }
        } catch (err) {
            console.error('Lỗi khi kiểm tra/điều chỉnh notifications schema:', err.message);
        }
    }
}

async function testConnection() {
    try {
        await promisePool.query('SELECT 1');
        console.log('=== Đã kết nối thành công tới Database MySQL! ===');
    } catch (err) {
        console.error(' KẾT NỐI DATABASE THẤT BẠI! Lỗi:', err.message);
    }
}

console.log('=== Calling testConnection now ===');
testConnection();
module.exports = promisePool;