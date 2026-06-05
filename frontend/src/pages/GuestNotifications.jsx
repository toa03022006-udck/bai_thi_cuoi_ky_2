import React, { useEffect, useMemo, useState } from 'react';
import { getNotificationsAPI } from '../services/api';

export default function GuestNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('Tất cả');

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);
      try {
        const data = await getNotificationsAPI();
        setNotifications(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };
    loadNotifications();
  }, []);

  const enrichedNotifications = useMemo(() => {
    return notifications.map((item, index) => {
      const text = `${item.title || ''} ${item.body || item.content || ''}`.toLowerCase();
      const category = /phí|hóa đơn|thu|tiền|tài chính/.test(text)
        ? 'Thông báo tài chính'
        : /wifi|điện|nước|sửa chữa|bảo trì|kỹ thuật/.test(text)
        ? 'Thông báo kỹ thuật'
        : 'Thông báo chung';
      const isRead = item.is_read === true || (item.is_read === undefined && index >= 3);
      return { ...item, category, isRead };
    });
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return enrichedNotifications.filter((item) => {
      const matchesCategory = category === 'Tất cả' || item.category === category;
      const query = `${item.title || ''} ${item.body || item.content || ''}`.toLowerCase();
      const matchesSearch = searchTerm ? query.includes(searchTerm.toLowerCase()) : true;
      return matchesCategory && matchesSearch;
    });
  }, [category, enrichedNotifications, searchTerm]);

  const total = notifications.length;
  const unread = enrichedNotifications.filter((item) => !item.isRead).length;
  const read = total - unread;

  const categories = [
    { label: 'Tất cả', count: total },
    { label: 'Thông báo chung', count: enrichedNotifications.filter((item) => item.category === 'Thông báo chung').length },
    { label: 'Thông báo tài chính', count: enrichedNotifications.filter((item) => item.category === 'Thông báo tài chính').length },
    { label: 'Thông báo kỹ thuật', count: enrichedNotifications.filter((item) => item.category === 'Thông báo kỹ thuật').length },
    { label: 'Thông báo khác', count: enrichedNotifications.filter((item) => item.category === 'Thông báo khác').length },
  ];

  const formatDate = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div className="notif-page">
      <div className="notif-shell">
        <div className="notif-header">
          <div>
            <h2 className="notif-title">Thông báo</h2>
            <div className="notif-breadcrumbs">
              <span>Trang chủ</span>
              <span>Thông báo</span>
              <span>Tất cả thông báo</span>
            </div>
          </div>

          <div className="notif-actions">
            <input
              type="search"
              placeholder="Tìm kiếm thông báo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button onClick={() => setSearchTerm('')}>Làm mới</button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-left">
              <div className="stat-label">Tổng thông báo</div>
              <div className="stat-value">{total}</div>
              <div className="stat-note">Tổng số thông báo mới và cũ</div>
            </div>
            <div className="stat-icon">📢</div>
          </div>
          <div className="stat-card">
            <div className="stat-left">
              <div className="stat-label">Chưa đọc</div>
              <div className="stat-value">{unread}</div>
              <div className="stat-note">Thông báo cần bạn xem</div>
            </div>
            <div className="stat-icon">🔔</div>
          </div>
          <div className="stat-card">
            <div className="stat-left">
              <div className="stat-label">Đã đọc</div>
              <div className="stat-value">{read}</div>
              <div className="stat-note">Thông báo đã mở</div>
            </div>
            <div className="stat-icon">✅</div>
          </div>
        </div>

        <div className="notif-layout">
          <div className="notif-main">
            <div className="notif-panel">
              <div className="panel-header">
                <div>
                  <h3 className="panel-title">Danh sách thông báo</h3>
                  <p className="panel-subtitle">Hiển thị {filteredNotifications.length} trong {total} thông báo</p>
                </div>
                <div className="filter-row">
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {categories.map((item) => (
                      <option key={item.label} value={item.label}>{item.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="notif-list">
                {loading && <div className="notif-item">Đang tải thông báo...</div>}
                {!loading && filteredNotifications.length === 0 && (
                  <div className="notif-item">Không có thông báo phù hợp.</div>
                )}
                {!loading && filteredNotifications.map((note) => (
                  <div key={note.id} className={`notif-item ${note.isRead ? '' : 'unread'}`}>
                    <div className="notif-item-icon">📄</div>
                    <div className="notif-item-body">
                      <h4 className="notif-item-title">{note.title || 'Thông báo mới'}</h4>
                      <p className="notif-item-text">{note.body || note.content || 'Nội dung thông báo đang được cập nhật.'}</p>
                      <div className="notif-item-meta">
                        <span>{formatDate(note.created_at)}</span>
                        <span>{note.category}</span>
                      </div>
                    </div>
                    {!note.isRead && <div className="badge">Mới</div>}
                  </div>
                ))}
              </div>

              <div className="page-footer">
                <span>{filteredNotifications.length === 0 ? '0 thông báo' : `Hiển thị ${filteredNotifications.length} thông báo`}</span>
                <span>Gợi ý: Kiểm tra kỹ trước khi đóng trang.</span>
              </div>
            </div>
          </div>

          <aside className="notif-sidebar">
            <div className="sidebar-card">
              <h3>Danh mục thông báo</h3>
              <ul className="category-list">
                {categories.map((item) => (
                  <li
                    key={item.label}
                    className={`category-item ${category === item.label ? 'active' : ''}`}
                    onClick={() => setCategory(item.label)}
                  >
                    <span>{item.label}</span>
                    <span>{item.count}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sidebar-card">
              <h3>Thao tác nhanh</h3>
              <div className="quick-actions">
                <button onClick={() => { setSearchTerm(''); setCategory('Tất cả'); }}>Xóa bộ lọc</button>
                <button onClick={() => window.location.reload()}>Tải lại</button>
              </div>
              <p className="sidebar-note">Các thông báo quan trọng sẽ được gửi đến email và hiển thị trên trang này.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
