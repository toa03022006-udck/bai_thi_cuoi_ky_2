import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getMyStudentInfoAPI,
  getMyContractsAPI,
  getBillsByRoomAPI,
  getNotificationsAPI,
} from '../services/api';

export default function GuestProfile() {
  const [student, setStudent] = useState(null);
  const [formData, setFormData] = useState({ full_name: '', gender: '', email: '', phone: '', class_name: '' });
  const [loading, setLoading] = useState(false);
  const [contracts, setContracts] = useState([]);
  const [bills, setBills] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const loadProfile = async () => {
    setLoading(true);
    try {
      const profileData = await getMyStudentInfoAPI();
      if (profileData && profileData.id) {
        setStudent(profileData);
        setFormData({
          full_name: profileData.full_name || '',
          gender: profileData.gender || '',
          email: profileData.email || '',
          phone: profileData.phone || '',
          class_name: profileData.class_name || '',
        });

        const [contractsData, notificationsData] = await Promise.all([
          getMyContractsAPI().catch(() => []),
          getNotificationsAPI().catch(() => []),
        ]);

        setContracts(Array.isArray(contractsData) ? contractsData : []);
        setNotifications(Array.isArray(notificationsData) ? notificationsData : []);

        if (profileData.room_id) {
          const billData = await getBillsByRoomAPI(profileData.room_id).catch(() => []);
          setBills(Array.isArray(billData) ? billData : []);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const activeContractCount = useMemo(() => {
    if (!contracts) return 0;
    return Array.isArray(contracts) ? contracts.length : 0;
  }, [contracts]);

  const unreadNotifications = useMemo(() => {
    return notifications.filter((item, index) => {
      if (item.is_read !== undefined) return item.is_read === false;
      return index < 3;
    }).length;
  }, [notifications]);

  if (loading && !student) {
    return <div className="profile-page"><div className="profile-shell"><div className="loading-placeholder">Đang tải hồ sơ...</div></div></div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-shell">
          <div className="profile-header">
          <div>
            <h1>Cá nhân</h1>
            <p className="profile-subtitle">Quản lý thông tin cá nhân và tài khoản của bạn</p>
          </div>
          
        </div>

        <div className="profile-grid">
          <section className="profile-card user-card">
            <div className="user-avatar">{student?.full_name?.[0] || 'S'}</div>
            <div className="user-info">
              <div className="user-name">{student?.full_name || 'Sinh viên KTX'}</div>
              <div className="user-role">Sinh viên</div>
              <div className="user-meta">
                <div>Tên đăng nhập: {currentUser.username || '---'}</div>
                <div>Email: {student?.email || currentUser.email || '---'}</div>
                <div>MSSV: {student?.student_code || currentUser.student_code || currentUser.username || '---'}</div>
                <div>Lớp: {student?.class_name || '---'}</div>
                <div>Điện thoại: {student?.phone || '---'}</div>
              </div>
            </div>
          </section>

        </div>

        
      </div>
    </div>
  );
}
