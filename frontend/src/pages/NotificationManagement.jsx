import React, { useEffect, useState } from 'react';
import { getNotificationsAPI, createNotificationAPI, updateNotificationAPI, deleteNotificationAPI } from '../services/api';

export default function NotificationManagement() {
  const [notices, setNotices] = useState([]);
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const loadNotices = async () => {
    try {
      setNotices(await getNotificationsAPI());
    } catch (err) {
      console.error(err);
      setMessage('Không thể tải thông báo.');
    }
  };

  useEffect(() => { loadNotices(); }, []);

  const resetForm = () => {
    setSelectedId(null);
    setTitle('');
    setBody('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedId) {
        await updateNotificationAPI(selectedId, { title, body });
        setMessage('Cập nhật thông báo thành công!');
      } else {
        await createNotificationAPI({ title, body });
        setMessage('Tạo thông báo thành công!');
      }
      resetForm();
      await loadNotices();
    } catch (err) {
      console.error(err);
      setMessage('Lưu thông báo thất bại.');
    }
  };

  const handleEdit = (notice) => {
    setSelectedId(notice.id);
    setTitle(notice.title);
    setBody(notice.body);
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa thông báo này?')) return;
    try {
      await deleteNotificationAPI(id);
      setMessage('Xóa thông báo thành công!');
      if (selectedId === id) resetForm();
      await loadNotices();
    } catch (err) {
      console.error(err);
      setMessage('Xóa thông báo thất bại.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý thông báo</h1>
      <p>Thêm, sửa và xóa thông báo dành cho sinh viên.</p>
      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '22px', marginTop: '18px' }}>
        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>Danh sách thông báo</h2>
          <div style={{ display: 'grid', gap: '12px' }}>
            {notices.map((notice) => (
              <div key={notice.id} style={{ padding: '16px', borderRadius: '14px', border: '1px solid #e9ecef', background: '#fafbff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 8px' }}>{notice.title}</h3>
                    <p style={{ margin: 0, color: '#495057' }}>{notice.body}</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button onClick={() => handleEdit(notice)} style={{ padding: '8px 12px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Sửa</button>
                    <button onClick={() => handleDelete(notice.id)} style={{ padding: '8px 12px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Xóa</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>{selectedId ? 'Cập nhật thông báo' : 'Thêm thông báo mới'}</h2>
          <form onSubmit={handleSubmit}>
            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Tiêu đề</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} />
            </label>
            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Nội dung</span>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} required style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da', resize: 'vertical' }} />
            </label>
            <button type="submit" style={{ width: '100%', padding: '14px', background: '#0b4a8b', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>{selectedId ? 'Cập nhật' : 'Thêm thông báo'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
