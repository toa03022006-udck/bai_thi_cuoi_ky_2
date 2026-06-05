import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getRoomsAPI, getRoomByIdAPI, createRegistrationAPI, getMyRegistrationsAPI, getMyStudentInfoAPI, getStudentsAPI } from '../services/api';

const formatDate = (date) => {
  const d = new Date(date);
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  if (d.getDate() !== new Date(date).getDate()) {
    d.setDate(0);
  }
  return d;
};

const getRoomZone = (roomNumber) => {
  if (!roomNumber) return 'Khu A';
  const firstChar = String(roomNumber).charAt(0).toUpperCase();
  if (/[A-Z]/.test(firstChar)) {
    return `Khu ${firstChar}`;
  }
  return 'Khu A';
};

export default function GuestRegistration() {
  const [rooms, setRooms] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [studentInfo, setStudentInfo] = useState(null);
  const [form, setForm] = useState({
    full_name: '',
    student_code: '',
    phone: '',
    email: '',
    room_id: '',
    bed_number: '',
    start_date: formatDate(new Date()),
    end_date: formatDate(addMonths(new Date(), 1)),
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [canRegister, setCanRegister] = useState(true);
  const [filters, setFilters] = useState({ area: 'Tất cả', type: 'Tất cả', q: '' });
  const [minEndDate, setMinEndDate] = useState(formatDate(addMonths(new Date(), 1)));
  const [showModal, setShowModal] = useState(false);
  const [modalRoom, setModalRoom] = useState(null);
  const [roomStudents, setRoomStudents] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');

  const loadRoomDetail = async (roomId) => {
    try {
      const data = await getRoomByIdAPI(roomId);
      setSelectedRoom(data);
    } catch (err) {
      console.error(err);
      setError('Không thể tải thông tin phòng đã chọn.');
    }
  };

  const getBedNumbers = (room) => {
    const bedNumbers = room?.beds?.map((b) => Number(b.number)).filter(Boolean) || [];
    if (bedNumbers.length > 0) {
      return Array.from(new Set(bedNumbers)).sort((a, b) => a - b).slice(0, 4);
    }
    const capacity = Math.min(Number(room?.capacity) || 4, 4);
    return Array.from({ length: Math.max(1, capacity) }, (_, i) => i + 1);
  };

  const getFirstAvailableBed = (room, students = []) => {
    const occupiedBeds = new Set([
      ...students.map((s) => Number(s.bed_number)),
      ...(room?.beds?.filter((b) => b.status === 'Đang ở').map((b) => Number(b.number)) || []),
    ]);
    const bedNumbers = getBedNumbers(room);
    return bedNumbers.find((number) => !occupiedBeds.has(number));
  };

  const getAvailableBeds = (room, students = []) => {
    const occupiedBeds = new Set([
      ...students.map((s) => Number(s.bed_number)),
      ...(room?.beds?.filter((b) => b.status === 'Đang ở').map((b) => Number(b.number)) || []),
    ]);
    const bedNumbers = getBedNumbers(room);
    return bedNumbers.filter((number) => !occupiedBeds.has(number));
  };

  const openRoomDetail = async (room) => {
    try {
      const roomDetail = await getRoomByIdAPI(room.id);
      const allStudents = await getStudentsAPI();
      const studentsInRoom = allStudents.filter((s) => Number(s.room_id) === Number(room.id));
      const availableBed = getFirstAvailableBed(roomDetail, studentsInRoom);
      setModalRoom(roomDetail);
      setRoomStudents(studentsInRoom);
      setShowModal(true);
      setForm((prev) => ({
        ...prev,
        room_id: room.id,
        bed_number: availableBed || prev.bed_number,
      }));
    } catch (err) {
      console.error(err);
      setError('Không thể tải thông tin phòng.');
    }
  };

  const closeRoomDetail = () => {
    setShowModal(false);
    setModalRoom(null);
    setRoomStudents([]);
  };

  const registerFromModal = () => {
    if (!modalRoom) return;
    const availableBed = getFirstAvailableBed(modalRoom, roomStudents);
    setForm((prev) => ({
      ...prev,
      room_id: modalRoom.id,
      bed_number: availableBed || prev.bed_number,
    }));
    loadRoomDetail(modalRoom.id);
    closeRoomDetail();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const roomId = query.get('room_id');
    if (roomId) {
      setForm((prev) => ({ ...prev, room_id: roomId }));
      loadRoomDetail(roomId);
    }

    const loadRooms = async () => {
      try {
        const data = await getRoomsAPI();
        setRooms(data || []);
        setFiltered(data || []);
      } catch (err) {
        console.error(err);
        setError('Không thể tải danh sách phòng.');
      }
    };

    const loadStudent = async () => {
      try {
        const student = await getMyStudentInfoAPI();
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (student && Object.keys(student).length > 0) {
          setStudentInfo(student);
          setForm((prev) => ({
            ...prev,
            full_name: student.full_name || prev.full_name || storedUser.username || '',
            student_code: student.student_code || prev.student_code,
            phone: student.phone || prev.phone,
            email: student.email || prev.email || storedUser.email || '',
          }));
          if (student.room_id) {
            setCanRegister(false);
            setError('Bạn đã có phòng, không thể đăng ký nữa!');
            return;
          }
        } else if (storedUser && (storedUser.username || storedUser.email || storedUser.student_code || storedUser.phone)) {
          setForm((prev) => ({
            ...prev,
            full_name: prev.full_name || storedUser.full_name || storedUser.username || '',
            student_code: prev.student_code || storedUser.student_code || '',
            phone: prev.phone || storedUser.phone || '',
            email: prev.email || storedUser.email || '',
          }));
        }
      } catch (err) {
        console.error(err);
      }
    };

    const loadRegistrations = async () => {
      try {
        const regs = await getMyRegistrationsAPI();
        if (regs && regs.length > 0) {
          setCanRegister(false);
          const approved = regs.some((reg) => {
            const status = String(reg.status || '').toLowerCase();
            return status.includes('duyệt') || status.includes('approved');
          });
          setError(approved ? 'Bạn đã có phòng, không thể đăng ký nữa!' : 'Bạn đã gửi đơn đăng ký. Vui lòng chờ admin xử lý.');
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadRooms();

    if (!token) {
      setCanRegister(false);
      setError('Vui lòng đăng nhập để gửi yêu cầu đăng ký phòng.');
    } else {
      loadStudent();
      loadRegistrations();
    }
  }, [location.search, token]);

  useEffect(() => {
    let res = [...rooms];
    if (filters.q) {
      res = res.filter((r) => r.room_number?.toString().toLowerCase().includes(filters.q.toLowerCase()) || (r.description || '').toLowerCase().includes(filters.q.toLowerCase()));
    }
    if (filters.area && filters.area !== 'Tất cả') res = res.filter((r) => r.area === filters.area);
    if (filters.type && filters.type !== 'Tất cả') res = res.filter((r) => r.type === filters.type);
    setFiltered(res);
  }, [filters, rooms]);

  useEffect(() => {
    const newMinEnd = formatDate(addMonths(new Date(form.start_date), 1));
    setMinEndDate(newMinEnd);
    if (new Date(form.end_date) < new Date(newMinEnd)) {
      setForm((prev) => ({ ...prev, end_date: newMinEnd }));
    }
  }, [form.start_date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!token) {
      setError('Vui lòng đăng nhập để đăng ký phòng.');
      return;
    }
    if (!canRegister) {
      setError('Bạn không thể gửi đơn đăng ký lúc này.');
      return;
    }
    if (!form.room_id) {
      setError('Vui lòng chọn phòng để đăng ký.');
      return;
    }
    if (!form.bed_number) {
      setError('Vui lòng chọn giường trống.');
      return;
    }
    if (!form.end_date) {
      setError('Vui lòng nhập ngày thuê đến.');
      return;
    }
    if (new Date(form.end_date) < new Date(minEndDate)) {
      setError('Ngày thuê đến phải cách ngày thuê từ ít nhất một tháng.');
      return;
    }
    if (!studentInfo && (!form.full_name || !form.student_code || !form.phone || !form.email)) {
      setError('Vui lòng cập nhật thông tin sinh viên trước khi đăng ký.');
      return;
    }

    try {
      await createRegistrationAPI({
        full_name: form.full_name,
        student_code: form.student_code,
        phone: form.phone,
        email: form.email,
        room_id: Number(form.room_id),
        bed_number: Number(form.bed_number),
        start_date: form.start_date,
        end_date: form.end_date,
      });
      setMessage('Đăng ký thành công! Hãy chờ admin duyệt.');
      setError('');
      setCanRegister(false);
      setTimeout(() => navigate('/'), 1800);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Đăng ký thất bại.');
    }
  };

  const chooseRoom = (room) => {
    setForm((prev) => ({ ...prev, room_id: room.id }));
    loadRoomDetail(room.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBedSelect = (bed) => {
    if (bed.status === 'Đang ở') return;
    setForm((prev) => ({ ...prev, bed_number: bed.number }));
  };

  const bedButtons = [1, 2, 3, 4].map((number) => {
    const bed = selectedRoom?.beds?.find((b) => Number(b.number) === number);
    return {
      number,
      status: bed?.status || 'Trống',
    };
  });

  const uniqueAreas = ['Tất cả', ...Array.from(new Set(rooms.map((r) => r.area).filter(Boolean)))];
  const uniqueTypes = ['Tất cả', ...Array.from(new Set(rooms.map((r) => r.type).filter(Boolean)))];

  return (
    <div className="reg-page">
      <div className="reg-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '20px', flexWrap: 'wrap' }}>
          <div>
            <h2 className="reg-title">Đăng ký phòng</h2>
            <div className="reg-steps">
              <div className="step active">1<br /><span>Chọn thông tin</span></div>
              <div className="sep" />
              <div className="step">2<br /><span>Chọn phòng</span></div>
              <div className="sep" />
              <div className="step">3<br /><span>Xác nhận</span></div>
              <div className="sep" />
              <div className="step">4<br /><span>Hoàn tất</span></div>
            </div>
          </div>
          {selectedRoom && (
            <div style={{ textAlign: 'right', minWidth: '180px' }}>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#0b4a8b' }}>Phòng {selectedRoom.room_number}</div>
              <div style={{ marginTop: '6px', color: '#495057' }}>{selectedRoom.type || 'Phòng 4 người'}</div>
            </div>
          )}
        </div>

        {message && <div className="reg-alert success">{message}</div>}
        {error && <div className="reg-alert error">{error}</div>}

        <div style={{ marginTop: '32px' }}>
          {!selectedRoom && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Chọn phòng</h3>
              <div className="filters">
                <input placeholder="Tìm theo mã phòng hoặc mô tả" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} />
                <select value={filters.area} onChange={(e) => setFilters((f) => ({ ...f, area: e.target.value }))}>
                  {uniqueAreas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <select value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
                  {uniqueTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <button className="btn small" type="button" onClick={() => setFilters({ area: 'Tất cả', type: 'Tất cả', q: '' })}>
                  Đặt lại
                </button>
              </div>

              {filtered.length === 0 && <div className="empty">Không có phòng nào phù hợp.</div>}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                {filtered.map((room) => {
                  const capacity = Number(room.capacity || 4);
                  const currentPeople = Number(room.current_people || 0);
                  const available = Math.max(0, capacity - currentPeople);
                  const isSelected = Number(form.room_id) === Number(room.id);
                  
                  return (
                    <div
                      key={room.id}
                      onClick={() => chooseRoom(room)}
                      style={{
                        border: isSelected ? '2px solid #0b4a8b' : '1px solid #ddd',
                        borderRadius: '12px',
                        padding: '16px',
                        cursor: 'pointer',
                        background: isSelected ? '#f0f7ff' : '#fff',
                        transition: 'all 0.3s ease',
                        boxShadow: isSelected ? '0 4px 12px rgba(11, 74, 139, 0.15)' : 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '12px' }}>
                        <div>
                          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0b4a8b', lineHeight: 1 }}>
                            Phòng {room.room_number}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                            {getRoomZone(room.room_number)}
                          </div>
                        </div>
                        {available === 0 ? (
                          <div style={{ background: '#dc3545', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                            Đầy phòng
                          </div>
                        ) : isSelected ? (
                          <div style={{ background: '#0b4a8b', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                            Đã chọn
                          </div>
                        ) : null}
                      </div>

                      <div style={{ borderTop: '1px solid #eee', paddingTop: '10px' }}>
                        <div style={{ fontSize: '13px', color: '#555', marginBottom: '8px' }}>
                          <strong>{room.type || 'Phòng 4 người'}</strong>
                        </div>
                        <div style={{ fontSize: '13px', color: '#666', marginBottom: '6px' }}>
                          Giường trống: <strong>{available}</strong>
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: '600', color: '#28a745', marginBottom: '10px' }}>
                          {Number(room.price || 0).toLocaleString()}đ/tháng
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openRoomDetail(room);
                          }}
                          style={{
                            flex: 1,
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: '1px solid #0b4a8b',
                            background: '#fff',
                            color: '#0b4a8b',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '13px',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          Xem phòng
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bed Selection */}
          {selectedRoom && (
            <div className="card" style={{ marginTop: '24px' }}>
              <h3 style={{ marginTop: 0 }}>Chọn giường trống</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '12px', marginBottom: '24px' }}>
                {bedButtons.map((bed) => {
                  const isSelected = Number(form.bed_number) === bed.number;
                  const disabled = bed.status === 'Đang ở';
                  return (
                    <button
                      key={bed.number}
                      type="button"
                      onClick={() => handleBedSelect(bed)}
                      disabled={disabled}
                      style={{
                        padding: '16px 12px',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #0b4a8b' : '1px solid #ced4da',
                        background: disabled ? '#f8f9fa' : isSelected ? '#0b4a8b' : '#fff',
                        color: disabled ? '#6c757d' : isSelected ? '#fff' : '#333',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        textAlign: 'center',
                        fontWeight: '600',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div>Giường {bed.number}</div>
                      <div style={{ fontSize: '12px', marginTop: '4px', opacity: 0.8 }}>{bed.status}</div>
                    </button>
                  );
                })}
              </div>

              {/* Info Summary */}
              <div style={{ background: '#f0f7ff', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Phòng đã chọn:</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#0b4a8b' }}>{selectedRoom.room_number}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Giường:</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#0b4a8b' }}>
                      {form.bed_number ? `Giường ${form.bed_number}` : 'Chưa chọn'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Registration Form */}
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0b4a8b' }}>
                    Họ và tên
                  </label>
                  <input
                    value={form.full_name}
                    onChange={(e) => setForm((prev) => ({ ...prev, full_name: e.target.value }))}
                    readOnly={Boolean(studentInfo)}
                    placeholder={studentInfo ? 'Đã lấy từ hồ sơ' : 'Nhập họ và tên'}
                    style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #ced4da' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0b4a8b' }}>
                      Mã sinh viên
                    </label>
                    <input
                      value={form.student_code}
                      onChange={(e) => setForm((prev) => ({ ...prev, student_code: e.target.value }))}
                      readOnly={Boolean(studentInfo)}
                      placeholder={studentInfo ? 'Đã lấy từ hồ sơ' : 'Nhập mã sinh viên'}
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #ced4da' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0b4a8b' }}>
                      Số điện thoại
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                      readOnly={Boolean(studentInfo)}
                      placeholder={studentInfo ? 'Đã lấy từ hồ sơ' : 'Nhập số điện thoại'}
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #ced4da' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0b4a8b' }}>
                    Email
                  </label>
                  <input
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    readOnly={Boolean(studentInfo)}
                    placeholder={studentInfo ? 'Đã lấy từ hồ sơ' : 'Nhập email'}
                    style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #ced4da' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0b4a8b' }}>
                      Ngày thuê từ
                    </label>
                    <input type="date" value={form.start_date} readOnly style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #ced4da' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0b4a8b' }}>
                      Ngày thuê đến
                    </label>
                    <input
                      type="date"
                      value={form.end_date}
                      min={minEndDate}
                      onChange={(e) => setForm((prev) => ({ ...prev, end_date: e.target.value }))}
                      style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #ced4da' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                  <button type="submit" className="btn primary" disabled={!canRegister || !form.room_id || !form.bed_number} style={{ flex: 1 }}>
                    Gửi yêu cầu đăng ký
                  </button>
                  <Link to="/" className="btn secondary" style={{ flex: 1, textAlign: 'center' }}>
                    Quay lại
                  </Link>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Room Detail Modal */}
        {showModal && modalRoom && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}
            onClick={closeRoomDetail}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: '16px',
                padding: '32px',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ margin: 0, fontSize: '28px', color: '#0b4a8b' }}>
                  {modalRoom.room_number}
                </h2>
                <button
                  onClick={closeRoomDetail}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#999',
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
                  <span style={{ color: '#666' }}>Khu:</span>
                  <strong style={{ color: '#0b4a8b' }}>{getRoomZone(modalRoom.room_number)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
                  <span style={{ color: '#666' }}>Loại phòng:</span>
                  <strong style={{ color: '#0b4a8b' }}>{modalRoom.type || 'Phòng 4 người'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
                  <span style={{ color: '#666' }}>Giá phòng:</span>
                  <strong style={{ color: '#28a745', fontSize: '16px' }}>
                    {Number(modalRoom.price || 0).toLocaleString()}đ/tháng
                  </strong>
                </div>
              </div>

              <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#0b4a8b' }}>
                  Sinh viên hiện tại ({roomStudents.length})
                </div>
                {roomStudents.length === 0 ? (
                  <div style={{ fontSize: '13px', color: '#999' }}>Phòng không có sinh viên</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {roomStudents.map((student) => (
                      <div key={student.id} style={{ fontSize: '13px', color: '#555' }}>
                        <strong>{student.full_name}</strong> - Giường {student.bed_number}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ background: '#f0f7ff', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#0b4a8b' }}>
                  Giường trống:
                </div>
                <div style={{ fontSize: '13px', color: '#555' }}>
                  {getAvailableBeds(modalRoom, roomStudents).length > 0
                    ? getAvailableBeds(modalRoom, roomStudents).join(', ')
                    : 'Không còn giường trống'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={registerFromModal}
                  disabled={!modalRoom || getFirstAvailableBed(modalRoom, roomStudents) == null}
                  style={{
                    flex: 1,
                    padding: '14px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#0b4a8b',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: '700',
                    fontSize: '14px',
                  }}
                >
                  Đăng ký
                </button>
                <button
                  type="button"
                  onClick={closeRoomDetail}
                  style={{
                    flex: 1,
                    padding: '14px',
                    borderRadius: '10px',
                    border: '1px solid #ced4da',
                    background: '#fff',
                    color: '#333',
                    cursor: 'pointer',
                    fontWeight: '700',
                    fontSize: '14px',
                  }}
                >
                  Hủy
                </button>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
