import React, { useEffect, useMemo, useState } from 'react';
import { getBillsAPI, createBillAPI, updateBillAPI, deleteBillAPI, getRoomsAPI, getRegistrationsAPI, getStudentsAPI, getContractsAPI } from '../services/api';

const defaultForm = {
  student_id: '',
  registration_id: '',
  room_id: '',
  bill_month: '',
  electricity_cost: '',
  water_cost: '',
  room_cost: '',
  status: 'Chưa thanh toán',
};

export default function InvoiceManagement() {
  const [bills, setBills] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [approvedStudents, setApprovedStudents] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      setBills(await getBillsAPI());
      setRooms(await getRoomsAPI());
      const allStudents = await getStudentsAPI();
      setStudents(allStudents);
      const allContracts = await getContractsAPI();
      setContracts(allContracts);
      const registrations = await getRegistrationsAPI();
      const approved = registrations.filter(r => r.status === 'Đã duyệt' && r.room_id);
      setApprovedStudents(approved);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadData(); }, []);

  const resetForm = () => {
    setForm(defaultForm);
    setSelectedId(null);
    setMessage('');
  };

  const contractLookup = useMemo(() => {
    const lookup = new Map();
    contracts.forEach((contract) => {
      const key = `${contract.student_id}-${contract.room_id}`;
      lookup.set(key, contract);
      if (!lookup.has(`room-${contract.room_id}`)) {
        lookup.set(`room-${contract.room_id}`, contract);
      }
    });
    return lookup;
  }, [contracts]);

  const monthsFromContract = (contract) => {
    if (!contract?.start_date || !contract?.end_date) return 1;
    const start = new Date(contract.start_date);
    const end = new Date(contract.end_date);
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
    return Math.max(1, months);
  };

  const getMonthsRegistered = (bill) => {
    const contract = contractLookup.get(`${bill.student_id}-${bill.room_id}`) || contractLookup.get(`room-${bill.room_id}`);
    return contract ? monthsFromContract(contract) : 1;
  };

  const filteredApproved = useMemo(() => {
    if (!form.room_id) return [];
    return approvedStudents.filter(s => String(s.room_id) === String(form.room_id));
  }, [approvedStudents, form.room_id]);

  const filteredStudents = useMemo(() => {
    if (!form.room_id) return [];
    return students.filter(s => String(s.room_id) === String(form.room_id));
  }, [students, form.room_id]);

  const handleStudentSelect = (e) => {
    const raw = e.target.value;
    if (!raw) return setForm(prev => ({ ...prev, registration_id: '', student_id: '' }));
    const [type, id] = raw.split('-');
    if (type === 'reg') {
      const selected = approvedStudents.find(s => String(s.id) === String(id));
      if (selected) {
        const room = rooms.find(r => String(r.id) === String(selected.room_id));
        setForm(prev => ({
          ...prev,
          registration_id: selected.id || '',
          student_id: selected.student_id || '',
          room_id: selected.room_id || '',
          room_cost: room?.price || '',
        }));
      }
    } else if (type === 'stu') {
      const selected = students.find(s => String(s.id) === String(id));
      if (selected) {
        const room = rooms.find(r => String(r.id) === String(selected.room_id));
        setForm(prev => ({
          ...prev,
          registration_id: '',
          student_id: selected.id || '',
          room_id: selected.room_id || '',
          room_cost: room?.price || '',
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        room_id: Number(form.room_id),
        student_id: form.student_id ? Number(form.student_id) : null,
        registration_id: form.registration_id ? Number(form.registration_id) : null,
        bill_month: form.bill_month,
        electricity_cost: Number(form.electricity_cost) || 0,
        water_cost: Number(form.water_cost) || 0,
        room_cost: Number(form.room_cost) || 0,
        status: form.status,
      };
      if (selectedId) {
        await updateBillAPI(selectedId, payload);
        setMessage('Cập nhật hóa đơn thành công!');
      } else {
        await createBillAPI(payload);
        setMessage('Tạo hóa đơn thành công!');
      }
      resetForm();
      await loadData();
    } catch (err) {
      console.error(err);
      setMessage('Lỗi khi lưu hóa đơn.');
    }
  };

  const handleEdit = (bill) => {
    setSelectedId(bill.id);
    setForm({
      registration_id: bill.registration_id || '',
      student_id: bill.student_id || '',
      room_id: bill.room_id || '',
      bill_month: bill.bill_month || '',
      electricity_cost: bill.electricity_cost || '',
      water_cost: bill.water_cost || '',
      room_cost: bill.room_cost || '',
      status: bill.status || 'Chưa thanh toán',
    });
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa hóa đơn này?')) return;
    try {
      await deleteBillAPI(id);
      await loadData();
      setMessage('Xóa hóa đơn thành công!');
      if (selectedId === id) resetForm();
    } catch (err) {
      console.error(err);
      setMessage('Xóa hóa đơn thất bại.');
    }
  };

  const handleToggleStatus = async (bill) => {
    try {
      const nextStatus = bill.status === 'Đã thanh toán' ? 'Chưa thanh toán' : 'Đã thanh toán';
      const payload = {
        room_id: Number(bill.room_id),
        student_id: bill.student_id ? Number(bill.student_id) : null,
        registration_id: bill.registration_id ? Number(bill.registration_id) : null,
        bill_month: bill.bill_month,
        electricity_cost: Number(bill.electricity_cost) || 0,
        water_cost: Number(bill.water_cost) || 0,
        room_cost: Number(bill.room_cost) || 0,
        status: nextStatus,
      };
      await updateBillAPI(bill.id, payload);
      await loadData();
      setMessage(`Cập nhật trạng thái thành công: ${nextStatus}`);
    } catch (err) {
      console.error(err);
      setMessage('Không thể cập nhật trạng thái thanh toán.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Quản lý hóa đơn</h1>
      <p>Tạo, sửa, xóa và xem lịch sử thanh toán.</p>
      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#e9f7ef', border: '1px solid #c3eed9', borderRadius: '12px', color: '#1d6f3f' }}>{message}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '22px', marginTop: '18px' }}>
        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>Danh sách hóa đơn</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
              <thead>
                <tr style={{ background: '#eef4ff', color: '#0b4a8b' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Phòng</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Giường</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Sinh viên</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Số tháng</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Giá phòng</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Tổng tiền</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Trạng thái</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {bills.map(bill => (
                  <tr key={bill.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
                    <td style={{ padding: '12px', fontWeight: '600' }}>{bill.room_number || 'Không xác định'}</td>
                    <td style={{ padding: '12px' }}>{bill.bed_number ? bill.bed_number : '-'}</td>
                    <td style={{ padding: '12px' }}>{bill.full_name ? `${bill.full_name} (${bill.student_code || ''})` : 'Chưa cấp phòng'}</td>
                    <td style={{ padding: '12px' }}>{getMonthsRegistered(bill)}</td>
                    <td style={{ padding: '12px' }}>{Number(bill.room_cost).toLocaleString()}đ</td>
                    <td style={{ padding: '12px' }}>{Number(bill.room_cost * getMonthsRegistered(bill)).toLocaleString()}đ</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '13px',
                        fontWeight: '600',
                        background: bill.status === 'Đã thanh toán' ? '#d4edda' : '#fff3cd',
                        color: bill.status === 'Đã thanh toán' ? '#155724' : '#856404'
                      }}>
                        {bill.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => handleEdit(bill)} style={{ padding: '8px 12px', background: '#0b4a8b', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '12px' }}>Sửa</button>
                      <button onClick={() => handleDelete(bill.id)} style={{ padding: '8px 12px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '12px' }}>Xóa</button>
                      <button onClick={() => handleToggleStatus(bill)} style={{ padding: '8px 12px', background: bill.status === 'Đã thanh toán' ? '#6c757d' : '#28a745', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '12px' }}>
                        {bill.status === 'Đã thanh toán' ? 'Đánh dấu chưa' : 'Đã đóng tiền'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
          <h2>{selectedId ? 'Cập nhật hóa đơn' : 'Tạo hóa đơn mới'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: '14px' }}>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Phòng</span>
                <select
                  value={form.room_id}
                  onChange={e => {
                    const roomId = e.target.value;
                    const room = rooms.find(r => String(r.id) === String(roomId));
                    setForm(prev => ({ ...prev, room_id: roomId, room_cost: room?.price || '', registration_id: '', student_id: '' }));
                  }}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
                  required
                >
                  <option value="">Chọn phòng</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>{room.room_number}</option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057', fontWeight: '600' }}>Chọn sinh viên (đã duyệt)</span>
                <select
                  value={form.registration_id ? `reg-${form.registration_id}` : (form.student_id ? `stu-${form.student_id}` : '')}
                  onChange={handleStudentSelect}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}
                  disabled={!form.room_id}
                  required
                >
                  <option value="">-- Chọn sinh viên --</option>
                  {filteredApproved.map(student => (
                    <option key={`reg-${student.id}`} value={`reg-${student.id}`}>
                      {student.full_name} {student.student_code ? `(${student.student_code})` : ''} {student.bed_number ? `- Giường ${student.bed_number}` : ''}
                    </option>
                  ))}
                  {filteredStudents.map(stu => (
                    <option key={`stu-${stu.id}`} value={`stu-${stu.id}`}>
                      {stu.full_name} {stu.student_code ? `(${stu.student_code})` : ''} {stu.bed_number ? `- Giường ${stu.bed_number}` : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Tháng</span>
                <input type="month" value={form.bill_month} onChange={e => setForm(prev => ({ ...prev, bill_month: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required />
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Tiền phòng</span>
                <input type="number" value={form.room_cost} onChange={e => setForm(prev => ({ ...prev, room_cost: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} required />
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Tiền điện</span>
                <input type="number" value={form.electricity_cost} onChange={e => setForm(prev => ({ ...prev, electricity_cost: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} />
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Tiền nước</span>
                <input type="number" value={form.water_cost} onChange={e => setForm(prev => ({ ...prev, water_cost: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }} />
              </label>
              <label style={{ display: 'block' }}>
                <span style={{ marginBottom: '6px', display: 'block', color: '#495057' }}>Trạng thái</span>
                <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))} style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ced4da' }}>
                  <option>Chưa thanh toán</option>
                  <option>Đã thanh toán</option>
                </select>
              </label>
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="submit" style={{ flex: 1, padding: '14px', background: '#0b4a8b', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>{selectedId ? 'Cập nhật' : 'Tạo hóa đơn'}</button>
                {selectedId && <button type="button" onClick={resetForm} style={{ flex: 1, padding: '14px', background: '#6c757d', color: '#fff', borderRadius: '12px', border: 'none', cursor: 'pointer' }}>Hủy</button>}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
