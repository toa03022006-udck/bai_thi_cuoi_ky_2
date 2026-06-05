import React, { useEffect, useState } from 'react';
import { 
  getMoveOutRequestsAPI, 
  updateMoveOutRequestAPI,
  getRoomChangeRequestsAPI,
  updateRoomChangeRequestAPI,
  getFeedbackAPI,
  updateFeedbackAPI
} from '../services/api';

export default function AdminRequests() {
  const [activeTab, setActiveTab] = useState('moveOut');
  const [moveOutRequests, setMoveOutRequests] = useState([]);
  const [roomChangeRequests, setRoomChangeRequests] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [adminNote, setAdminNote] = useState('');
  const [adminReply, setAdminReply] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const moveOut = await getMoveOutRequestsAPI();
      const roomChange = await getRoomChangeRequestsAPI();
      const feedback = await getFeedbackAPI();
      setMoveOutRequests(moveOut);
      setRoomChangeRequests(roomChange);
      setFeedbackList(feedback);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveMoveOut = async (id) => {
    try {
      await updateMoveOutRequestAPI(id, { status: 'Chấp nhận', adminNote });
      alert('Đã chấp nhận yêu cầu không ở nữa');
      setAdminNote('');
      setSelectedId(null);
      loadData();
    } catch (err) {
      alert('Lỗi khi cập nhật');
    }
  };

  const handleRejectMoveOut = async (id) => {
    try {
      await updateMoveOutRequestAPI(id, { status: 'Từ chối', adminNote });
      alert('Đã từ chối yêu cầu');
      setAdminNote('');
      setSelectedId(null);
      loadData();
    } catch (err) {
      alert('Lỗi khi cập nhật');
    }
  };

  const handleApproveRoomChange = async (id) => {
    try {
      await updateRoomChangeRequestAPI(id, { status: 'Chấp nhận', adminNote });
      alert('Đã chấp nhận yêu cầu đổi phòng');
      setAdminNote('');
      setSelectedId(null);
      loadData();
    } catch (err) {
      alert('Lỗi khi cập nhật');
    }
  };

  const handleRejectRoomChange = async (id) => {
    try {
      await updateRoomChangeRequestAPI(id, { status: 'Từ chối', adminNote });
      alert('Đã từ chối yêu cầu');
      setAdminNote('');
      setSelectedId(null);
      loadData();
    } catch (err) {
      alert('Lỗi khi cập nhật');
    }
  };

  const handleReplyFeedback = async (id) => {
    try {
      await updateFeedbackAPI(id, { status: 'Đã xử lý', adminReply });
      alert('Đã trả lời góp ý');
      setAdminReply('');
      setSelectedId(null);
      loadData();
    } catch (err) {
      alert('Lỗi khi cập nhật');
    }
  };

  const tabStyle = {
    padding: '10px 20px',
    border: 'none',
    background: '#f0f0f0',
    cursor: 'pointer',
    fontWeight: 'bold',
    marginRight: '10px',
    borderRadius: '8px'
  };

  const activeTabStyle = {
    ...tabStyle,
    background: '#0b4a8b',
    color: '#fff'
  };

  return (
    <div style={{ padding: '24px', background: '#f3f6fb', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ color: '#0b4a8b', marginBottom: '24px' }}>Quản lý Yêu cầu từ Sinh viên</h1>

        <div style={{ marginBottom: '24px', display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setActiveTab('moveOut')}
            style={activeTab === 'moveOut' ? activeTabStyle : tabStyle}
          >
            Yêu cầu không ở nữa ({moveOutRequests.filter(r => r.status === 'Chờ duyệt').length})
          </button>
          <button
            onClick={() => setActiveTab('roomChange')}
            style={activeTab === 'roomChange' ? activeTabStyle : tabStyle}
          >
            Yêu cầu đổi phòng ({roomChangeRequests.filter(r => r.status === 'Chờ duyệt').length})
          </button>
          <button
            onClick={() => setActiveTab('feedback')}
            style={activeTab === 'feedback' ? activeTabStyle : tabStyle}
          >
            Góp ý/Phản ánh ({feedbackList.filter(r => r.status !== 'Đã xử lý').length})
          </button>
        </div>

        {/* Move-out Requests */}
        {activeTab === 'moveOut' && (
          <div style={{ display: 'grid', gap: '16px' }}>
            {moveOutRequests.map((req) => (
              <div key={req.id} style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <strong>Yêu cầu #{req.id}</strong>
                  <span style={{ background: req.status === 'Chờ duyệt' ? '#ffc107' : req.status === 'Chấp nhận' ? '#28a745' : '#dc3545', color: '#fff', padding: '4px 12px', borderRadius: '4px' }}>
                    {req.status}
                  </span>
                </div>
                <p><strong>Lý do:</strong> {req.reason}</p>
                <p><strong>Ngày tạo:</strong> {new Date(req.created_at).toLocaleString()}</p>
                
                {req.status === 'Chờ duyệt' && (
                  <div>
                    <textarea
                      placeholder="Ghi chú của admin..."
                      value={selectedId === req.id ? adminNote : ''}
                      onChange={(e) => {
                        setSelectedId(req.id);
                        setAdminNote(e.target.value);
                      }}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', marginTop: '10px', marginBottom: '10px' }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleApproveMoveOut(req.id)}
                        style={{ padding: '8px 16px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        Chấp nhận
                      </button>
                      <button
                        onClick={() => handleRejectMoveOut(req.id)}
                        style={{ padding: '8px 16px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        Từ chối
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {moveOutRequests.length === 0 && <p>Không có yêu cầu nào</p>}
          </div>
        )}

        {/* Room-change Requests */}
        {activeTab === 'roomChange' && (
          <div style={{ display: 'grid', gap: '16px' }}>
            {roomChangeRequests.map((req) => (
              <div key={req.id} style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <strong>Yêu cầu #{req.id}</strong>
                  <span style={{ background: req.status === 'Chờ duyệt' ? '#ffc107' : req.status === 'Chấp nhận' ? '#28a745' : '#dc3545', color: '#fff', padding: '4px 12px', borderRadius: '4px' }}>
                    {req.status}
                  </span>
                </div>
                <p><strong>Phòng hiện tại:</strong> {req.current_room_number || 'Chưa cấp phòng'}</p>
                <p><strong>Lý do:</strong> {req.reason}</p>
                <p><strong>Ngày tạo:</strong> {new Date(req.created_at).toLocaleString()}</p>
                
                {req.status === 'Chờ duyệt' && (
                  <div>
                    <textarea
                      placeholder="Ghi chú của admin..."
                      value={selectedId === req.id ? adminNote : ''}
                      onChange={(e) => {
                        setSelectedId(req.id);
                        setAdminNote(e.target.value);
                      }}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', marginTop: '10px', marginBottom: '10px' }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleApproveRoomChange(req.id)}
                        style={{ padding: '8px 16px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        Chấp nhận
                      </button>
                      <button
                        onClick={() => handleRejectRoomChange(req.id)}
                        style={{ padding: '8px 16px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        Từ chối
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {roomChangeRequests.length === 0 && <p>Không có yêu cầu nào</p>}
          </div>
        )}

        {/* Feedback */}
        {activeTab === 'feedback' && (
          <div style={{ display: 'grid', gap: '16px' }}>
            {feedbackList.map((fb) => (
              <div key={fb.id} style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <strong>{fb.title}</strong>
                  <span style={{ background: fb.status === 'Chưa xem' ? '#dc3545' : fb.status === 'Đã xem' ? '#ffc107' : '#28a745', color: '#fff', padding: '4px 12px', borderRadius: '4px' }}>
                    {fb.status}
                  </span>
                </div>
                <p><strong>Danh mục:</strong> {fb.category}</p>
                <p><strong>Từ:</strong> {fb.full_name}</p>
                <p><strong>Nội dung:</strong> {fb.content}</p>
                <p><strong>Ngày gửi:</strong> {new Date(fb.created_at).toLocaleString()}</p>

                {fb.admin_reply && (
                  <div style={{ background: '#e8f5e9', padding: '10px', borderRadius: '6px', marginTop: '10px' }}>
                    <strong>Trả lời của admin:</strong> {fb.admin_reply}
                  </div>
                )}
                
                {fb.status !== 'Đã xử lý' && (
                  <div>
                    <textarea
                      placeholder="Trả lời cho sinh viên..."
                      value={selectedId === fb.id ? adminReply : ''}
                      onChange={(e) => {
                        setSelectedId(fb.id);
                        setAdminReply(e.target.value);
                      }}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', marginTop: '10px', marginBottom: '10px' }}
                    />
                    <button
                      onClick={() => handleReplyFeedback(fb.id)}
                      style={{ padding: '8px 16px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      Trả lời
                    </button>
                  </div>
                )}
              </div>
            ))}
            {feedbackList.length === 0 && <p>Không có góp ý nào</p>}
          </div>
        )}
      </div>
    </div>
  );
}
