import React, { useEffect, useState } from 'react';
import { getBillsByRoomAPI, getMyStudentInfoAPI, getMyRegistrationsAPI, getMyContractsAPI } from '../services/api';

export default function GuestPayments() {
  const [bills, setBills] = useState([]);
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
          const data = await getBillsByRoomAPI(stu.room_id);
          setBills(data || []);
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

  const pendingRegistration = myRegistrations.some((r) => {
    const status = String(r.status || '').trim().toLowerCase();
    return status === 'chờ duyệt' || status === 'pending' || status === 'đang chờ';
  });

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

  const getContractMonths = (contract) => {
    if (!contract?.start_date || !contract?.end_date) return 0;
    const start = new Date(contract.start_date);
    const end = new Date(contract.end_date);
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
    return Math.max(1, months);
  };

  const activeContract = myContracts.find((c) => {
    const status = String(c.status || '').trim().toLowerCase();
    return status === 'đang hoạt động' || status === 'active' || status.startsWith('đang');
  }) || myContracts[0] || null;

  const contractMonths = getContractMonths(activeContract);
  const roomPrice = Number(activeContract?.room_price || student?.room_price || bills[0]?.room_price || 0);
  const contractTotal = contractMonths * roomPrice;

  const totalAmount = (bill) => {
    const parts = ['room_cost','electricity_cost','water_cost','other_cost'];
    return parts.reduce((s,k)=> s + Number(bill[k]||0), 0);
  };

  if (loading || approvalLoading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải...</div>;
  }

  if (!hasApprovedRoom()) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>{pendingRegistration ? 'Đang chờ duyệt' : 'Chưa có phòng được duyệt'}</h2>
        <p style={{ color: '#666', maxWidth: '560px', margin: '16px auto' }}>
          {pendingRegistration
            ? 'Bạn đã gửi đơn đăng ký phòng. Vui lòng chờ admin duyệt để thanh toán và hợp đồng xuất hiện.'
            : 'Hiện tại bạn chưa có phòng đăng ký được admin duyệt. Vui lòng đăng ký phòng mới.'}
        </p>
      </div>
    );
  }

  return (
    <div className="pay-page">
      <div className="pay-shell">
        <h2 className="pay-title">Thanh toán</h2>
        <div className="pay-summary">
          <div className="summary-card">
            <div className="summary-label">Tiền phòng đã đăng ký mỗi tháng</div>
            <div className="summary-value">{roomPrice ? roomPrice.toLocaleString() + 'đ' : '---'}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Số tháng đã đăng ký</div>
            <div className="summary-value">{contractMonths || '---'}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Tổng tiền theo hợp đồng</div>
            <div className="summary-value">{contractMonths ? contractTotal.toLocaleString() + 'đ' : '---'}</div>
          </div>
        </div>

        <div className="pay-grid">
          <div className="pay-main">
            <div className="card bill-card">
              <div className="bill-header">
                <div>
                  <div className="label">Phòng hiện tại</div>
                  <div className="value">{student?.room_number || '---'}</div>
                </div>
                <div>
                  <div className="label">Kỳ thanh toán</div>
                  <div className="value">{(bills[0]?.month) || '---'}</div>
                </div>
                <div>
                  <div className="label">Hạn thanh toán</div>
                  <div className="value due">{bills[0]?.due_date || '---'}</div>
                </div>
                <div>
                  <div className="label">Tổng tiền cần thanh toán</div>
                  <div className="value total">{bills.length ? totalAmount(bills[0]).toLocaleString() + 'đ' : '---'}</div>
                </div>
              </div>

              <div className="bill-body">
                <h4>Hóa đơn tháng {(bills[0]?.month) || '---'}</h4>
                <table className="bill-table">
                  <thead>
                    <tr><th>Khoản thu</th><th>Đơn giá</th><th>Số lượng</th><th>Thành tiền</th></tr>
                  </thead>
                  <tbody>
                    {bills[0] ? (
                      <>
                        <tr>
                          <td>Tiền phòng</td>
                          <td>{Number(bills[0].room_cost || 0).toLocaleString()}đ</td>
                          <td>1</td>
                          <td>{Number(bills[0].room_cost || 0).toLocaleString()}đ</td>
                        </tr>
                        <tr>
                          <td>Tiền điện</td>
                          <td>{Number(bills[0].electricity_unit_price || bills[0].electricity_cost || 0).toLocaleString()}đ/kWh</td>
                          <td>{bills[0].electricity_qty || '-'}</td>
                          <td>{Number(bills[0].electricity_cost || 0).toLocaleString()}đ</td>
                        </tr>
                        <tr>
                          <td>Tiền nước</td>
                          <td>{Number(bills[0].water_unit_price || bills[0].water_cost || 0).toLocaleString()}đ/m3</td>
                          <td>{bills[0].water_qty || '-'}</td>
                          <td>{Number(bills[0].water_cost || 0).toLocaleString()}đ</td>
                        </tr>
                        <tr>
                          <td>Dịch vụ khác</td>
                          <td>-</td>
                          <td>-</td>
                          <td>{Number(bills[0].other_cost || 0).toLocaleString()}đ</td>
                        </tr>
                      </>
                     ) : (
                       <tr><td colSpan="4">Chưa có hóa đơn.</td></tr>
                     )}
                  </tbody>
                </table>

                <div className="bill-actions">
                  <button className="btn primary">Tải hóa đơn (PDF)</button>
                </div>

              </div>

              <div className="bill-history">
                <h4>Lịch sử thanh toán</h4>
                <table className="history-table">
                  <thead>
                    <tr><th>Kỳ thanh toán</th><th>Tổng tiền</th><th>Ngày thanh toán</th><th>Phương thức</th><th>Trạng thái</th></tr>
                  </thead>
                  <tbody>
                    {bills.slice(0,5).map(b => (
                      <tr key={b.id}>
                        <td>{b.month || b.created_at}</td>
                        <td>{totalAmount(b).toLocaleString()}đ</td>
                        <td>{b.paid_at || '-'}</td>
                        <td>{b.payment_method || '-'}</td>
                        <td><span className={`status ${String(b.status||'').toLowerCase().replace(/\s+/g,'-')}`}>{b.status||'Chưa thanh toán'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>

          <div className="pay-side">
            <div className="card">
              <h4>Trạng thái thanh toán</h4>
              <div className="status-box">
                <div className="status-row"><div className="dot unpaid"/> <div>Chưa thanh toán</div></div>
                <div className="note">Vui lòng thanh toán trước hạn để tránh bị phạt trễ hạn.</div>
              </div>

              <h4 className="mt">Phương thức thanh toán</h4>
              <div className="methods">
                <div className="method">Chuyển khoản ngân hàng<br/><small>Vietcombank - 0123456789</small></div>
                <div className="method">Ví điện tử (Momo)</div>
                <div className="method">Thanh toán tại quầy</div>
              </div>

              <div className="card-note">Nội dung chuyển khoản: MSSV_HOTEL_T05/2024</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
