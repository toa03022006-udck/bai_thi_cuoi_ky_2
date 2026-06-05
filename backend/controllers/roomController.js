const db = require('../config/db');

const parseCapacity = (roomType) => {
    const num = parseInt(String(roomType || '').match(/\d+/)?.[0], 10);
    return Number.isFinite(num) && num > 0 ? num : 4;
};

const mapRoomRow = (row) => ({
    id: row.id,
    room_number: row.so_phong,
    type: row.loai,
    price: Number(row.gia || 0),
    status: row.trang_thai,
    current_people: Number(row.current_people || 0),
    capacity: parseCapacity(row.loai),
    area: row.area || null,
    description: row.description || null,
});

exports.getAllRooms = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT phong.*, COUNT(sinh_vien.id) AS current_people FROM phong LEFT JOIN sinh_vien ON phong.id = sinh_vien.id_phong GROUP BY phong.id'
        );
        res.json(rows.map(mapRoomRow));
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getRoomById = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT phong.*, COUNT(sinh_vien.id) AS current_people
             FROM phong
             LEFT JOIN sinh_vien ON phong.id = sinh_vien.id_phong
             WHERE phong.id = ?
             GROUP BY phong.id`,
            [req.params.id]
        );
        if (rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy phòng.' });

        const room = mapRoomRow(rows[0]);
        const [students] = await db.query(
            'SELECT so_giuong, ho_va_ten, ma_sinh_vien FROM sinh_vien WHERE id_phong = ? AND so_giuong IS NOT NULL',
            [req.params.id]
        );

        const totalBeds = parseCapacity(rows[0].loai);
        const beds = [];
        for (let i = 1; i <= totalBeds; i++) {
            const occupant = students.find(s => Number(s.so_giuong) === i);
            beds.push({
                number: i,
                status: occupant ? 'Đang ở' : 'Trống',
                student: occupant ? { full_name: occupant.ho_va_ten, student_code: occupant.ma_sinh_vien } : null
            });
        }

        res.json({ ...room, beds });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createRoom = async (req, res) => {
    const { room_number, type, price, status } = req.body;
    try {
        await db.query('INSERT INTO phong (so_phong, loai, gia, trang_thai) VALUES (?, ?, ?, ?)', [room_number, type, price, status || 'Còn trống']);
        res.status(201).json({ message: 'Thêm phòng thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateRoom = async (req, res) => {
    const { room_number, type, price, status } = req.body;
    try {
        await db.query('UPDATE phong SET so_phong = ?, loai = ?, gia = ?, trang_thai = ? WHERE id = ?',
            [room_number, type, price, status, req.params.id]);
        res.json({ message: 'Cập nhật phòng thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteRoom = async (req, res) => {
    try {
        await db.query('DELETE FROM phong WHERE id = ?', [req.params.id]);
        res.json({ message: 'Xóa phòng thành công!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
