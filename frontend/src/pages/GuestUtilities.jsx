import React, { useEffect, useState } from 'react';
import { getUtilitiesByRoomAPI, getMyStudentInfoAPI, getMyRegistrationsAPI, getMyContractsAPI } from '../services/api';

export default function GuestUtilities() {
  const [utils, setUtils] = useState([]);
  const [student, setStudent] = useState(null);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [myContracts, setMyContracts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approvalLoading, setApprovalLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const stu = await getMyStudentInfoAPI();
        setStudent(stu || null);
        if (stu?.room_id) {
          const response = await getUtilitiesByRoomAPI(stu.room_id);
          setUtils(response || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const loadApprovalState = async () => {
      setApprovalLoading(true);
      try {
        const [stu, regs, contracts] = await Promise.all([
          getMyStudentInfoAPI().catch(() => null),
          getMyRegistrationsAPI().catch(() => []),
          getMyContractsAPI().catch(() => []),
        ]);
        setStudent(stu || null);
        setMyRegistrations(regs || []);
        setMyContracts(contracts || []);
      } catch (e) {
        console.error(e);
      } finally {
        setApprovalLoading(false);
      }
    };

    loadApprovalState();
  }, []);

  const hasApprovedRoom = () => {
    if (student?.room_id) return true;
    const approvedRegistration = myRegistrations.find((r) => {
      const status = String(r.status || '').trim().toLowerCase();
      return status === 'đã duyệt' || status === 'approved';
    });
    if (approvedRegistration?.room_id) return true;
    const activeContract = myContracts.find((c) => {
      const status = String(c.status || '').trim().toLowerCase();
      return status === 'đang hoạt động' || status === 'active' || status.startsWith('đang');
    });
    return Boolean(activeContract?.room_id);
  };

  const getCurrentMonth = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${month}/${year}`;
  };

  const getLatestRecord = () => {
    return utils[0] || {};
  };

  const latest = getLatestRecord();
  const roomName = student?.room_number ? `${student.room_number} (${student.room_block || 'Khu A'})` : '---';

  const electricity_consumption = latest.old_electric || 0;
  const water_consumption = latest.old_water || 0;
  const electricity_unit_price = 3500;
  const water_unit_price = 1500;
  const electricity_amount = electricity_consumption * electricity_unit_price;
  const water_amount = water_consumption * water_unit_price;
  const total_amount = electricity_amount + water_amount;

  if (loading || approvalLoading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải...</div>;
  }

  if (!hasApprovedRoom()) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Chưa có phòng được duyệt</h2>
        <p style={{ color: '#666', maxWidth: '560px', margin: '16px auto' }}>
          Hiện tại bạn chưa có phòng đăng ký được admin duyệt. Vui lòng chờ xét duyệt hoặc đăng ký phòng mới.
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ marginBottom: '8px', fontSize: '24px', color: '#222' }}>Điện nước</h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>Thông tin tiêu thụ điện và nước của phòng bạn</p>

      {/* Info Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid #f0f0f0'
        }}>
          <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px', fontWeight: '500' }}>Phòng hiện tại</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0b4a8b', marginBottom: '4px' }}>
            {roomName}
          </div>
          <div style={{ fontSize: '13px', color: '#666' }}>
            {student?.room_type || 'Phòng 4 người'}
          </div>
        </div>

        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid #f0f0f0'
        }}>
          <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px', fontWeight: '500' }}>Tháng hiện tại</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0b4a8b', marginBottom: '4px' }}>
            {getCurrentMonth()}
          </div>
          <div style={{ fontSize: '13px', color: '#666' }}>
            Cập nhật theo thời gian thực
          </div>
        </div>

        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid #f0f0f0'
        }}>
          <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px', fontWeight: '500' }}>Điện tiêu thụ</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0b4a8b', marginBottom: '4px' }}>
            {electricity_consumption} kWh
          </div>
          <div style={{ fontSize: '13px', color: '#666' }}>
            Đơn giá: 3.500đ/kWh
          </div>
        </div>

        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid #f0f0f0'
        }}>
          <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px', fontWeight: '500' }}>Nước tiêu thụ</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0b4a8b', marginBottom: '4px' }}>
            {water_consumption} m³
          </div>
          <div style={{ fontSize: '13px', color: '#666' }}>
            Đơn giá: 1.500đ/m³
          </div>
        </div>
      </div>

      {/* Amount Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          background: '#e7f3ff',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #b3d9ff'
        }}>
          <div style={{ fontSize: '12px', color: '#0b4a8b', marginBottom: '8px', fontWeight: '500' }}>Tiền điện</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#0b4a8b' }}>
            {electricity_amount.toLocaleString()}đ
          </div>
        </div>

        <div style={{
          background: '#e7f3ff',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #b3d9ff'
        }}>
          <div style={{ fontSize: '12px', color: '#0b4a8b', marginBottom: '8px', fontWeight: '500' }}>Tiền nước</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#0b4a8b' }}>
            {water_amount.toLocaleString()}đ
          </div>
        </div>

        <div style={{
          background: '#fff3cd',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #ffc107'
        }}>
          <div style={{ fontSize: '12px', color: '#856404', marginBottom: '8px', fontWeight: '500' }}>Tổng tiền</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#d9534f' }}>
            {total_amount.toLocaleString()}đ
          </div>
        </div>

        <div style={{
          background: latest.status === 'Đã thanh toán' ? '#d4edda' : '#fff3cd',
          padding: '20px',
          borderRadius: '12px',
          border: `1px solid ${latest.status === 'Đã thanh toán' ? '#c3e6cb' : '#ffc107'}`
        }}>
          <div style={{
            fontSize: '12px',
            color: latest.status === 'Đã thanh toán' ? '#155724' : '#856404',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Trạng thái thanh toán
          </div>
          <div style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: latest.status === 'Đã thanh toán' ? '#155724' : '#856404'
          }}>
            {latest.status || 'Chưa thanh toán'}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div style={{
        background: '#fff',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        overflowX: 'auto'
      }}>
        <h3 style={{ marginBottom: '16px', fontSize: '16px', color: '#222' }}>Lịch sử tiêu thụ</h3>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          minWidth: '600px',
          fontSize: '14px'
        }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
              <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>Tháng</th>
              <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: '#495057' }}>Điện (kWh)</th>
              <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: '#495057' }}>Nước (m³)</th>
              <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: '#495057' }}>Tiền điện</th>
              <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: '#495057' }}>Tiền nước</th>
              <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: '#495057' }}>Tổng tiền</th>
              <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: '#495057' }}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                  Đang tải dữ liệu...
                </td>
              </tr>
            )}
            {!loading && utils.length === 0 && (
              <tr>
                <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                  Chưa có dữ liệu tiêu thụ.
                </td>
              </tr>
            )}
            {!loading && utils.map(record => {
              const elec_amt = (record.old_electric || 0) * electricity_unit_price;
              const water_amt = (record.old_water || 0) * water_unit_price;
              const total_amt = elec_amt + water_amt;
              return (
                <tr key={record.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '12px', textAlign: 'left', color: '#333' }}>{record.month || '---'}</td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#333' }}>{record.old_electric || 0}</td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#333' }}>{record.old_water || 0}</td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#0b4a8b', fontWeight: '500' }}>
                    {elec_amt.toLocaleString()}đ
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#0b4a8b', fontWeight: '500' }}>
                    {water_amt.toLocaleString()}đ
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#d9534f', fontWeight: '600' }}>
                    {total_amt.toLocaleString()}đ
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '500',
                      background: record.status === 'Đã thanh toán' ? '#d4edda' : '#fff3cd',
                      color: record.status === 'Đã thanh toán' ? '#155724' : '#856404'
                    }}>
                      {record.status || 'Chưa thanh toán'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Info Section */}
      <div style={{
        marginTop: '24px',
        padding: '20px',
        background: '#f8f9fa',
        borderRadius: '12px',
        border: '1px solid #dee2e6'
      }}>
        <h4 style={{ marginTop: 0, marginBottom: '12px', color: '#222', fontSize: '14px', fontWeight: '600' }}>Hướng dẫn tính tiền</h4>
        <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
          <p style={{ margin: '0 0 8px' }}>
            <strong>Tiền điện:</strong> Lượng điện tiêu thụ (kWh) × 3.500đ/kWh
          </p>
          <p style={{ margin: '0 0 8px' }}>
            <strong>Tiền nước:</strong> Lượng nước tiêu thụ (m³) × 1.500đ/m³
          </p>
          <p style={{ margin: 0 }}>
            <strong>Tổng tiền:</strong> Tiền điện + Tiền nước
          </p>
        </div>
      </div>
    </div>
  );
}
