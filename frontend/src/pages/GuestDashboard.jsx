import React, { useEffect, useState } from 'react';
import { getMyStudentInfoAPI, getBillsByRoomAPI, getUtilitiesByRoomAPI, getStudentsAPI, getMyRegistrationsAPI, getMyContractsAPI, getRoomsAPI } from '../services/api';

export default function GuestDashboard() {
  const [studentInfo, setStudentInfo] = useState(null);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [myContracts, setMyContracts] = useState([]);
  const [bills, setBills] = useState([]);
  const [utilities, setUtilities] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  // Keep token state in sync with localStorage
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'token') setToken(localStorage.getItem('token'));
    };
    window.addEventListener('storage', onStorage);

    const interval = setInterval(() => {
      const t = localStorage.getItem('token');
      setToken(prev => {
        if (prev !== t) return t;
        return prev;
      });
    }, 1000);

    return () => {
      window.removeEventListener('storage', onStorage);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const student = await getMyStudentInfoAPI();
        setStudentInfo(student);

        const regs = await getMyRegistrationsAPI();
        setMyRegistrations(regs || []);

        const contracts = await getMyContractsAPI();
        setMyContracts(contracts || []);

        // Normalize helper
        const normalize = (value) => {
          if (value === undefined || value === null) return '';
          return String(value)
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .toLowerCase()
            .trim();
        };

        // Find approved registration and active contract
        const approvedReg = (regs || []).find((r) => {
          const status = String(r.status || '').trim().toLowerCase();
          return status === 'đã duyệt' || status === 'approved';
        });

        const activeCont = (contracts || []).find((c) => {
          const status = String(c.status || '').trim().toLowerCase();
          return status === 'đang hoạt động' || status === 'active' || status.startsWith('đang');
        });

        // Determine room ID from available sources
        const roomId = student?.room_id || approvedReg?.room_id || activeCont?.room_id;

        // Load bills and utilities for the room
        if (roomId) {
          try {
            const billsData = await getBillsByRoomAPI(roomId);
            setBills(billsData || []);
          } catch (e) {
            console.error('Error loading bills:', e);
            setBills([]);
          }
          
          try {
            const utilsData = await getUtilitiesByRoomAPI(roomId);
            setUtilities(utilsData || []);
          } catch (e) {
            console.error('Error loading utilities:', e);
            setUtilities([]);
          }
        } else {
          setBills([]);
          setUtilities([]);
        }

        const students = await getStudentsAPI();
        setAllStudents(students);

        const roomsData = await getRoomsAPI();
        setRooms(roomsData || []);

        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    loadData();

    // Polling every 5 seconds
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [token]);

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải...</div>;

  const approvedRegistration = myRegistrations && myRegistrations.find((r) => {
    const status = String(r.status || '').trim().toLowerCase();
    return status === 'đã duyệt' || status === 'approved';
  });

  const activeContract = myContracts && myContracts.find((c) => {
    const status = String(c.status || '').trim().toLowerCase();
    return status === 'đang hoạt động' || status === 'active' || status.startsWith('đang');
  });

  const effectiveRoomId = studentInfo?.room_id || approvedRegistration?.room_id || activeContract?.room_id;
  const effectiveBedNumber = studentInfo?.bed_number || approvedRegistration?.bed_number || activeContract?.student_bed_number || activeContract?.bed_number;

  const hasApprovedReg = Boolean(approvedRegistration || studentInfo?.room_id);

  const roommates = effectiveRoomId
    ? allStudents.filter(s => s.room_id === Number(effectiveRoomId) && s.id !== studentInfo?.id)
    : [];

  const latestBill = bills.length > 0 ? bills[0] : null;
  const totalUnpaidBills = bills
    .filter(b => b.status !== 'Đã thanh toán')
    .reduce((sum, b) => sum + (Number(b.electricity_cost || 0) + Number(b.water_cost || 0) + Number(b.room_cost || 0)), 0);

  const daysRemaining = studentInfo?.contract_end_date
    ? Math.ceil((new Date(studentInfo.contract_end_date) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  // Extract zone from room number
  const getRoomZone = (roomNumber) => {
    if (!roomNumber) return 'Khu A';
    const firstChar = String(roomNumber).charAt(0).toUpperCase();
    if (/[A-Z]/.test(firstChar)) {
      return `Khu ${firstChar}`;
    }
    return 'Khu A';
  };

  // Get effective room number from available sources
  const effectiveRoomNumber = studentInfo?.room_number || 
    (approvedRegistration?.room_id && rooms.find(r => r.id === approvedRegistration.room_id)?.room_number) ||
    (activeContract?.room_id && rooms.find(r => r.id === activeContract.room_id)?.room_number);
  const roomZone = getRoomZone(effectiveRoomNumber);

  return (
    <div style={{ padding: '0', background: '#f3f6fb', minHeight: '100vh' }}>
      {/* Greeting */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: '0 0 8px', fontSize: '28px', color: '#0b4a8b', fontWeight: 'bold' }}>
          Xin chào, {studentInfo?.full_name} 👋
        </h1>
        <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Chúc bạn một ngày học tập và sinh hoạt tốt lành!</p>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', textAlign: 'center' }}>
          <div style={{ fontSize: '20px', marginBottom: '6px' }}>🏢</div>
          <div style={{ color: effectiveRoomId ? '#0b4a8b' : '#999', fontWeight: 'bold', fontSize: '20px' }}>
            {effectiveRoomNumber || 'Chưa đăng ký'}
          </div>
          <div style={{ color: '#666', fontSize: '12px', marginTop: '4px' }}>Phòng tại</div>
          <div style={{ color: '#999', fontSize: '11px' }}>{roomZone}</div>
        </div>
        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', textAlign: 'center' }}>
          <div style={{ fontSize: '20px', marginBottom: '6px' }}>🛏</div>
          <div style={{ color: effectiveBedNumber ? '#0b4a8b' : '#999', fontWeight: 'bold', fontSize: '20px' }}>
            {effectiveBedNumber ? `Giường ${effectiveBedNumber}` : 'Chưa đăng ký'}
          </div>
          <div style={{ color: '#666', fontSize: '12px', marginTop: '4px' }}>Giường hiện tại</div>
        </div>
        {/* Removed roommate card as requested */}
        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', textAlign: 'center' }}>
          <div style={{ fontSize: '20px', marginBottom: '6px' }}>📋</div>
          <div style={{ color: hasApprovedReg ? '#28a745' : '#999', fontWeight: 'bold', fontSize: '16px' }}>
            {hasApprovedReg ? 'Đã duyệt' : 'Chưa đăng ký'}
          </div>
          <div style={{ color: '#999', fontSize: '11px', marginTop: '4px' }}>
            {studentInfo?.contract_end_date ? (daysRemaining !== null ? `Còn ${daysRemaining} ngày` : 'N/A') : 'Hợp đồng'}
          </div>
        </div>
        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', textAlign: 'center' }}>
          <div style={{ fontSize: '20px', marginBottom: '6px' }}>💰</div>
          <div style={{ color: effectiveRoomId ? '#dc3545' : '#999', fontWeight: 'bold', fontSize: '18px' }}>
            {effectiveRoomId ? Number(totalUnpaidBills || 0).toLocaleString() + 'đ' : 'Chưa đăng ký'}
          </div>
          <div style={{ color: '#666', fontSize: '12px', marginTop: '4px' }}>Hóa đơn chưa thanh toán</div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {/* Room Info */}
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ margin: '0 0 16px', fontSize: '16px', color: '#0b4a8b', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>🏢</span> Thông tin phòng
          </h2>
          {effectiveRoomId ? (
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: '#666', fontSize: '13px' }}>Mã phòng:</span>
                <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{effectiveRoomNumber || 'Chưa đăng ký'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: '#666', fontSize: '13px' }}>Loại phòng:</span>
                <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{studentInfo?.room_type || 'Phòng 4 người'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: '#666', fontSize: '13px' }}>Số người đang ở:</span>
                <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{roommates.length + 1}/4</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: '#666', fontSize: '13px' }}>Giá phòng:</span>
                <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{Number(studentInfo?.room_price || 0).toLocaleString()}đ/tháng</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666', fontSize: '13px' }}>Khu:</span>
                <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{roomZone}</strong>
              </div>
            </div>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
              <p style={{ margin: 0, fontSize: '14px' }}>📍 Chưa đăng ký phòng</p>
            </div>
          )}
        </div>

        {/* Roommates */}
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ margin: '0 0 16px', fontSize: '16px', color: '#0b4a8b', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>👥</span> Bạn cùng phòng
          </h2>
          {effectiveRoomId ? (
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#0b4a8b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 'bold' }}>
                  {String(studentInfo?.full_name || '?').charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', color: '#0b4a8b', fontSize: '13px' }}>{studentInfo?.full_name}</div>
                  <div style={{ fontSize: '11px', color: '#999' }}>(Bạn)</div>
                </div>
                <span style={{ fontSize: '12px', color: '#28a745', fontWeight: 'bold' }}>Giường {effectiveBedNumber || 'N/A'}</span>
              </div>
              {roommates.length === 0 ? (
                <p style={{ color: '#999', margin: 0, fontSize: '13px' }}>Chưa có bạn cùng phòng</p>
              ) : (
                roommates.map((mate, idx) => (
                  <div key={mate.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#7ab8d8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 'bold' }}>
                      {String(mate.full_name || '?').charAt(0)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold', color: '#333', fontSize: '13px' }}>{mate.full_name}</div>
                      <div style={{ fontSize: '11px', color: '#999' }}>Giường {mate.bed_number}</div>
                    </div>
                    <span style={{ fontSize: '12px', color: '#28a745', fontWeight: 'bold' }}>Giường {mate.bed_number}</span>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
              <p style={{ margin: 0, fontSize: '14px' }}>👥 Chưa có đăng ký</p>
            </div>
          )}
        </div>
      </div>

      {/* Bills */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '16px', color: '#0b4a8b', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>📋</span> Hóa đơn gần nhất
          </h2>
        </div>
        {effectiveRoomId ? (
          latestBill ? (
            <div>
              <div style={{ display: 'grid', gap: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>Tháng:</span>
                  <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{latestBill.month || new Date(latestBill.created_at).toLocaleDateString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>Tiền phòng:</span>
                  <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{Number(latestBill.room_cost || 0).toLocaleString()}đ</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>Tiền điện:</span>
                  <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{Number(latestBill.electricity_cost || 0).toLocaleString()}đ</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>Tiền nước:</span>
                  <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>{Number(latestBill.water_cost || 0).toLocaleString()}đ</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ color: '#666', fontSize: '13px' }}>Dịch vụ khác:</span>
                  <strong style={{ color: '#0b4a8b', fontSize: '13px' }}>0đ</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', background: '#f9f9f9', paddingLeft: '8px', paddingRight: '8px' }}>
                  <span style={{ color: '#333', fontSize: '14px', fontWeight: 'bold' }}>Tổng cộng:</span>
                  <strong style={{ color: '#dc3545', fontSize: '16px' }}>
                    {(Number(latestBill.room_cost || 0) + Number(latestBill.electricity_cost || 0) + Number(latestBill.water_cost || 0)).toLocaleString()}đ
                  </strong>
                </div>
              </div>
              <div style={{ marginTop: '12px', padding: '8px 12px', background: latestBill.status === 'Đã thanh toán' ? '#d4edda' : '#fff3cd', borderRadius: '6px', fontSize: '12px', color: latestBill.status === 'Đã thanh toán' ? '#155724' : '#856404', fontWeight: 'bold' }}>
                {latestBill.status === 'Đã thanh toán' ? '✓ Đã thanh toán' : '⏳ Chưa thanh toán'}
              </div>
            </div>
          ) : (
            <p style={{ color: '#999', margin: 0, fontSize: '13px' }}>Chưa có hóa đơn</p>
          )
        ) : (
          <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
            <p style={{ margin: 0, fontSize: '14px' }}>📋 Chưa đăng ký</p>
          </div>
        )}
      </div>

    </div>
  );
}

