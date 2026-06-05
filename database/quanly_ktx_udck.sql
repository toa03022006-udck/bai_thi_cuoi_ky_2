CREATE DATABASE IF NOT EXISTS quanly_ktx_udck;
USE quanly_ktx_udck;

-- 1. Bảng Tài khoản
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'khách',
    status VARCHAR(20) DEFAULT 'Hoạt động',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bảng Phòng ký túc xá
DROP TABLE IF EXISTS rooms;
CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(10) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'Còn trống'
);

-- 3. Bảng Sinh viên nội trú
DROP TABLE IF EXISTS students;
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    student_code VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    gender VARCHAR(10) NOT NULL,
    phone VARCHAR(15),
    email VARCHAR(50),
    class_name VARCHAR(20),
    room_id INT,
    bed_number INT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
);

-- 4. Bảng Hợp đồng thuê phòng
DROP TABLE IF EXISTS contracts;
CREATE TABLE contracts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    room_id INT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Đang hoạt động',
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 5. Bảng Hóa đơn
DROP TABLE IF EXISTS bills;
CREATE TABLE bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT,
    bill_month VARCHAR(7) NOT NULL,
    electricity_cost DECIMAL(10,2) DEFAULT 0,
    water_cost DECIMAL(10,2) DEFAULT 0,
    room_cost DECIMAL(10,2) DEFAULT 0,
    status ENUM('Chưa thanh toán', 'Đã thanh toán') DEFAULT 'Chưa thanh toán',
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 6. Bảng Báo cáo sửa chữa
DROP TABLE IF EXISTS repairs;
CREATE TABLE repairs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT,
    description TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'Chờ xử lý',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 7. Bảng Đơn đăng ký phòng
DROP TABLE IF EXISTS registration_requests;
CREATE TABLE registration_requests (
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
);

-- 8. Bảng Thông báo
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Bảng Điện nước
DROP TABLE IF EXISTS utility_readings;
CREATE TABLE utility_readings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT,
    month VARCHAR(7) NOT NULL,
    old_electric INT DEFAULT 0,
    new_electric INT DEFAULT 0,
    old_water INT DEFAULT 0,
    new_water INT DEFAULT 0,
    total_amount DECIMAL(12,2) DEFAULT 0,
    status VARCHAR(30) DEFAULT 'Chưa thanh toán',
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- 10. Bảng Yêu cầu không ở nữa
DROP TABLE IF EXISTS move_out_requests;
CREATE TABLE move_out_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'Chờ duyệt',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    admin_note TEXT,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 11. Bảng Yêu cầu đổi phòng
DROP TABLE IF EXISTS room_change_requests;
CREATE TABLE room_change_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    current_room_id INT,
    requested_room_id INT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'Chờ duyệt',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    admin_note TEXT,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (current_room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (requested_room_id) REFERENCES rooms(id) ON DELETE SET NULL
);

-- 12. Bảng Feedback / Góp ý phản ánh
DROP TABLE IF EXISTS feedback;
CREATE TABLE feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    category VARCHAR(50),
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'Chưa xem',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    admin_reply TEXT,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- Thêm tài khoản Admin mặc định (Mật khẩu đăng nhập: admin123)
INSERT INTO users (username, email, password, role, status) VALUES 
('admin', 'admin@gmail.com', '$2b$10$Zj7Vc6yp.gXTqZyUOhjgIeKrPHxiUBmTPyVTF2QUHwaR60T787mCC', 'admin', 'Hoạt động');
