import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUpAPI } from '../services/api';

export default function GuestSignup() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', student_code: '', class_name: '', phone: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) {
      setError('Vui lòng điền tài khoản, email và mật khẩu.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    try {
      const payload = { username: form.username, email: form.email, password: form.password, student_code: form.student_code || null, class_name: form.class_name || null, phone: form.phone || null };
      const data = await signUpAPI(payload);
      setMessage(data.message || 'Đăng ký thành công! Vui lòng đăng nhập.');
      setError('');
      setForm({ username: '', email: '', password: '', confirmPassword: '', student_code: '', class_name: '', phone: '' });
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f6fb', fontFamily: 'Arial, sans-serif', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '520px', background: '#fff', borderRadius: '18px', boxShadow: '0 20px 50px rgba(0,0,0,0.08)', padding: '30px' }}>
        <h2 style={{ marginBottom: '16px' }}>Đăng ký tài khoản khách</h2>
        <p style={{ marginBottom: '24px', color: '#555' }}>Tạo tài khoản để đăng nhập và quản lý yêu cầu đăng ký phòng của bạn.</p>
        {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', color: '#1d6f3f', borderRadius: '12px' }}>{message}</div>}
        {error && <div style={{ marginBottom: '18px', padding: '14px', background: '#fff1f0', color: '#b02a37', borderRadius: '12px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Tên đăng nhập</span>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm(prev => ({ ...prev, username: e.target.value }))}
              required
              style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>MSSV (Mã số sinh viên)</span>
            <input
              type="text"
              value={form.student_code}
              onChange={(e) => setForm(prev => ({ ...prev, student_code: e.target.value }))}
              style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Lớp</span>
            <input
              type="text"
              value={form.class_name}
              onChange={(e) => setForm(prev => ({ ...prev, class_name: e.target.value }))}
              required
              style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
              style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Số điện thoại</span>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
              required
              style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: '16px' }}>
            <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Mật khẩu</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
              required
              style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
            />
          </label>
          <label style={{ display: 'block', marginBottom: '24px' }}>
            <span style={{ display: 'block', marginBottom: '8px', color: '#495057' }}>Xác nhận mật khẩu</span>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
              required
              style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
            />
          </label>
          <button type="submit" style={{ width: '100%', padding: '14px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700' }}>
            Đăng ký
          </button>
        </form>
        <p style={{ marginTop: '18px', color: '#6c757d', textAlign: 'center' }}>
          Đã có tài khoản? <Link to="/login" style={{ color: '#007bff', textDecoration: 'none' }}>Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
