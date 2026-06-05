import React, { useEffect, useState } from 'react';
import { getUtilitiesAPI, createUtilityAPI, updateUtilityAPI, deleteUtilityAPI, getRoomsAPI, getStudentsAPI } from '../services/api';

const defaultForm = {
  room_id: '',
  student_id: '',
  electricity: '',
  water: '',
  status: 'Chưa thanh toán',
};

export default function UtilityManagement() {
  const [readings, setReadings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');

  const getCurrentMonth = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${month}/${year}`;
  };

  const loadData = async () => {
    try {
      const [utilData, roomData, stuData] = await Promise.all([
        getUtilitiesAPI(),
        getRoomsAPI(),
        getStudentsAPI()
      ]);
      console.log('Loaded rooms:', roomData);
      setReadings(utilData || []);
      setRooms(roomData || []);
      setStudents(stuData || []);
      if (!roomData || roomData.length === 0) {
        setMessage('Chưa có phòng nào. Vui lòng tạo phòng trước!');
      }
    } catch (err) {
      console.error('Load data error:', err);
      setMessage(`Lỗi tải dữ liệu: ${err.message || 'Không thể kết nối API'}`);
    }
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => {
    setForm(defaultForm);
    setSelectedId(null);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        room_id: Number(form.room_id),
        month: getCurrentMonth(),
        old_electric: Number(form.electricity) || 0,
        old_water: Number(form.water) || 0,
        status: form.status,
      };
      if (selectedId) {
        await updateUtilityAPI(selectedId, payload);
        setMessage('Cập nhật thành công!');
      } else {
        await createUtilityAPI(payload);
        setMessage('Lưu thành công!');
      }
      resetForm();
      await loadData();
    } catch (err) {
      console.error(err);
      setMessage('Lỗi khi lưu dữ liệu.');
    }
  };

  const handleEdit = (item) => {
    setSelectedId(item.id);
    setForm({
      room_id: item.room_id || '',
      student_id: item.student_id || '',
      electricity: item.old_electric || '',
      water: item.old_water || '',
      status: item.status || 'Chưa thanh toán',
    });
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa bản ghi này?')) return;
    try {
      await deleteUtilityAPI(id);
      setMessage('Xóa thành công!');
      if (selectedId === id) resetForm();
      await loadData();
    } catch (err) {
      console.error(err);
      setMessage('Xóa thất bại.');
    }
  };

  const computeTotal = () => {
    const electricity = Number(form.electricity || 0);
    const water = Number(form.water || 0);
    return electricity * 3500 + water * 1500;
  };

  const getStudentsByRoomId = (roomId) => {
    return students.filter(s => s.room_id === Number(roomId)) || [];
  };

  const getStudentById = (studentId) => {
    return students.find(s => s.id === Number(studentId)) || {};
  };

  const getRoomById = (roomId) => {
    return rooms.find(r => r.id === Number(roomId)) || {};
  };

  const electricity_amount = (Number(form.electricity) || 0) * 3500;
  const water_amount = (Number(form.water) || 0) * 1500;
  const total_amount = electricity_amount + water_amount;
  const currentRoom = getRoomById(Number(form.room_id));
  const currentStudent = getStudentById(Number(form.student_id));
  const studentsInRoom = getStudentsByRoomId(Number(form.room_id));

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '8px' }}>Quản lý điện nước</h1>
      <p style={{ color: '#666', marginBottom: '20px' }}>Nhập mức tiêu thụ điện (kWh) và nước (m³) cho các phòng.</p>

      {message && (
        <div style={{
          marginBottom: '20px',
          padding: '14px 16px',
          background: message.includes('thất bại') || message.includes('Lỗi') ? '#fee' : '#e9f7ef',
          border: `1px solid ${message.includes('thất bại') || message.includes('Lỗi') ? '#fcc' : '#c3eed9'}`,
          borderRadius: '12px',
          color: message.includes('thất bại') || message.includes('Lỗi') ? '#c33' : '#1d6f3f'
        }}>{message}</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '24px' }}>
        {/* Table */}
        <div style={{
          background: '#fff',
          padding: '24px',
          borderRadius: '18px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.03)',
          overflowX: 'auto'
        }}>
          <h2 style={{ marginBottom: '16px', fontSize: '18px', color: '#222' }}>Danh sách điện nước</h2>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '800px',
            fontSize: '14px'
          }}>
            <thead>
              <tr style={{ background: '#eef4ff', color: '#0b4a8b', fontWeight: 'bold' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Tên sinh viên</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>MSSV</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Phòng</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Giường</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Tháng</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Điện (kWh)</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Nước (m³)</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Tổng tiền</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Trạng thái</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {readings.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid #f1f3f5', fontSize: '13px' }}>
                  <td style={{ padding: '12px' }}>{item.student_name || '---'}</td>
                  <td style={{ padding: '12px' }}>{item.student_code || '---'}</td>
                  <td style={{ padding: '12px', fontWeight: '500' }}>{item.room_number || '---'}</td>
                  <td style={{ padding: '12px' }}>{item.student_bed_number || '---'}</td>
                  <td style={{ padding: '12px' }}>{item.month || '---'}</td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>{item.old_electric || 0}</td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>{item.old_water || 0}</td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: '500', color: '#d9534f' }}>
                    {Number(item.total_amount || 0).toLocaleString()}đ
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '500',
                      background: item.status === 'Đã thanh toán' ? '#d4edda' : '#fff3cd',
                      color: item.status === 'Đã thanh toán' ? '#155724' : '#856404'
                    }}>
                      {item.status || 'Chưa thanh toán'}
                    </span>
                  </td>
                  <td style={{ padding: '12px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleEdit(item)}
                      style={{
                        padding: '6px 10px',
                        background: '#0b4a8b',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      style={{
                        padding: '6px 10px',
                        background: '#dc3545',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {readings.length === 0 && (
            <div style={{ textAlign: 'center', color: '#999', padding: '40px 20px' }}>
              Chưa có bản ghi nào.
            </div>
          )}
        </div>

        {/* Form */}
        <div style={{
          background: '#fff',
          padding: '24px',
          borderRadius: '18px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.03)',
          height: 'fit-content'
        }}>
          <h2 style={{ marginBottom: '20px', fontSize: '18px', color: '#222' }}>
            {selectedId ? 'Cập nhật chỉ số' : 'Thêm chỉ số mới'}
          </h2>

          {/* Display student info */}
          {form.student_id && (
            <div style={{
              background: '#f8f9fa',
              padding: '12px',
              borderRadius: '10px',
              marginBottom: '16px',
              fontSize: '13px',
              border: '1px solid #dee2e6'
            }}>
              <div style={{ marginBottom: '6px' }}>
                <strong>Tên:</strong> {currentStudent.full_name || '---'}
              </div>
              <div style={{ marginBottom: '6px' }}>
                <strong>MSSV:</strong> {currentStudent.student_code || '---'}
              </div>
              <div style={{ marginBottom: '6px' }}>
                <strong>Phòng:</strong> {currentRoom.room_number || '---'}
              </div>
              <div>
                <strong>Giường:</strong> {currentStudent.bed_number || '---'}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
            {/* Month display */}
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#495057', fontWeight: '500', fontSize: '14px' }}>
                Tháng
              </label>
              <div style={{
                padding: '12px 14px',
                borderRadius: '10px',
                border: '1px solid #ced4da',
                background: '#f8f9fa',
                fontSize: '14px',
                color: '#666'
              }}>
                {getCurrentMonth()}
              </div>
            </div>

            {/* Room select */}
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#495057', fontWeight: '500', fontSize: '14px' }}>
                Phòng <span style={{ color: '#dc3545' }}>*</span>
              </label>
              <select
                value={form.room_id}
                onChange={e => setForm(prev => ({ ...prev, room_id: e.target.value, student_id: '' }))}
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid #ced4da',
                  fontSize: '14px',
                  fontFamily: 'inherit'
                }}
              >
                <option value="">Chọn phòng</option>
                {rooms.map(room => (
                  <option key={room.id} value={room.id}>{room.room_number}</option>
                ))}
              </select>
            </div>

            {/* Student select - only show if room is selected */}
            {form.room_id && (
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#495057', fontWeight: '500', fontSize: '14px' }}>
                  Sinh viên <span style={{ color: '#dc3545' }}>*</span>
                </label>
                <select
                  value={form.student_id}
                  onChange={e => setForm(prev => ({ ...prev, student_id: e.target.value }))}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1px solid #ced4da',
                    fontSize: '14px',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Chọn sinh viên</option>
                  {studentsInRoom.map(student => (
                    <option key={student.id} value={student.id}>
                      {student.full_name || student.student_code || `Sinh viên ${student.id}`}
                    </option>
                  ))}
                </select>
                {studentsInRoom.length === 0 && (
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '6px' }}>
                    Phòng này chưa có sinh viên
                  </div>
                )}
              </div>
            )}

            {/* Electricity */}
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#495057', fontWeight: '500', fontSize: '14px' }}>
                Điện (kWh) <span style={{ color: '#dc3545' }}>*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.electricity}
                onChange={e => setForm(prev => ({ ...prev, electricity: e.target.value }))}
                placeholder="0"
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid #ced4da',
                  fontSize: '14px',
                  fontFamily: 'inherit'
                }}
              />
              <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                Giá: 3.500đ/kWh
              </div>
            </div>

            {/* Water */}
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#495057', fontWeight: '500', fontSize: '14px' }}>
                Nước (m³) <span style={{ color: '#dc3545' }}>*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.water}
                onChange={e => setForm(prev => ({ ...prev, water: e.target.value }))}
                placeholder="0"
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid #ced4da',
                  fontSize: '14px',
                  fontFamily: 'inherit'
                }}
              />
              <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                Giá: 1.500đ/m³
              </div>
            </div>

            {/* Electricity amount */}
            <div style={{
              padding: '12px',
              borderRadius: '10px',
              background: '#e7f3ff',
              border: '1px solid #b3d9ff'
            }}>
              <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>Tiền điện</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0b4a8b' }}>
                {electricity_amount.toLocaleString()}đ
              </div>
            </div>

            {/* Water amount */}
            <div style={{
              padding: '12px',
              borderRadius: '10px',
              background: '#e7f3ff',
              border: '1px solid #b3d9ff'
            }}>
              <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>Tiền nước</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0b4a8b' }}>
                {water_amount.toLocaleString()}đ
              </div>
            </div>

            {/* Total amount */}
            <div style={{
              padding: '14px',
              borderRadius: '10px',
              background: '#fff3cd',
              border: '1px solid #ffc107'
            }}>
              <div style={{ fontSize: '13px', color: '#856404', marginBottom: '6px' }}>Tổng tiền</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#d9534f' }}>
                {total_amount.toLocaleString()}đ
              </div>
            </div>

            {/* Payment status */}
            <div>
              <label style={{ display: 'block', marginBottom: '6px', color: '#495057', fontWeight: '500', fontSize: '14px' }}>
                Trạng thái thanh toán
              </label>
              <select
                value={form.status}
                onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid #ced4da',
                  fontSize: '14px',
                  fontFamily: 'inherit'
                }}
              >
                <option value="Chưa thanh toán">Chưa thanh toán</option>
                <option value="Đã thanh toán">Đã thanh toán</option>
              </select>
            </div>

            {/* Actions */}
            <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr' }}>
              <button
                type="submit"
                style={{
                  padding: '12px',
                  background: '#0b4a8b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '14px'
                }}
              >
                {selectedId ? 'Cập nhật' : 'Lưu'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: '12px',
                  background: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '14px'
                }}
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
