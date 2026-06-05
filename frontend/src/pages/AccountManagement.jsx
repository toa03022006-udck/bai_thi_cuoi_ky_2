import React, { useEffect, useState } from 'react';
import { getAccountsAPI, createAccountAPI, updateAccountAPI, deleteAccountAPI } from '../services/api';

export default function AccountManagement() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'Super Admin', status: 'Hoạt động' });
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');

  const loadAccounts = async () => {
    try {
      setAccounts(await getAccountsAPI());
    } catch (err) {
      console.error(err);
      setMessage('Không thể tải danh sách tài khoản.');
    }
  };

  useEffect(() => { loadAccounts(); }, []);

  const resetForm = () => {
    setSelectedId(null);
    setForm({ username: '', email: '', password: '', role: 'Super Admin', status: 'Hoạt động' });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedId) {
        await updateAccountAPI(selectedId, form);
        setMessage('Cập nhật tài khoản thành công!');
      } else {
        await createAccountAPI(form);
        setMessage('Tạo tài khoản thành công!');
      }
      resetForm();
      await loadAccounts();
    } catch (err) {
      console.error(err);
      setMessage('Lưu tài khoản thất bại.');
    }
  };

  const handleEdit = (account) => {
    setSelectedId(account.id);
    setForm({ username: account.username, email: account.email || '', password: '', role: account.role, status: account.status || 'Hoạt động' });
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa tài khoản này?')) return;
    try {
      await deleteAccountAPI(id);
      setMessage('Xóa tài khoản thành công!');
      if (selectedId === id) resetForm();
      await loadAccounts();
    } catch (err) {
      console.error(err);
      setMessage('Xóa tài khoản thất bại.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý tài khoản</h1>
      <p>Quản lý quyền truy cập và tạo tài khoản cho nhân viên.</p>
      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '22px', marginTop: '18px' }}>
        <div style={{ background: '#fff', padding: '24px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>Danh sách tài khoản</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#eef4ff', color: '#0b4a8b' }}>
                  <th style={{ padding: '14px', textAlign: 'left' }}>Tên đăng nhập</th>
                  <th style={{ padding: '14px', textAlign: 'left' }}>Email</th>
                  <th style={{ padding: '14px', textAlign: 'left' }}>Vai trò</th>
                  <th style={{ padding: '14px', textAlign: 'left' }}>Trạng thái</th>
                  <th style={{ padding: '14px', textAlign: 'left' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map(account => (
                  <tr key={account.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                    <td style={{ padding: '12px' }}>{account.username}</td>
                    <td style={{ padding: '12px' }}>{account.email || '-'}</td>
                    <td style={{ padding: '12px' }}>{account.role}</td>
                    <td style={{ padding: '12px' }}>{account.status}</td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => handleEdit(account)} style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#0b4a8b', color: '#fff', cursor: 'pointer' }}>Sửa</button>
                      <button onClick={() => handleDelete(account.id)} style={{ padding: '10px 14px', borderRadius: '10px', border: 'none', background: '#dc3545', color: '#fff', cursor: 'pointer' }}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ background: '#fff', padding: '24px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>{selectedId ? 'Cập nhật tài khoản' : 'Tạo tài khoản mới'}</h2>
          <form onSubmit={handleSubmit}>
            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Tên đăng nhập</span>
              <input value={form.username} onChange={e => setForm(prev => ({ ...prev, username: e.target.value }))} required style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} />
            </label>
            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Email</span>
              <input type="email" value={form.email} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} />
            </label>
            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Mật khẩu {selectedId ? '(để trống nếu không đổi)' : ''}</span>
              <input type="password" value={form.password} onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} />
            </label>
            <label style={{ display: 'block', marginBottom: '14px' }}>
              <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Vai trò</span>
              <select value={form.role} onChange={e => setForm(prev => ({ ...prev, role: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                <option>Super Admin</option>
                <option>Nhân viên quản lý</option>
                <option>Kế toán</option>
              </select>
            </label>
            <label style={{ display: 'block', marginBottom: '18px' }}>
              <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Trạng thái</span>
              <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                <option>Hoạt động</option>
                <option>Khóa</option>
              </select>
            </label>
            <button type="submit" style={{ width: '100%', padding: '14px', background: '#0b4a8b', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>{selectedId ? 'Cập nhật' : 'Tạo tài khoản'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
