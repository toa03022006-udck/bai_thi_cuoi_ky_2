import React, { useEffect, useState } from 'react';
import { getRepairsAPI, updateRepairAPI, deleteRepairAPI, createRepairAPI, getRoomsAPI } from '../services/api';

const defaultForm = { room_id: '', description: '', status: 'Chờ xử lý' };

export default function ComplaintManagement() {
  const [complaints, setComplaints] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      setComplaints(await getRepairsAPI());
      setRooms(await getRoomsAPI());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => { setForm(defaultForm); setSelectedId(null); setMessage(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        room_id: Number(form.room_id),
        description: form.description,
        status: form.status,
      };
      if (selectedId) {
        await updateRepairAPI(selectedId, { status: form.status });
        setMessage('Cập nhật phản ánh thành công!');
      } else {
        await createRepairAPI(payload);
        setMessage('Thêm phản ánh thành công!');
      }
      resetForm();
      await loadData();
    } catch (err) {
      console.error(err);
      setMessage('Lỗi khi lưu phản ánh.');
    }
  };

  const handleEdit = (item) => {
    setSelectedId(item.id);
    setForm({ room_id: item.room_id || '', description: item.description || '', status: item.status || 'Chờ xử lý' });
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa phản ánh này?')) return;
    try {
      await deleteRepairAPI(id);
      await loadData();
      setMessage('Xóa phản ánh thành công!');
      if (selectedId === id) resetForm();
    } catch (err) {
      console.error(err);
      setMessage('Xóa phản ánh thất bại.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý phản ánh</h1>
      <p>Xem phản ánh, cập nhật trạng thái và xóa nếu cần.</p>
      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '22px', marginTop: '18px' }}>
        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>Danh sách phản ánh</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
              <thead>
                <tr style={{ background: '#eef4ff', color: '#0b4a8b' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Phòng</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Nội dung</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Trạng thái</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                    <td style={{ padding: '12px' }}>{item.room_number || 'Không xác định'}</td>
                    <td style={{ padding: '12px' }}>{item.description}</td>
                    <td style={{ padding: '12px' }}>{item.status}</td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => handleEdit(item)} style={{ padding: '8px 12px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Sửa</button>
                      <button onClick={() => handleDelete(item.id)} style={{ padding: '8px 12px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>{selectedId ? 'Cập nhật phản ánh' : 'Thêm phản ánh mới'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: '14px' }}>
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
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Nội dung</span>
                <textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} rows={5} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da', resize: 'vertical' }} required />
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Trạng thái</span>
                <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                  <option>Chờ xử lý</option>
                  <option>Đã xử lý</option>
                </select>
              </label>
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="submit" style={{ flex: 1, padding: '14px', background: '#0b4a8b', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>{selectedId ? 'Cập nhật' : 'Thêm phản ánh'}</button>
                {selectedId && <button type="button" onClick={resetForm} style={{ flex: 1, padding: '14px', background: '#6c757d', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>Hủy</button>}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
