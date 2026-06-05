import React, { useEffect, useState } from 'react';
import { getRegistrationsAPI, updateRegistrationStatusAPI, deleteRegistrationAPI } from '../services/api';

export default function RegistrationManagement() {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState('');

  const loadRequests = async () => {
    try {
      setRequests(await getRegistrationsAPI());
    } catch (err) {
      console.error(err);
      setMessage('Không thể tải đơn đăng ký.');
    }
  };

  useEffect(() => { loadRequests(); }, []);

  const handleAction = async (id, status) => {
    try {
      await updateRegistrationStatusAPI(id, status);
      setMessage(`Đã chuyển trạng thái thành ${status}`);
      await loadRequests();
    } catch (err) {
      console.error(err);
      setMessage('Cập nhật trạng thái thất bại.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa đơn này?')) return;
    try {
      await deleteRegistrationAPI(id);
      setMessage('Xóa đơn thành công.');
      await loadRequests();
    } catch (err) {
      console.error(err);
      setMessage('Xóa đơn thất bại.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý đăng ký phòng</h1>
      <p>Quản lý các đơn đăng ký phòng của sinh viên.</p>
      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}
      <div style={{ background: '#fff', padding: '24px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#eef4ff', color: '#0b4a8b' }}>
              <th style={{ padding: '14px', textAlign: 'left' }}>Tên</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>MSSV</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>Phòng</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>Giường</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>Từ ngày</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>Đến ngày</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>Trạng thái</th>
              <th style={{ padding: '14px', textAlign: 'left' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                <td style={{ padding: '12px' }}>{request.full_name}</td>
                <td style={{ padding: '12px' }}>{request.student_code}</td>
                <td style={{ padding: '12px' }}>{request.room_number || 'Chưa chọn'}</td>
                <td style={{ padding: '12px' }}>{request.bed_number || 'Chưa chọn'}</td>
                <td style={{ padding: '12px' }}>{request.start_date ? new Date(request.start_date).toLocaleDateString('vi-VN') : 'Chưa chọn'}</td>
                <td style={{ padding: '12px' }}>{request.end_date ? new Date(request.end_date).toLocaleDateString('vi-VN') : 'Chưa chọn'}</td>
                <td style={{ padding: '12px' }}>{request.email || request.phone}</td>
                <td style={{ padding: '12px' }}>{request.status}</td>
                <td style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button onClick={() => handleAction(request.id, 'Đã duyệt')} style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#198754', color: '#fff', cursor: 'pointer' }}>Duyệt</button>
                  <button onClick={() => handleAction(request.id, 'Từ chối')} style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#dc3545', color: '#fff', cursor: 'pointer' }}>Từ chối</button>
                  <button onClick={() => handleDelete(request.id)} style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#6c757d', color: '#fff', cursor: 'pointer' }}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
