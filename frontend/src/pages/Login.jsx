import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginAPI } from '../services/api';

export default function Login({ setToken, setUser, role }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const title = role === 'admin' ? 'ĐĂNG NHẬP QUẢN TRỊ' : 'ĐĂNG NHẬP SINH VIÊN';

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                password,
                role: role === 'admin' ? 'admin' : 'student'
            };
            if (role !== 'admin') {
                payload.username = username;
            }
            const data = await loginAPI(payload);
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                setToken(data.token);
                setUser(data.user);
                if (data.user?.role === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/');
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Đăng nhập thất bại');
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif', background: '#f3f6fb', padding: '20px' }}>
            <div style={{ width: '100%', maxWidth: '420px', background: '#fff', padding: '28px', borderRadius: '18px', boxShadow: '0 20px 50px rgba(0,0,0,0.08)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '18px' }}>{title}</h2>
                {role === 'admin' && (
                    <p style={{ textAlign: 'center', marginBottom: '18px', color: '#555' }}>
                        Nhập mật khẩu quản trị để đăng nhập. Chỉ admin mới sử dụng trang này.
                    </p>
                )}
                {error && <p style={{ color: '#d93025', textAlign: 'center' }}>{error}</p>}
                <form onSubmit={handleSubmit}>
                    {role !== 'admin' && (
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Tài khoản</label>
                            <input type="text" value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required />
                        </div>
                    )}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Mật khẩu</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required />
                    </div>
                    <button type="submit" style={{ width: '100%', padding: '14px', border: 'none', borderRadius: '10px', background: '#0b4a8b', color: '#fff', fontWeight: '700', cursor: 'pointer' }}>
                        Đăng nhập
                    </button>
                </form>
                {role !== 'admin' ? (
                    <p style={{ marginTop: '20px', textAlign: 'center', color: '#6c757d' }}>
                        Chưa có tài khoản? <Link to="/signup" style={{ color: '#007bff', textDecoration: 'none' }}>Đăng ký tài khoản khách</Link>
                    </p>
                ) : (
                    <p style={{ marginTop: '20px', textAlign: 'center', color: '#6c757d' }}>
                        Chỉ quản trị viên mới được phép đăng nhập tại đây.
                    </p>
                )}
                <div style={{ marginTop: '12px', textAlign: 'center' }}>
                    <Link to="/" style={{ display: 'inline-block', padding: '10px 18px', borderRadius: '10px', background: '#e9ecef', color: '#0b4a8b', textDecoration: 'none', fontWeight: 600 }}>
                        Quay lại trang chủ
                    </Link>
                </div>
            </div>
        </div>
    );
}
