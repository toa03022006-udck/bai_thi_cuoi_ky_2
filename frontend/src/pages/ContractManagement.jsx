import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getContractsAPI, createContractAPI, updateContractAPI, deleteContractAPI, getStudentsAPI, getRoomsAPI } from '../services/api';

const defaultForm = {
  student_id: '',
  room_id: '',
  start_date: '',
  end_date: '',
  status: 'Đang hoạt động',
};

export default function ContractManagement() {
  const location = useLocation();
  const [contracts, setContracts] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      setContracts(await getContractsAPI());
      setStudents(await getStudentsAPI());
      setRooms(await getRoomsAPI());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadData(); }, [location.pathname]);

  const resetForm = () => {
    setForm(defaultForm);
    setSelectedId(null);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        student_id: Number(form.student_id),
        room_id: Number(form.room_id),
        start_date: form.start_date,
        end_date: form.end_date,
        status: form.status,
      };
      if (selectedId) {
        await updateContractAPI(selectedId, payload);
        setMessage('Cập nhật hợp đồng thành công!');
      } else {
        await createContractAPI(payload);
        setMessage('Tạo hợp đồng thành công!');
      }
      resetForm();
      await loadData();
    } catch (err) {
      console.error(err);
      setMessage('Lỗi khi lưu hợp đồng.');
    }
  };

  const handleEdit = (contract) => {
    setSelectedId(contract.id);
    setForm({
      student_id: contract.student_id || '',
      room_id: contract.room_id || '',
      start_date: contract.start_date || '',
      end_date: contract.end_date || '',
      status: contract.status || 'Đang hoạt động',
    });
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa hợp đồng này?')) return;
    try {
      await deleteContractAPI(id);
      await loadData();
      setMessage('Xóa hợp đồng thành công!');
      if (selectedId === id) resetForm();
    } catch (err) {
      console.error(err);
      setMessage('Xóa hợp đồng thất bại.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý hợp đồng</h1>
      <p>Tạo hợp đồng, gia hạn và hủy hợp đồng.</p>
      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '22px', marginTop: '18px' }}>
        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0 }}>Danh sách hợp đồng</h2>
            <button 
              onClick={loadData}
              style={{ padding: '10px 16px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '600' }}
            >
              Làm mới
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
              <thead>
                <tr style={{ background: '#eef4ff', color: '#0b4a8b' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Sinh viên</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Phòng</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Bắt đầu</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Kết thúc</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Trạng thái</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map(contract => (
                  <tr key={contract.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                    <td style={{ padding: '12px' }}>
                      <div>{contract.student_name || 'Không có'}</div>
                      {contract.student_code && <div style={{ fontSize: '12px', color: '#6c757d' }}>({contract.student_code})</div>}
                    </td>
                    <td style={{ padding: '12px' }}>{contract.room_number || 'Không có'}</td>
                    <td style={{ padding: '12px' }}>{contract.start_date ? new Date(contract.start_date).toLocaleDateString('vi-VN') : '-'}</td>
                    <td style={{ padding: '12px' }}>{contract.end_date ? new Date(contract.end_date).toLocaleDateString('vi-VN') : '-'}</td>
                    <td style={{ padding: '12px' }}>{contract.status}</td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => handleEdit(contract)} style={{ padding: '8px 12px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Sửa</button>
                      <button onClick={() => handleDelete(contract.id)} style={{ padding: '8px 12px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>{selectedId ? 'Cập nhật hợp đồng' : 'Tạo hợp đồng mới'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: '14px' }}>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Sinh viên</span>
                <select value={form.student_id} onChange={e => setForm(prev => ({ ...prev, student_id: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required>
                  <option value="">Chọn sinh viên</option>
                  {students.map(student => (
                    <option key={student.id} value={student.id}>{student.full_name} ({student.student_code})</option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Phòng</span>
                <select value={form.room_id} onChange={e => setForm(prev => ({ ...prev, room_id: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required>
                  <option value="">Chọn phòng</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>{room.room_number}</option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Ngày bắt đầu</span>
                <input type="date" value={form.start_date} onChange={e => setForm(prev => ({ ...prev, start_date: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required />
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Ngày kết thúc</span>
                <input type="date" value={form.end_date} onChange={e => setForm(prev => ({ ...prev, end_date: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required />
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Trạng thái</span>
                <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                  <option>Đang hoạt động</option>
                  <option>Chờ gia hạn</option>
                  <option>Hủy</option>
                </select>
              </label>
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="submit" style={{ flex: 1, padding: '14px', background: '#0b4a8b', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>{selectedId ? 'Cập nhật' : 'Tạo hợp đồng'}</button>
                {selectedId && <button type="button" onClick={resetForm} style={{ flex: 1, padding: '14px', background: '#6c757d', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>Hủy</button>}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
