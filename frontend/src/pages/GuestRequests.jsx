import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMoveOutRequestsAPI, getRoomChangeRequestsAPI, getMoveOutRequestsByStudentAPI, getRoomChangeRequestsByStudentAPI, getMyStudentInfoAPI, getMyRegistrationsAPI, getMyContractsAPI } from '../services/api';

export default function GuestRequests() {
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState([]);
  const [q, setQ] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tất cả');
  const [student, setStudent] = useState(null);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [myContracts, setMyContracts] = useState([]);
  const [approvalLoading, setApprovalLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Attempt to load common request types (admin endpoints may return all requests)
        const mv = await getMoveOutRequestsAPI().catch(() => []);
        const rc = await getRoomChangeRequestsAPI().catch(() => []);

        // Normalize items into a common shape for display
        const norm = [];
        (mv || []).forEach(item => {
          norm.push({ id: item.id || item.request_id, code: item.code || `YC-${item.id || 'MV'}`, type: 'Trả phòng', content: item.reason || item.note || item.note || '', created_at: item.created_at || item.createdAt, status: item.status || item.state, feedback: item.feedback || item.admin_feedback || '' });
        });
        (rc || []).forEach(item => {
          norm.push({ id: item.id || item.request_id, code: item.code || `YC-${item.id || 'RC'}`, type: 'Đổi phòng', content: item.reason || item.note || '', created_at: item.created_at || item.createdAt, status: item.status || item.state, feedback: item.feedback || item.admin_feedback || '' });
        });

        // If both endpoints empty, show empty
        setRequests(norm.sort((a,b)=> new Date(b.created_at) - new Date(a.created_at)));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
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

  const filtered = requests.filter(r => {
    if (filterStatus !== 'Tất cả' && r.status !== filterStatus) return false;
    if (q && !(r.code?.toLowerCase().includes(q.toLowerCase()) || r.content?.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  });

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
    <div className="req-page">
      <div className="req-shell">
        <h2 className="req-title">Yêu cầu</h2>

        <div className="req-card-grid">
          <div className="req-card move-out">
            <div className="icon">🧾</div>
            <div className="info">
              <div className="title">Trả phòng</div>
              <div className="desc">Gửi yêu cầu trả phòng và kết thúc hợp đồng.</div>
            </div>
            <Link to="/student/requests/move-out" className="btn small primary">Tạo yêu cầu</Link>
          </div>

          <div className="req-card room-change">
            <div className="icon">🔁</div>
            <div className="info">
              <div className="title">Đổi phòng</div>
              <div className="desc">Gửi yêu cầu đổi sang phòng khác phù hợp hơn.</div>
            </div>
            <Link to="/student/requests/room-change" className="btn small primary">Tạo yêu cầu</Link>
          </div>

          <div className="req-card extension">
            <div className="icon">📅</div>
            <div className="info">
              <div className="title">Gia hạn ở</div>
              <div className="desc">Gửi yêu cầu gia hạn thời gian ở ký túc xá.</div>
            </div>
            <Link to="/student/requests/extension" className="btn small primary">Tạo yêu cầu</Link>
          </div>

          <div className="req-card other">
            <div className="icon">✉️</div>
            <div className="info">
              <div className="title">Yêu cầu khác</div>
              <div className="desc">Các yêu cầu khác liên quan đến dịch vụ ký túc xá.</div>
            </div>
            <Link to="/student/requests/other" className="btn small primary">Tạo yêu cầu</Link>
          </div>
        </div>

        <div className="history card">
          <div className="history-head">
            <h3>Lịch sử yêu cầu</h3>
            <div className="controls">
              <input placeholder="Tìm kiếm mã hoặc nội dung" value={q} onChange={(e)=>setQ(e.target.value)} />
              <select value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)}>
                <option> Tất cả </option>
                <option>Đang xử lý</option>
                <option>Đã duyệt</option>
                <option>Đã từ chối</option>
                <option>Đã hủy</option>
              </select>
            </div>
          </div>

          <table className="history-table">
            <thead>
              <tr>
                <th>Mã yêu cầu</th>
                <th>Loại yêu cầu</th>
                <th>Nội dung</th>
                <th>Ngày gửi</th>
                <th>Trạng thái</th>
                <th>Phản hồi</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan="7">Đang tải...</td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan="7">Không có yêu cầu.</td></tr>}
              {!loading && filtered.map(r => (
                <tr key={r.id}>
                  <td>{r.code}</td>
                  <td>{r.type}</td>
                  <td className="content">{r.content || '-'}</td>
                  <td>{r.created_at ? new Date(r.created_at).toLocaleString() : '-'}</td>
                  <td><span className={`status ${String(r.status).toLowerCase().replace(/\s+/g,'-')}`}>{r.status || 'Chưa cập nhật'}</span></td>
                  <td>{r.feedback || '-'}</td>
                  <td><Link to={`/student/requests/${r.id}`} className="btn small outline">Xem chi tiết</Link></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="history-note">Lưu ý: Vui lòng theo dõi trạng thái yêu cầu thường xuyên. Chúng tôi sẽ thông báo kết quả qua thông báo hệ thống và email của bạn.</div>
        </div>
      </div>
    </div>
  );
}
