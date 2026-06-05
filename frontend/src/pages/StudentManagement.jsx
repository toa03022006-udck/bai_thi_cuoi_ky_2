import React, { useEffect, useMemo, useState } from 'react';
import { getStudentsAPI, getRoomsAPI, createStudentAPI, updateStudentAPI, deleteStudentAPI } from '../services/api';

const defaultForm = {
  student_code: '',
  full_name: '',
  gender: 'Nam',
  phone: '',
  email: '',
  class_name: '',
  room_id: '',
  bed_number: '',
  password: '',
};

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');

  const loadStudents = async () => {
    try {
      const data = await getStudentsAPI();
      setStudents(data.map((student) => ({
        ...student,
        status: student.room_number ? 'Đang ở' : 'Chưa xếp',
      })));
    } catch (err) {
      console.error(err);
    }
  };

  const loadRooms = async () => {
    try {
      const data = await getRoomsAPI();
      setRooms(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadStudents();
    loadRooms();
  }, []);

  const filtered = useMemo(() => students.filter((student) =>
    student.student_code.toLowerCase().includes(query.toLowerCase()) ||
    student.full_name.toLowerCase().includes(query.toLowerCase())
  ), [students, query]);

  const resetForm = () => {
    setForm(defaultForm);
    setSelectedId(null);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        student_code: form.student_code,
        full_name: form.full_name,
        gender: form.gender,
        phone: form.phone,
        email: form.email,
        class_name: form.class_name,
        room_id: form.room_id ? Number(form.room_id) : null,
        bed_number: form.bed_number ? Number(form.bed_number) : null,
      };

      // Client-side duplicate-bed check within the same room
      if (payload.room_id && payload.bed_number) {
        const conflict = students.find(s => s.room_id === payload.room_id && Number(s.bed_number) === Number(payload.bed_number) && s.id !== selectedId);
        if (conflict) {
          setMessage('Giường đã có người ở trong phòng này. Vui lòng chọn giường khác.');
          return;
        }
      }

      if (selectedId) {
        await updateStudentAPI(selectedId, payload);
        setMessage('Cập nhật sinh viên thành công!');
      } else {
        // When creating new student, include password
        if (!form.password) {
          setMessage('Vui lòng nhập mật khẩu để tạo tài khoản.');
          return;
        }
        payload.password = form.password;
        await createStudentAPI(payload);
        setMessage('Thêm sinh viên và tạo tài khoản thành công!');
      }

      resetForm();
      await loadStudents();
    } catch (err) {
      console.error(err);
      const backendMessage = err?.response?.data?.message || err?.message;
      setMessage(backendMessage || 'Có lỗi xảy ra khi lưu sinh viên.');
    }
  };

  const handleEdit = (student) => {
    setSelectedId(student.id);
    setForm({
      student_code: student.student_code || '',
      full_name: student.full_name || '',
      gender: student.gender || 'Nam',
      phone: student.phone || '',
      email: student.email || '',
      class_name: student.class_name || '',
      room_id: student.room_id || '',
      bed_number: student.bed_number || '',
    });
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa sinh viên này?')) return;
    try {
      await deleteStudentAPI(id);
      await loadStudents();
      setMessage('Xóa sinh viên thành công!');
      if (selectedId === id) resetForm();
    } catch (err) {
      console.error(err);
      setMessage('Xóa sinh viên thất bại.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý sinh viên</h1>
      <p>Thêm, sửa, xóa và tìm kiếm thông tin sinh viên.</p>

      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '22px', marginTop: '18px' }}>
        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ margin: 0 }}>Danh sách sinh viên</h2>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Tìm MSSV hoặc tên"
              style={{ minWidth: '240px', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}
            />
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
              <thead>
                <tr style={{ background: '#eef4ff', color: '#0b4a8b' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>MSSV</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Họ tên</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Giới tính</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>SĐT</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Phòng</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Giường</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Trạng thái</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(student => (
                  <tr key={student.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                    <td style={{ padding: '12px' }}>{student.student_code}</td>
                    <td style={{ padding: '12px' }}>{student.full_name}</td>
                    <td style={{ padding: '12px' }}>{student.gender || '-'}</td>
                    <td style={{ padding: '12px' }}>{student.phone || '-'}</td>
                    <td style={{ padding: '12px' }}>{student.room_number || 'Chưa xếp'}</td>
                    <td style={{ padding: '12px' }}>{student.bed_number || 'Chưa xếp'}</td>
                    <td style={{ padding: '12px' }}>{student.status}</td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => handleEdit(student)} style={{ padding: '8px 12px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Sửa</button>
                      <button onClick={() => handleDelete(student.id)} style={{ padding: '8px 12px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>{selectedId ? 'Cập nhật sinh viên' : 'Thêm sinh viên'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: '14px' }}>
              {[
                { label: 'Mã sinh viên', key: 'student_code' },
                { label: 'Họ tên', key: 'full_name' },
                { label: 'Số điện thoại', key: 'phone' },
                { label: 'Email', key: 'email' },
                { label: 'Trường/Lớp', key: 'class_name' },
              ].map(({ label, key }) => (
                <label key={key} style={{ display: 'block' }}>
                  <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>{label}</span>
                  <input
                    value={form[key]}
                    onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                    style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
                    required={key !== 'class_name'}
                  />
                </label>
              ))}

              {!selectedId && (
                <label style={{ display: 'block' }}>
                  <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Mật khẩu (tạo tài khoản)</span>
                  <input
                    type="password"
                    value={form.password}
                    onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))}
                    style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
                    required
                  />
                </label>
              )}

              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Giới tính</span>
                <select value={form.gender} onChange={e => setForm(prev => ({ ...prev, gender: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                  <option>Nam</option>
                  <option>Nữ</option>
                </select>
              </label>

              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Phòng</span>
                <select value={form.room_id} onChange={e => setForm(prev => ({ ...prev, room_id: e.target.value, bed_number: '' }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                  <option value="">Chọn phòng</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>{room.room_number} ({room.type})</option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Số giường</span>
                <select value={form.bed_number} onChange={e => setForm(prev => ({ ...prev, bed_number: e.target.value }))} disabled={!form.room_id} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da', background: !form.room_id ? '#f8f9fa' : '#fff' }}>
                  <option value="">Chọn giường</option>
                  {[1,2,3,4,5,6,7,8].map(num => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </label>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="submit" style={{ flex: 1, padding: '14px', background: '#0b4a8b', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>
                  {selectedId ? 'Cập nhật' : 'Thêm mới'}
                </button>
                {selectedId && (
                  <button type="button" onClick={resetForm} style={{ flex: 1, padding: '14px', background: '#6c757d', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>
                    Hủy
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
