import React, { useEffect, useState } from 'react';
import { getMyRegistrationsAPI } from '../services/api';

export default function GuestRegistrationHistory() {
  const [reqs, setReqs] = useState([]);
  useEffect(() => { getMyRegistrationsAPI().then(setReqs).catch(()=>{}); }, []);

  return (
    <div>
      <h1>Lịch sử đăng ký</h1>
      {reqs.length === 0 ? <p>Chưa có lịch sử đăng ký.</p> : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {reqs.map(r => (
            <div key={r.id} style={{ padding: '12px', background: '#fff', borderRadius: '8px' }}>
              <div><strong>{r.full_name}</strong> — {r.student_code}</div>
              <div>Phòng: {r.room_number || 'Chưa chọn'} — Giường: {r.bed_number || 'Chưa'}</div>
              <div>Trạng thái: {r.status}</div>
              <div>Ghi chú: {r.note || '-'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
