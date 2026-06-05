import React, { useEffect, useMemo, useState } from 'react';
import { createFeedbackAPI, getFeedbackAPI, getFeedbackByStudentAPI } from '../services/api';

export default function GuestFeedback() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('list');
  const [filter, setFilter] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({ category: 'Phòng', title: '', content: '' });
  const [statusMessage, setStatusMessage] = useState(null);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  }, []);

  const studentId = user?.studentId;

  const loadFeedback = async () => {
    setLoading(true);
    try {
      const feedback = studentId
        ? await getFeedbackByStudentAPI(studentId)
        : await getFeedbackAPI();
      setFeedbackList(feedback || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeedback();
  }, [studentId]);

  const statusCounts = useMemo(() => {
    const counts = { total: 0, 'Chưa xử lý': 0, 'Đang xử lý': 0, 'Đã xử lý': 0, Khác: 0 };
    feedbackList.forEach((item) => {
      const status = item.status || 'Chưa xử lý';
      counts.total += 1;
      if (counts[status] !== undefined) {
        counts[status] += 1;
      } else {
        counts.Khác += 1;
      }
    });
    return counts;
  }, [feedbackList]);

  const filteredFeedback = useMemo(() => {
    return feedbackList.filter((item) => {
      if (filter !== 'Tất cả' && (item.status || 'Chưa xử lý') !== filter) {
        return false;
      }
      const query = search.trim().toLowerCase();
      if (!query) return true;
      return [item.title, item.content, item.category, item.status]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [feedbackList, filter, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!studentId) {
      setStatusMessage({ type: 'error', text: 'Không có thông tin sinh viên. Vui lòng đăng nhập lại.' });
      return;
    }

    try {
      await createFeedbackAPI({ studentId, ...formData });
      setStatusMessage({ type: 'success', text: 'Góp ý phản ánh đã được gửi thành công.' });
      setFormData({ category: 'Phòng', title: '', content: '' });
      loadFeedback();
      setActiveTab('list');
    } catch (error) {
      console.error(error);
      setStatusMessage({ type: 'error', text: 'Gửi góp ý thất bại. Vui lòng thử lại.' });
    }
  };

  const statusClass = (status) => {
    const normalized = String(status || 'Chưa xử lý').toLowerCase().replace(/\s+/g, '-');
    return `status ${normalized}`;
  };

  return (
    <div className="feedback-page">
      <div className="feedback-shell">
        <div className="feedback-head">
          <div>
            <h1>Góp ý / Phản ánh</h1>
            <p className="page-subtitle">
              Gửi phản ánh nhanh chóng đến ban quản lý ký túc xá và xem lại lịch sử xử lý ngay trong tài khoản của bạn.
            </p>
          </div>
          <div className="feedback-actions">
            <button
              type="button"
              className={activeTab === 'list' ? 'tab-button active' : 'tab-button'}
              onClick={() => setActiveTab('list')}
            >
              Danh sách phản ánh
            </button>
            <button
              type="button"
              className={activeTab === 'create' ? 'tab-button active' : 'tab-button'}
              onClick={() => setActiveTab('create')}
            >
              Tạo phản ánh mới
            </button>
          </div>
        </div>

        <div className="feedback-cards">
          <div className="feedback-card">
            <div className="card-label">Tổng phản ánh</div>
            <div className="card-value">{statusCounts.total}</div>
            <div className="card-desc">Tất cả phản ánh của bạn</div>
          </div>
          <div className="feedback-card">
            <div className="card-label">Chưa xử lý</div>
            <div className="card-value">{statusCounts['Chưa xử lý']}</div>
            <div className="card-desc">Chờ ban quản lý tiếp nhận</div>
          </div>
          <div className="feedback-card">
            <div className="card-label">Đang xử lý</div>
            <div className="card-value">{statusCounts['Đang xử lý']}</div>
            <div className="card-desc">Ban quản lý đang giải quyết</div>
          </div>
          <div className="feedback-card">
            <div className="card-label">Đã xử lý</div>
            <div className="card-value">{statusCounts['Đã xử lý']}</div>
            <div className="card-desc">Phản ánh đã hoàn tất</div>
          </div>
        </div>

        <div className="feedback-panel">
          <div className="feedback-list">
            <div className="feedback-list-header">
              <div>
                <h2>Danh sách phản ánh</h2>
                <p>Ngắm qua lịch sử và tình trạng phản ánh đã gửi.</p>
              </div>
              <div className="feedback-search">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo tiêu đề, nội dung hoặc loại"
                />
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="Tất cả">Tất cả trạng thái</option>
                  <option value="Chưa xử lý">Chưa xử lý</option>
                  <option value="Đang xử lý">Đang xử lý</option>
                  <option value="Đã xử lý">Đã xử lý</option>
                </select>
              </div>
            </div>

            <div className="feedback-table-wrap">
              <table className="feedback-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Tiêu đề</th>
                    <th>Loại</th>
                    <th>Trạng thái</th>
                    <th>Ngày gửi</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="empty-state">Đang tải dữ liệu...</td>
                    </tr>
                  ) : filteredFeedback.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-state">Không tìm thấy phản ánh nào.</td>
                    </tr>
                  ) : (
                    filteredFeedback.map((item, index) => (
                      <tr key={item.id || index}>
                        <td>{index + 1}</td>
                        <td>{item.title || 'Không có tiêu đề'}</td>
                        <td>{item.category || 'Khác'}</td>
                        <td><span className={statusClass(item.status)}>{item.status || 'Chưa xử lý'}</span></td>
                        <td>{item.created_at || item.createdAt ? new Date(item.created_at || item.createdAt).toLocaleString() : '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="feedback-form-card">
            <div className="form-header">
              <h2>Tạo phản ánh mới</h2>
              <p>Gửi thông tin chi tiết để ban quản lý xử lý nhanh hơn.</p>
            </div>
            {statusMessage && (
              <div className={statusMessage.type === 'success' ? 'form-alert success' : 'form-alert error'}>
                {statusMessage.text}
              </div>
            )}
            <form className="feedback-form" onSubmit={handleSubmit}>
              <label>
                Loại phản ánh
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option>Phòng</option>
                  <option>Dịch vụ</option>
                  <option>Khác</option>
                </select>
              </label>
              <label>
                Tiêu đề
                <input
                  type="text"
                  placeholder="Nhập tiêu đề"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </label>
              <label>
                Nội dung phản ánh
                <textarea
                  rows="6"
                  placeholder="Mô tả chi tiết vấn đề bạn gặp phải"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                />
              </label>
              <button type="submit" className="submit-btn">Gửi phản ánh</button>
            </form>

            <div className="support-card">
              <div className="support-icon">📞</div>
              <div>
                <div className="support-title">Hỗ trợ khẩn cấp</div>
                <div className="support-text">Nếu bạn cần hỗ trợ gấp, hãy liên hệ trực tiếp ban quản lý ký túc xá.</div>
                <div className="support-number">Hotline: 1900 0123</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
