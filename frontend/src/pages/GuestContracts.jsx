import React, { useEffect, useState } from 'react';
import { getMyContractsAPI, getMyStudentInfoAPI, getMyRegistrationsAPI } from '../services/api';

export default function GuestContracts() {
  const [contracts, setContracts] = useState([]);
  const [student, setStudent] = useState(null);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approvalLoading, setApprovalLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getMyContractsAPI()
      .then((data) => setContracts(Array.isArray(data) ? data : []))
      .catch((error) => {
        console.error(error);
        setError(error.response?.data?.message || 'Không thể tải hợp đồng.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const loadApprovalState = async () => {
      setApprovalLoading(true);
      try {
        const [stu, regs] = await Promise.all([
          getMyStudentInfoAPI().catch(() => null),
          getMyRegistrationsAPI().catch(() => []),
        ]);
        setStudent(stu || null);
        setMyRegistrations(regs || []);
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
    return Boolean(approvedRegistration?.room_id);
  };

  const formatDate = (value) => {
    if (!value) return '---';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN');
  };

  const getRemainingDays = (endDate) => {
    if (!endDate) return null;
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff : 0;
  };

  const contract = contracts[0] || null;
  const contractStatus = contract?.status || 'Chưa có hợp đồng';

  const computeDurationDisplay = (c) => {
    if (!c || !c.start_date || !c.end_date) return c?.duration || '---';
    const start = new Date(c.start_date);
    const endOriginal = new Date(c.end_date);
    if (Number.isNaN(start.getTime()) || Number.isNaN(endOriginal.getTime())) return c?.duration || '---';
    const maxEnd = new Date(start);
    maxEnd.setDate(maxEnd.getDate() + 30);
    const end = endOriginal > maxEnd ? maxEnd : endOriginal;
    const fmt = (d) => {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      return `${dd}/${mm}/${yyyy}`;
    };
    return `${fmt(start)} - ${fmt(end)}`;
  };

  if (loading || approvalLoading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải...</div>;
  }

  if (!hasApprovedRoom()) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>{pendingRegistration ? 'Đang chờ duyệt hợp đồng' : 'Chưa có phòng được duyệt'}</h2>
        <p style={{ color: '#666', maxWidth: '560px', margin: '16px auto' }}>
          {pendingRegistration
            ? 'Bạn đã gửi đăng ký phòng. Vui lòng chờ admin duyệt để hợp đồng hiển thị.'
            : 'Hiện tại bạn chưa có phòng đăng ký được admin duyệt. Vui lòng đăng ký phòng mới.'}
        </p>
      </div>
    );
  }

  return (
    <div className="contract-page">
      <div className="contract-shell">
        <h2 className="contract-title">Hợp đồng</h2>

        {loading ? (
          <div className="contract-loading">Đang tải hợp đồng...</div>
        ) : error ? (
          <div className="contract-empty">{error}</div>
        ) : !contract ? (
          <div className="contract-empty">Hiện tại bạn chưa có hợp đồng nào.</div>
        ) : (
          <>
            <div className="contract-status-cards">
              <div className="status-card success">
                <div className="status-label">Trạng thái hợp đồng</div>
                <div className="status-value">{contractStatus}</div>
                <div className="status-desc">Hợp đồng của bạn đang hoạt động.</div>
              </div>
              <div className="status-card">
                <div className="status-label">Mã hợp đồng</div>
                <div className="status-value">{contract.code || contract.id}</div>
                <div className="status-desc">{contract.type || 'Hợp đồng mới'}</div>
              </div>
              <div className="status-card">
                <div className="status-label">Giường</div>
                <div className="status-value">{contract.bed_number || '---'}</div>
                <div className="status-desc">Số giường của bạn</div>
              </div>
              <div className="status-card">
                <div className="status-label">Ngày bắt đầu</div>
                <div className="status-value">{formatDate(contract.start_date)}</div>
                <div className="status-desc">{contract.period || ''}</div>
              </div>
              <div className="status-card">
                <div className="status-label">Ngày kết thúc</div>
                <div className="status-value">{formatDate(contract.end_date)}</div>
                <div className="status-desc">
                  {getRemainingDays(contract.end_date)
                    ? `Còn ${getRemainingDays(contract.end_date)} ngày`
                    : 'Hợp đồng đã hết hạn'}
                </div>
              </div>
            </div>

            <div className="contract-grid">
              <div className="contract-main card">
                <div className="section-title">Thông tin hợp đồng</div>
                <div className="contract-details">
                  <div className="details-column">
                    <div className="detail-row"><span>Mã hợp đồng</span><strong>{contract.code || contract.id}</strong></div>
                    <div className="detail-row"><span>Sinh viên</span><strong>{contract.student_name || contract.full_name || '---'}</strong></div>
                    <div className="detail-row"><span>Mã sinh viên</span><strong>{contract.student_code || contract.student_id || '---'}</strong></div>
                    <div className="detail-row"><span>Phòng</span><strong>{contract.room_number || '---'}</strong></div>
                    <div className="detail-row"><span>Giường</span><strong>{contract.bed_number || '---'}</strong></div>
                  </div>
                  <div className="details-column">
                    <div className="detail-row"><span>Ngày bắt đầu</span><strong>{formatDate(contract.start_date)}</strong></div>
                    <div className="detail-row"><span>Ngày kết thúc</span><strong>{formatDate(contract.end_date)}</strong></div>
                    <div className="detail-row"><span>Thời hạn</span><strong>{computeDurationDisplay(contract)}</strong></div>
                    <div className="detail-row"><span>Giá phòng</span><strong>{contract.room_price ? `${Number(contract.room_price).toLocaleString()}đ / tháng` : '---'}</strong></div>
                  </div>
                </div>

                <div className="section-title">Điều khoản hợp đồng</div>
                <ul className="contract-rules">
                  <li>Quy định chung: Sinh viên phải tuân thủ nội quy ký túc xá và các điều khoản ban quản lý.</li>
                  <li>Thời hạn thuê: {computeDurationDisplay(contract) || '---'}.</li>
                  <li>Thanh toán: Sinh viên thanh toán tiền phòng trước ngày {contract.payment_due_day || '10'} mỗi tháng.</li>
                  <li>Chấm dứt hợp đồng: Hết hạn hoặc khi cả hai bên chấp thuận.</li>
                </ul>
                <div className="view-more">Xem tất cả điều khoản</div>
              </div>

              <div className="contract-side">
                <div className="card doc-card">
                  <div className="doc-label">Tài liệu hợp đồng</div>
                  <div className="doc-preview">PDF</div>
                  <div className="doc-actions">
                    <button className="btn outline">Tải hợp đồng (PDF)</button>
                    <button className="btn primary">Xem trước</button>
                  </div>
                </div>

                <div className="card history-card">
                  <div className="section-title">Lịch sử gia hạn / thay đổi</div>
                  {contract.changes && contract.changes.length > 0 ? (
                    <ul className="change-list">
                      {contract.changes.map((item, index) => (
                        <li key={index}>
                          <div>{item.date || item.changed_at || '---'}</div>
                          <div>{item.note || item.description}</div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="no-changes">Chưa có lịch sử gia hạn hoặc thay đổi hợp đồng.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="contract-note">Lưu ý: Nếu bạn có nhu cầu gia hạn hợp đồng, vui lòng gửi yêu cầu trước 15 ngày khi hợp đồng hết hạn.</div>
          </>
        )}
      </div>
    </div>
  );
}
