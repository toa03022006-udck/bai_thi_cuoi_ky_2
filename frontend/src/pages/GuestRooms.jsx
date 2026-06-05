import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoomsAPI, getStudentsAPI, getMyRegistrationsAPI, getMyStudentInfoAPI, getMyContractsAPI } from '../services/api';

export default function GuestRooms() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [allStudents, setAllStudents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [myStudent, setMyStudent] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [myContracts, setMyContracts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getRoomsAPI(), getStudentsAPI()])
      .then(([roomsData, studentsData]) => {
        setRooms(roomsData || []);
        setAllStudents(studentsData || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Keep token state in sync with localStorage so we can re-fetch when user logs in/out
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
    if (!token) {
      setMyRegistrations([]);
      setMyStudent(null);
      setMyContracts([]);
      return;
    }

    (async () => {
      try {
        const regs = await getMyRegistrationsAPI().catch((e) => {
          console.error('Error fetching registrations:', e);
          return [];
        });
        const stu = await getMyStudentInfoAPI().catch((e) => {
          console.error('Error fetching student info:', e);
          return null;
        });
        const contracts = await getMyContractsAPI().catch((e) => {
          console.error('Error fetching contracts:', e);
          return [];
        });

        setMyRegistrations(Array.isArray(regs) ? regs : []);
        setMyStudent(stu);
        setMyContracts(Array.isArray(contracts) ? contracts : []);
      } catch (e) {
        console.error('Unexpected error loading guest room data:', e);
      }
    })();
  }, [token]);

  useEffect(() => {
    if (!rooms.length) {
      return;
    }

    const approvedRegistration = myRegistrations.find((r) => {
      const status = String(r.status || '').trim().toLowerCase();
      return status === 'đã duyệt' || status === 'approved';
    });

    const pendingRegistration = myRegistrations.some((r) => {
      const status = String(r.status || '').trim().toLowerCase();
      return status === 'chờ duyệt' || status === 'pending' || status === 'đang chờ';
    });

    const activeContract = myContracts.find((c) => {
      const status = String(c.status || '').trim().toLowerCase();
      return status === 'đang hoạt động' || status === 'active' || status.startsWith('đang');
    });

    const hasApprovedOrActiveRoom = Boolean(approvedRegistration?.room_id || myStudent?.room_id || activeContract?.room_id);
    const roomIdCandidate = hasApprovedOrActiveRoom ? (approvedRegistration?.room_id ?? myStudent?.room_id ?? activeContract?.room_id) : null;
    const currentRoomId = Number(roomIdCandidate);
    const roomNumberFallback = hasApprovedOrActiveRoom ? (approvedRegistration?.room_number || myStudent?.room_number || activeContract?.room_number) : null;

    let room = null;
    if (hasApprovedOrActiveRoom && currentRoomId) {
      room = rooms.find((roomItem) => Number(roomItem.id) === currentRoomId);
    }

    if (!room && roomNumberFallback && hasApprovedOrActiveRoom) {
      room = rooms.find((roomItem) => String(roomItem.room_number).trim() === String(roomNumberFallback).trim());
    }

    setSelectedRoom(room || null);
  }, [rooms, myRegistrations, myStudent, myContracts]);

  const handleRegisterRoom = (roomId) => {
    if (localStorage.getItem('token')) {
      navigate('/register?room_id=' + roomId);
    } else {
      navigate('/login/student');
    }
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải...</div>;
  }

  const approvedRegistration = myRegistrations && myRegistrations.find((r) => {
    const status = String(r.status || '').trim().toLowerCase();
    return status === 'đã duyệt' || status === 'approved';
  });

  const activeContract = myContracts && myContracts.find((c) => {
    const status = String(c.status || '').trim().toLowerCase();
    return status === 'đang hoạt động' || status === 'active' || status.startsWith('đang');
  });

  const currentUserBed = Number(myStudent?.bed_number ?? approvedRegistration?.bed_number ?? activeContract?.student_bed_number ?? activeContract?.bed_number);
  const currentUserRoom = Number(myStudent?.room_id ?? approvedRegistration?.room_id ?? activeContract?.room_id);
  const currentRoomId = currentUserRoom;
  const myStudentId = myStudent?.id;

  const effectiveRoomNumber = myStudent?.room_number || approvedRegistration?.room_number || activeContract?.room_number || '';
  const effectiveRoomType = myStudent?.room_type || approvedRegistration?.room_type || activeContract?.room_type || 'Phòng 4 người';
  const effectiveRoomPrice = myStudent?.room_price || approvedRegistration?.room_price || activeContract?.room_price || 0;

  const roommates = allStudents.filter(s => Number(s.room_id) === currentRoomId && s.id !== myStudent?.id);
  const currentPeople = currentRoomId ? roommates.length + 1 : 0;

  const roomNumberFallback = myStudent?.room_number || approvedRegistration?.room_number || activeContract?.room_number;
  const pendingRegistration = myRegistrations.some((r) => {
    const status = String(r.status || '').trim().toLowerCase();
    return status === 'chờ duyệt' || status === 'pending' || status === 'đang chờ';
  });

  const hasApprovedOrActiveRoom = Boolean(
    myStudent?.room_id ||
    myContracts.some((c) => {
      const status = String(c.status || '').trim().toLowerCase();
      return status === 'đang hoạt động' || status === 'active' || status.startsWith('đang');
    }) ||
    myRegistrations.some((r) => {
      const status = String(r.status || '').trim().toLowerCase();
      return status === 'đã duyệt' || status === 'approved';
    })
  );

  const roomToShow = hasApprovedOrActiveRoom
    ? selectedRoom || ((currentRoomId || roomNumberFallback) ? {
        id: currentRoomId || null,
        room_number: effectiveRoomNumber || roomNumberFallback || '',
        type: effectiveRoomType,
        price: Number(effectiveRoomPrice || 0),
        current_people: currentPeople,
        capacity: selectedRoom?.capacity || 4,
      } : null)
    : null;

  if (!roomToShow) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>{pendingRegistration ? 'Đang chờ duyệt' : 'Chưa có phòng được duyệt'}</h2>
        <p style={{ color: '#666', maxWidth: '560px', margin: '16px auto' }}>
          {pendingRegistration
            ? 'Bạn đã gửi đơn đăng ký. Vui lòng chờ admin duyệt để cập nhật thông tin phòng và hợp đồng.'
            : 'Hiện tại bạn chưa có phòng đăng ký được admin duyệt. Vui lòng đăng ký phòng mới hoặc chờ admin xử lý.'}
        </p>
      </div>
    );
  }

  const currentPeopleCount = roomToShow.current_people ?? currentPeople;
  const capacity = roomToShow.capacity || 4;
  const isOccupied = currentPeopleCount > 0;
  const roomStatus = isOccupied ? 'Đang ở' : 'Còn trống';

  const bedStatuses = [1,2,3,4].map((n) => {
    const bedOccupant = roommates.find(s => Number(s.bed_number) === n);
    const contractOccupant = myContracts && myContracts.find(c => Number(c.room_id) === currentRoomId && (Number(c.student_bed_number) === n || Number(c.bed_number) === n));

    const isMyBedFromProfile = myStudent && Number(myStudent.room_id) === currentRoomId && Number(myStudent.bed_number) === n;
    const isMyBedFromApprovedReg = approvedRegistration && Number(approvedRegistration.room_id) === currentRoomId && Number(approvedRegistration.bed_number) === n;
    const isMyBedFromContract = activeContract && Number(activeContract.room_id) === currentRoomId && (Number(activeContract.student_bed_number) === n || Number(activeContract.bed_number) === n);
    const isMyBedFromProfileMatch = myStudentId && bedOccupant && Number(bedOccupant.id) === Number(myStudentId);
    const isMyBedFromCurrentUser = Number(currentUserRoom) === currentRoomId && Number(currentUserBed) === n;

    const isMyBed = isMyBedFromProfile || isMyBedFromApprovedReg || isMyBedFromContract || isMyBedFromProfileMatch || isMyBedFromCurrentUser;
    const occupied = Boolean(bedOccupant || contractOccupant || isMyBed);

    const myBedName = myStudent?.full_name || approvedRegistration?.full_name || activeContract?.student_name;
    const occupantName = bedOccupant?.full_name || contractOccupant?.student_name || (isMyBed ? myBedName : null);

    return {
      number: n,
      status: isMyBed ? 'Giường của tôi' : (occupied ? 'Đang ở' : 'Trống'),
      isMyBed,
      occupantName,
    };
  });

  // Extract zone from room number
  const getRoomZone = (roomNumber) => {
    if (!roomNumber) return 'Khu A';
    const firstChar = String(roomNumber).charAt(0).toUpperCase();
    if (/[A-Z]/.test(firstChar)) {
      return `Khu ${firstChar}`;
    }
    return 'Khu A';
  };

  const roomZone = getRoomZone(roomToShow?.room_number);

  const amenities = [
    { icon: '📺', label: 'Điều hòa' },
    { icon: '🛜', label: 'Wi-Fi' },
    { icon: '📚', label: 'Bàn học' },
    { icon: '🌳', label: 'Nhà vệ sinh riêng' },
    { icon: '⚡', label: 'Bình nóng lạnh' },
    { icon: '🔒', label: 'Tủ đựng đồ' },
  ];

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ marginBottom: '20px', fontSize: '14px', color: '#666' }}>
        <span>Trang chủ /</span>
        <span style={{ marginLeft: '6px', fontWeight: 'bold', color: '#0b4a8b' }}>Phòng</span>
      </div>

      {/* Title */}
      <h1 style={{ margin: '0 0 24px', fontSize: '24px', color: '#0b4a8b', fontWeight: 'bold' }}>
        Thông tin phòng
      </h1>
      {/* My registration status */}
      {localStorage.getItem('token') && (
        <div style={{ marginBottom: '12px' }}>
          <span style={{ color: '#666', fontSize: '13px', marginRight: '8px' }}>Tình trạng đăng ký của bạn:</span>
          {(() => {
            // Consider the user 'registered/occupied' only when they have an approved registration
            // or an active contract. Otherwise show 'Chưa đăng ký'.
            const hasApprovedRegistration = myRegistrations && myRegistrations.some(r => {
              const status = String(r.status || '').trim().toLowerCase();
              return status === 'đã duyệt' || status === 'approved';
            });
            const hasActiveContract = myContracts && myContracts.some(c => {
              const status = String(c.status || '').trim().toLowerCase();
              return status.includes('đang') || status === 'active';
            });

            if (hasApprovedRegistration || hasActiveContract) {
              return <strong style={{ color: '#28a745' }}>Đã đăng ký / Đang ở</strong>;
            }

            // Pending or no registration -> show 'Chưa đăng ký'
            return <strong style={{ color: '#6c757d' }}>Chưa đăng ký</strong>;
          })()}
        </div>
      )}

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
        {/* Room Info */}
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
            <div style={{ fontSize: '48px' }}>🏢</div>
            <div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#0b4a8b' }}>{roomToShow.room_number}</div>
              <div style={{ color: '#666', fontSize: '14px' }}>{roomToShow.type || 'Phòng 4 người'}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ color: '#666', fontSize: '13px' }}>Mã phòng:</span>
              <strong style={{ color: '#0b4a8b' }}>{roomToShow.room_number}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ color: '#666', fontSize: '13px' }}>Khu:</span>
              <strong style={{ color: '#0b4a8b' }}>{roomZone}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ color: '#666', fontSize: '13px' }}>Loại phòng:</span>
              <strong style={{ color: '#0b4a8b' }}>{roomToShow.type || 'Phòng 4 người'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ color: '#666', fontSize: '13px' }}>Số người đã ở:</span>
              <strong style={{ color: '#0b4a8b' }}>{currentPeople} người</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ color: '#666', fontSize: '13px' }}>Số người hiện tại:</span>
              <strong style={{ color: '#0b4a8b' }}>{currentPeople}/{capacity} người</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ color: '#666', fontSize: '13px' }}>Giá phòng:</span>
              <strong style={{ color: '#28a745', fontSize: '16px' }}>{Number(roomToShow.price || 0).toLocaleString()}đ / tháng</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#666', fontSize: '13px' }}>Tình trạng:</span>
              <span style={{ background: isOccupied ? '#d4edda' : '#e2e3e5', color: isOccupied ? '#155724' : '#6c757d', padding: '4px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', border: '1px solid ' + (isOccupied ? '#28a745' : '#ced4da') }}>
                {roomStatus}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '32px' }}>
        <h2 style={{ margin: '0 0 20px', fontSize: '16px', color: '#0b4a8b', fontWeight: 'bold' }}>
          Số giường
        </h2>

        {/* Status Legend */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', fontSize: '13px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#28a745', borderRadius: '2px' }}></div>
            <span>Đang ở</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#6c757d', borderRadius: '2px' }}></div>
            <span>Trống</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#ffc107', borderRadius: '2px' }}></div>
            <span>Bảo trì</span>
          </div>
        </div>

        {/* Bed Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          {bedStatuses.map((bed, idx) => {
            const bgColor = bed.isMyBed ? '#cfeace' : (bed.status === 'Đang ở' ? '#d4edda' : bed.status === 'Bảo trì' ? '#fff3cd' : '#e2e3e5');
            const textColor = bed.isMyBed ? '#155724' : (bed.status === 'Đang ở' ? '#155724' : bed.status === 'Bảo trì' ? '#856404' : '#383d41');
            const borderColor = bed.isMyBed ? '#28a745' : (bed.status === 'Đang ở' ? '#28a745' : bed.status === 'Bảo trì' ? '#ffc107' : '#6c757d');
            const statusLabel = bed.occupantName ? bed.occupantName : (bed.status === 'Trống' ? 'Trống' : bed.status);
            return (
              <div key={idx} style={{ background: bgColor, padding: '16px', borderRadius: '8px', textAlign: 'center', border: '2px solid ' + borderColor }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>🛏</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: textColor, marginBottom: '6px' }}>Giường {bed.number}</div>
                <div style={{ fontSize: '13px', color: textColor, fontWeight: '600' }}>{statusLabel}</div>
              </div>
            );
          })}
        </div>

        {/* Bed Status Table removed */}
      </div>

      {/* Roommates Table */}
      {roommates.length > 0 && (
        <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ margin: '0 0 20px', fontSize: '16px', color: '#0b4a8b', fontWeight: 'bold' }}>
            Danh sách ban cùng phòng
          </h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: 'bold' }}>STT</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: 'bold' }}>Họ và tên</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: 'bold' }}>Giường</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: 'bold' }}>SĐT</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: 'bold' }}>Ngày vào ở</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: 'bold' }}>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {roommates.map((mate, idx) => (
                  <tr key={mate.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px', color: '#333' }}>{idx + 1}</td>
                    <td style={{ padding: '12px', color: '#333', fontWeight: '500' }}>
                      {mate.full_name} {myStudent && mate.id === myStudent.id && <span style={{ fontSize: '12px', color: '#28a745', marginLeft: '8px', fontWeight: '700' }}>(Bạn)</span>}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ background: '#e8f4f8', color: '#0b4a8b', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
                        Giường {mate.bed_number}
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#666' }}>{mate.phone || '—'}</td>
                    <td style={{ padding: '12px', color: '#666' }}>01/03/2024</td>
                    <td style={{ padding: '12px', color: '#666' }}>—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
