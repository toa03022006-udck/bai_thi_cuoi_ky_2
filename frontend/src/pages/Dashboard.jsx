import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getStudentsAPI, getRoomsAPI, getRegistrationsAPI } from '../services/api';

export default function Dashboard() {
    const location = useLocation();
    const [students, setStudents] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        getStudentsAPI().then(data => setStudents(data)).catch(() => {});
        getRoomsAPI().then(data => setRooms(data)).catch(() => {});
        getRegistrationsAPI().then(data => setRegistrations(data)).catch(() => {});
    }, [location.pathname]);

    const filteredStudents = useMemo(() => {
        return students.filter((student) =>
            student.full_name?.toLowerCase().includes(search.toLowerCase()) ||
            student.student_code?.toLowerCase().includes(search.toLowerCase())
        );
    }, [students, search]);

    const totalBeds = rooms.reduce((sum, room) => sum + (Number(room.capacity) || 4), 0);
    const occupiedBeds = rooms.reduce((sum, room) => sum + Number(room.current_people || 0), 0);
    const availableBeds = rooms.reduce((sum, room) => {
        const capacity = Number(room.capacity) || 4;
        return sum + Math.max(0, capacity - Number(room.current_people || 0));
    }, 0);
    const pendingRegistrations = registrations.filter(req => req.status === 'Chờ duyệt').length;

    const summaryItems = [
        { title: 'Tổng sinh viên', value: students.length },
        { title: 'Tổng phòng', value: rooms.length },
        { title: 'Giường còn trống', value: availableBeds },
        { title: 'Đơn đăng ký mới', value: pendingRegistrations },
    ];

    return (
        <div style={{ fontFamily: 'Arial, sans-serif' }}>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ margin: 0 }}>Bảng điều khiển Admin</h1>
                <p style={{ margin: '8px 0 0', color: '#576574' }}>Tổng quan các chức năng quản lý nội trú và cư trú.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '18px', marginBottom: '28px' }}>
                {summaryItems.map(item => (
                    <div key={item.title} style={{ padding: '22px', background: '#fff', borderRadius: '18px', border: '1px solid #eaeff5' }}>
                        <p style={{ margin: 0, color: '#6c757d' }}>{item.title}</p>
                        <p style={{ margin: '12px 0 0', fontSize: '32px', fontWeight: '700', color: '#0b4a8b' }}>{item.value}</p>
                    </div>
                ))}
            </div>

            <section style={{ display: 'grid', gap: '24px' }}>
                <div style={{ background: '#fff', padding: '24px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <h2 style={{ margin: 0 }}>Quản lý sinh viên</h2>
                        <input
                            type="text"
                            placeholder="Tìm kiếm MSSV hoặc tên"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ minWidth: '260px', padding: '12px 14px', borderRadius: '12px', border: '1px solid #cbd5e1' }}
                        />
                    </div>
                    <div style={{ overflowX: 'auto', marginTop: '18px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
                            <thead>
                                <tr style={{ background: '#e9eef8', color: '#0b4a8b' }}>
                                    <th style={{ padding: '14px 12px', textAlign: 'left' }}>MSSV</th>
                                    <th style={{ padding: '14px 12px', textAlign: 'left' }}>Họ tên</th>
                                    <th style={{ padding: '14px 12px', textAlign: 'left' }}>Giới tính</th>
                                    <th style={{ padding: '14px 12px', textAlign: 'left' }}>SĐT</th>
                                    <th style={{ padding: '14px 12px', textAlign: 'left' }}>Phòng</th>
                                    <th style={{ padding: '14px 12px', textAlign: 'left' }}>Giường</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map(student => (
                                    <tr key={student.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                                        <td style={{ padding: '12px' }}>{student.student_code}</td>
                                        <td style={{ padding: '12px' }}>{student.full_name}</td>
                                        <td style={{ padding: '12px' }}>{student.gender || '-'}</td>
                                        <td style={{ padding: '12px' }}>{student.phone || '-'}</td>
                                        <td style={{ padding: '12px' }}>{student.room_number || 'Chưa xếp'}</td>
                                        <td style={{ padding: '12px' }}>{student.bed_number || 'Chưa xếp'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                    {rooms.slice(0, 3).map(room => (
                        <div key={room.id} style={{ background: '#fff', padding: '20px', borderRadius: '18px', border: '1px solid #e6ecf8' }}>
                            <h3 style={{ margin: '0 0 10px' }}>Phòng {room.room_number}</h3>
                            <p style={{ margin: '0 0 6px', color: '#58667d' }}>Loại: {room.type || 'Chưa xác định'}</p>
                            <p style={{ margin: '0 0 6px', color: '#58667d' }}>Sức chứa: {room.capacity || 4}</p>
                            <p style={{ margin: 0, color: '#58667d' }}>Đang ở: {room.current_people || 0}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
