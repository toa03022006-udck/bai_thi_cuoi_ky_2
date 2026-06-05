import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRoomsAPI } from '../services/api';

export default function GuestHome() {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [roomType, setRoomType] = useState('Tất cả');
  const [maxPrice, setMaxPrice] = useState(350000);

  useEffect(() => {
    const loadData = async () => {
      try {
        setRooms(await getRoomsAPI());
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, []);

  const filteredRooms = rooms.filter((room) => {
    const byName = room.room_number.toLowerCase().includes(search.toLowerCase());
    const byType = roomType === 'Tất cả' || room.type.toLowerCase().includes(roomType.toLowerCase());
    const byPrice = room.price <= maxPrice;
    return byName && byType && byPrice;
  });

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', color: '#333' }}>
      <header style={{ padding: '40px 20px', background: 'linear-gradient(135deg, #003d7a 0%, #007bff 100%)', color: '#fff' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px', alignItems: 'center' }}>
          <div>
            <h1>Chào mừng đến với Ký túc xá UDCK</h1>
            <p style={{ maxWidth: '760px', fontSize: '18px', lineHeight: '1.7' }}>
              Khám phá phòng trọ tiện nghi, xem trạng thái đặt phòng và thanh toán, đồng thời gửi yêu cầu trực tiếp đến ban quản lý.
            </p>
          </div>

          <div style={{ background: '#fff', borderRadius: '18px', padding: '24px', boxShadow: '0 18px 40px rgba(0,0,0,0.12)', color: '#333', textAlign: 'center' }}>
            <h2 style={{ margin: '0 0 18px', color: '#0b4a8b' }}>Khám phá phòng của chúng tôi</h2>
            <p style={{ margin: '0 0 18px', color: '#555' }}>Danh sách phòng trống và các thông tin chi tiết ở dưới.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/login/student" style={{ padding: '12px 18px', borderRadius: '12px', background: '#0b4a8b', color: '#fff', textDecoration: 'none', fontWeight: '700' }}>
                Đăng nhập sinh viên
              </Link>
              <Link to="/login/admin" style={{ padding: '12px 18px', borderRadius: '12px', background: '#28a745', color: '#fff', textDecoration: 'none', fontWeight: '700' }}>
                Đăng nhập quản trị
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 20px' }}>
        <section style={{ marginBottom: '32px' }}>
          <h2>Giới thiệu ký túc xá</h2>
          <p>
            KTX UDCK cung cấp chỗ ở an toàn, sạch sẽ và tiện nghi cho sinh viên. Hệ thống có khu vực sinh hoạt chung, internet, bảo trì nhanh và đội ngũ hỗ trợ.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <div>
              <h2>Xem danh sách phòng</h2>
              <p>Chọn phòng phù hợp với yêu cầu của bạn.</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '12px' }}>
            <input
              type="text"
              placeholder="Tìm kiếm mã phòng"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: '1 1 220px', padding: '10px 12px', borderRadius: '8px', border: '1px solid #ccc' }}
            />
            <select value={roomType} onChange={(e) => setRoomType(e.target.value)} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #ccc' }}>
              <option>Tất cả</option>
              <option>Nam</option>
              <option>Nữ</option>
            </select>
            <input
              type="range"
              min="150000"
              max="350000"
              step="10000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: '200px' }}
            />
            <div style={{ minWidth: '140px', padding: '10px 12px', borderRadius: '8px', background: '#f5f5f5' }}>
              Giá tối đa: {maxPrice.toLocaleString()}đ
            </div>
          </div>

          <div style={{ display: 'grid', gap: '18px', marginTop: '24px' }}>
            {filteredRooms.length ? filteredRooms.map((room) => {
              const capacity = room.capacity || 4;
              const occupied = Number(room.current_people || 0);
              const available = Math.max(capacity - occupied, 0);
              return (
                <div key={room.id} style={{ border: '1px solid #ddd', borderRadius: '14px', padding: '20px', boxShadow: '0 3px 12px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ margin: 0 }}>Phòng {room.room_number}</h3>
                      <p style={{ margin: '6px 0 0', color: '#555' }}>Loại: {room.type}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ margin: 0, fontWeight: '700', fontSize: '18px' }}>{Number(room.price).toLocaleString()}đ/tháng</p>
                      <p style={{ margin: '4px 0 0', color: '#777' }}>Trạng thái: {room.status}</p>
                    </div>
                  </div>
                  <div style={{ marginTop: '18px', display: 'grid', gap: '8px' }}>
                    <span>Hiện có: {occupied}/{capacity} người</span>
                    <span>Giường trống: {available}</span>
                    <span>Giá phòng: {Number(room.price).toLocaleString()}đ/tháng</span>
                  </div>
                </div>
              );
            }) : (
              <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '14px', background: '#fff' }}>Không tìm thấy phòng phù hợp.</div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
