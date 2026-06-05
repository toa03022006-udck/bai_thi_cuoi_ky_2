import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getRoomByIdAPI } from '../services/api';

export default function GuestRoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadRoom = async () => {
      try {
        setRoom(await getRoomByIdAPI(id));
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Không thể tải thông tin phòng.');
      }
    };
    loadRoom();
  }, [id]);

  if (error) {
    return (
      <div style={{ fontFamily: 'Arial, sans-serif', padding: '24px' }}>
        <p style={{ color: '#d93025' }}>{error}</p>
        <Link to="/" style={{ color: '#0b4a8b' }}>Quay về trang chủ</Link>
      </div>
    );
  }

  if (!room) {
    return (
      <div style={{ fontFamily: 'Arial, sans-serif', padding: '24px' }}>
        <p>Đang tải thông tin phòng...</p>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '24px', maxWidth: '920px', margin: '0 auto' }}>
      <div style={{ marginBottom: '18px' }}>
        <Link to="/" style={{ color: '#0b4a8b', textDecoration: 'none' }}>&larr; Quay về</Link>
      </div>
      <div style={{ padding: '24px', borderRadius: '18px', background: '#fff', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: '0 0 12px' }}>Phòng {room.room_number}</h1>
            <p style={{ margin: 0, color: '#495057' }}>Loại: {room.type}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0', fontWeight: '700', fontSize: '24px' }}>{Number(room.price).toLocaleString()}đ/tháng</p>
            <p style={{ margin: '8px 0 0', color: '#777' }}>Trạng thái: {room.status}</p>
          </div>
        </div>

        <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '18px', borderRadius: '16px', background: '#f8f9ff' }}>
            <h3 style={{ marginTop: 0 }}>Chi tiết phòng</h3>
            <p><strong>Số lượng hiện tại:</strong> {room.current_people || 0}</p>
            <p><strong>Giới hạn:</strong> {room.capacity || 'Không có dữ liệu'}</p>
          </div>
          <div style={{ padding: '18px', borderRadius: '16px', background: '#f8f9ff' }}>
            <h3 style={{ marginTop: 0 }}>Tiện ích</h3>
            <ul style={{ paddingLeft: '18px', margin: 0 }}>
              <li>Internet</li>
              <li>Điều hòa</li>
              <li>Vệ sinh riêng</li>
            </ul>
          </div>
        </div>

        <div style={{ marginTop: '24px' }}>
          <h3 style={{ marginBottom: '14px' }}>Trạng thái giường</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
            {(room.beds || []).map((bed) => {
              const occupied = bed.status === 'Đang ở';
              return (
                <div key={bed.number} style={{ padding: '16px', borderRadius: '14px', background: occupied ? '#e9f7ef' : '#f8f9fa', border: '1px solid ' + (occupied ? '#28a745' : '#ced4da') }}>
                  <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>Giường {bed.number}</div>
                  <div style={{ marginBottom: '8px', color: occupied ? '#155724' : '#6c757d', fontWeight: 600 }}>{bed.status}</div>
                  {occupied ? (
                    <div style={{ fontSize: '13px', color: '#495057' }}>
                      <div>{bed.student.full_name || 'Sinh viên'}</div>
                      <div style={{ color: '#6c757d' }}>Mã: {bed.student.student_code || '---'}</div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '13px', color: '#6c757d' }}>
                      Trống, bạn có thể chọn giường này
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          {localStorage.getItem('token') && (
            <button onClick={() => navigate('/register?room_id=' + room.id)} style={{ padding: '14px 20px', borderRadius: '12px', background: '#0b4a8b', color: '#fff', border: 'none', cursor: 'pointer' }}>
              Đăng ký phòng này
            </button>
          )}
          <Link to="/" style={{ padding: '14px 20px', borderRadius: '12px', background: '#6c757d', color: '#fff', textDecoration: 'none' }}>
            Quay về danh sách
          </Link>
        </div>
      </div>
    </div>
  );
}
