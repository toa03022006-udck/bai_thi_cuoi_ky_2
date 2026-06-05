import React, { useEffect, useMemo, useState } from 'react';
import { getRoomsAPI, createRoomAPI, updateRoomAPI, deleteRoomAPI } from '../services/api';

const defaultForm = {
  room_number: '',
  type: '',
  price: '',
  status: 'Còn trống',
};

export default function RoomManagement() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');

  const loadRooms = async () => {
    try {
      const data = await getRoomsAPI();
      setRooms(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const filtered = useMemo(() => rooms.filter((room) => room.room_number.toLowerCase().includes(query.toLowerCase())), [rooms, query]);

  const resetForm = () => {
    setForm(defaultForm);
    setSelectedId(null);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        room_number: form.room_number,
        type: form.type,
        price: Number(form.price),
        status: form.status,
      };

      if (selectedId) {
        await updateRoomAPI(selectedId, payload);
        setMessage('Cập nhật phòng thành công!');
      } else {
        await createRoomAPI(payload);
        setMessage('Thêm phòng thành công!');
      }

      resetForm();
      await loadRooms();
    } catch (err) {
      console.error(err);
      setMessage('Lỗi khi lưu phòng.');
    }
  };

  const handleEdit = (room) => {
    setSelectedId(room.id);
    setForm({
      room_number: room.room_number || '',
      type: room.type || '',
      price: room.price || '',
      status: room.status || 'Còn trống',
    });
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa phòng này?')) return;
    try {
      await deleteRoomAPI(id);
      await loadRooms();
      setMessage('Xóa phòng thành công!');
      if (selectedId === id) resetForm();
    } catch (err) {
      console.error(err);
      setMessage('Xóa phòng thất bại.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý phòng</h1>
      <p>Thêm, sửa, xóa và xem trạng thái phòng hiện tại.</p>

      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '22px', marginTop: '18px' }}>
        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0 }}>Danh sách phòng</h2>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Tìm mã phòng"
              style={{ minWidth: '220px', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}
            />
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '740px' }}>
              <thead>
                <tr style={{ background: '#eef4ff', color: '#0b4a8b' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Mã phòng</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Loại</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Số người hiện tại</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Giá</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Trạng thái</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(room => (
                  <tr key={room.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                    <td style={{ padding: '12px' }}>{room.room_number}</td>
                    <td style={{ padding: '12px' }}>{room.type}</td>
                    <td style={{ padding: '12px' }}>{room.current_people || 0}</td>
                    <td style={{ padding: '12px' }}>{Number(room.price).toLocaleString()}đ</td>
                    <td style={{ padding: '12px' }}>{room.status || 'Còn trống'}</td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => handleEdit(room)} style={{ padding: '8px 12px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Sửa</button>
                      <button onClick={() => handleDelete(room.id)} style={{ padding: '8px 12px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>{selectedId ? 'Cập nhật phòng' : 'Thêm phòng mới'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: '14px' }}>
              {[
                { label: 'Mã phòng', key: 'room_number' },
                { label: 'Loại phòng', key: 'type' },
                { label: 'Giá phòng', key: 'price', type: 'number' },
              ].map(({ label, key, type }) => (
                <label key={key} style={{ display: 'block' }}>
                  <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>{label}</span>
                  <input
                    type={type || 'text'}
                    value={form[key]}
                    onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                    style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
                    required
                  />
                </label>
              ))}
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Trạng thái</span>
                <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                  <option>Còn trống</option>
                  <option>Đầy</option>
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
