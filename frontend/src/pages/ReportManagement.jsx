import React, { useEffect, useState } from 'react';
import { getReportAPI } from '../services/api';

export default function ReportManagement() {
  const [report, setReport] = useState(null);
  const [message, setMessage] = useState('');

  const loadReport = async () => {
    try {
      setReport(await getReportAPI());
    } catch (err) {
      console.error(err);
      setMessage('Không thể tải báo cáo.');
    }
  };

  useEffect(() => { loadReport(); }, []);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <h1>Báo cáo - Thống kê</h1>
      <p>Xem báo cáo tổng quan và các chỉ số quan trọng của hệ thống.</p>
      {message && <div style={{ marginBottom: '18px', padding: '14px', background: '#fff3cd', border: '1px solid #ffeeba', borderRadius: '12px', color: '#856404' }}>{message}</div>}
      {report ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px', marginTop: '20px' }}>
          {[
            { title: 'Tổng số sinh viên', value: report.total_students },
            { title: 'Tổng số phòng', value: report.total_rooms },
            { title: 'Số phòng trống', value: report.rooms_vacant },
            { title: 'Hợp đồng hoạt động', value: report.active_contracts },
            { title: `Doanh thu tháng${report.current_month ? ` ${report.current_month}` : ''}`, value: report.monthly_revenue, suffix: 'đ' },
          ].map(item => (
            <div key={item.title} style={{ background: '#fff', padding: '22px', borderRadius: '18px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
              <p style={{ margin: '0', color: '#576574' }}>{item.title}</p>
              <p style={{ fontSize: '32px', fontWeight: '700', color: '#0b4a8b', margin: '12px 0 0' }}>{item.value.toLocaleString()}{item.suffix ? item.suffix : ''}</p>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: '20px', color: '#495057' }}>Đang tải dữ liệu báo cáo...</div>
      )}
      <div style={{ marginTop: '26px' }}>
        <button style={{ padding: '14px 20px', borderRadius: '12px', background: '#0b4a8b', color: '#fff', border: 'none', cursor: 'pointer', marginRight: '14px' }}>Xuất Excel</button>
        <button style={{ padding: '14px 20px', borderRadius: '12px', background: '#198754', color: '#fff', border: 'none', cursor: 'pointer' }}>Xuất PDF</button>
      </div>
    </div>
  );
}
