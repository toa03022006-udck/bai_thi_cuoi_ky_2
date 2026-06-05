import axios from 'axios';

const apiHost = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';
const baseURL = apiHost.endsWith('/api') ? apiHost : `${apiHost}/api`;

const API = axios.create({
    baseURL
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export const loginAPI = async (credentials) => {
    const response = await API.post('/auth/login', credentials);
    return response.data;
};

export const signUpAPI = async (payload) => {
    const response = await API.post('/auth/register', payload);
    return response.data;
};

export const getStudentsAPI = async () => {
    const response = await API.get('/students');
    return response.data;
};

export const getMyStudentInfoAPI = async () => {
    const response = await API.get('/students/me');
    return response.data;
};

export const updateProfileAPI = async (payload) => {
    const response = await API.put('/students/me', payload);
    return response.data;
};

export const createStudentAPI = async (student) => {
    const response = await API.post('/students', student);
    return response.data;
};

export const updateStudentAPI = async (id, student) => {
    const response = await API.put(`/students/${id}`, student);
    return response.data;
};

export const deleteStudentAPI = async (id) => {
    const response = await API.delete(`/students/${id}`);
    return response.data;
};

export const getRoomsAPI = async () => {
    const response = await API.get('/rooms');
    return response.data;
};

export const getRoomByIdAPI = async (id) => {
    const response = await API.get(`/rooms/${id}`);
    return response.data;
};

export const createRoomAPI = async (room) => {
    const response = await API.post('/rooms', room);
    return response.data;
};

export const updateRoomAPI = async (id, room) => {
    const response = await API.put(`/rooms/${id}`, room);
    return response.data;
};

export const deleteRoomAPI = async (id) => {
    const response = await API.delete(`/rooms/${id}`);
    return response.data;
};

export const getContractsAPI = async () => {
    const response = await API.get('/contracts');
    return response.data;
};

export const getMyContractsAPI = async () => {
    const response = await API.get('/contracts/me');
    return response.data;
};

export const createContractAPI = async (payload) => {
    const response = await API.post('/contracts', payload);
    return response.data;
};

export const updateContractAPI = async (id, payload) => {
    const response = await API.put(`/contracts/${id}`, payload);
    return response.data;
};

export const deleteContractAPI = async (id) => {
    const response = await API.delete(`/contracts/${id}`);
    return response.data;
};

export const getBillsAPI = async () => {
    const response = await API.get('/bills');
    return response.data;
};

export const getBillsByRoomAPI = async (roomId) => {
    const response = await API.get(`/bills/room/${roomId}`);
    return response.data;
};

export const createBillAPI = async (payload) => {
    const response = await API.post('/bills', payload);
    return response.data;
};

export const updateBillAPI = async (id, payload) => {
    const response = await API.put(`/bills/${id}`, payload);
    return response.data;
};

export const deleteBillAPI = async (id) => {
    const response = await API.delete(`/bills/${id}`);
    return response.data;
};

export const getRepairsAPI = async () => {
    const response = await API.get('/repairs');
    return response.data;
};

export const createRepairAPI = async (payload) => {
    const response = await API.post('/repairs', payload);
    return response.data;
};

export const updateRepairAPI = async (id, payload) => {
    const response = await API.put(`/repairs/${id}`, payload);
    return response.data;
};

export const deleteRepairAPI = async (id) => {
    const response = await API.delete(`/repairs/${id}`);
    return response.data;
};

export const getRegistrationsAPI = async () => {
    const response = await API.get('/registrations');
    return response.data;
};

export const getMyRegistrationsAPI = async () => {
    const response = await API.get('/registrations/me');
    return response.data;
};

export const createRegistrationAPI = async (payload) => {
    const response = await API.post('/registrations', payload);
    return response.data;
};

export const updateRegistrationStatusAPI = async (id, status) => {
    const response = await API.patch(`/registrations/${id}/status`, { status });
    return response.data;
};

export const deleteRegistrationAPI = async (id) => {
    const response = await API.delete(`/registrations/${id}`);
    return response.data;
};

export const getNotificationsAPI = async () => {
    const response = await API.get('/notifications');
    return response.data;
};

export const createNotificationAPI = async (payload) => {
    const response = await API.post('/notifications', payload);
    return response.data;
};

export const updateNotificationAPI = async (id, payload) => {
    const response = await API.put(`/notifications/${id}`, payload);
    return response.data;
};

export const deleteNotificationAPI = async (id) => {
    const response = await API.delete(`/notifications/${id}`);
    return response.data;
};

export const getUtilitiesAPI = async () => {
    const response = await API.get('/utilities');
    return response.data;
};

export const getUtilitiesByRoomAPI = async (roomId) => {
    const response = await API.get(`/utilities/room/${roomId}`);
    return response.data;
};

export const createUtilityAPI = async (payload) => {
    const response = await API.post('/utilities', payload);
    return response.data;
};

export const updateUtilityAPI = async (id, payload) => {
    const response = await API.put(`/utilities/${id}`, payload);
    return response.data;
};

export const deleteUtilityAPI = async (id) => {
    const response = await API.delete(`/utilities/${id}`);
    return response.data;
};

export const getAccountsAPI = async () => {
    const response = await API.get('/accounts');
    return response.data;
};

export const createAccountAPI = async (payload) => {
    const response = await API.post('/accounts', payload);
    return response.data;
};

export const updateAccountAPI = async (id, payload) => {
    const response = await API.put(`/accounts/${id}`, payload);
    return response.data;
};

export const deleteAccountAPI = async (id) => {
    const response = await API.delete(`/accounts/${id}`);
    return response.data;
};

export const getReportAPI = async () => {
    const response = await API.get('/reports');
    return response.data;
};

// Move-out requests
export const createMoveOutRequestAPI = async (payload) => {
    const response = await API.post('/requests/move-out', payload);
    return response.data;
};

export const getMoveOutRequestsAPI = async () => {
    const response = await API.get('/requests/move-out');
    return response.data;
};

export const getMoveOutRequestsByStudentAPI = async (studentId) => {
    const response = await API.get(`/requests/move-out/student/${studentId}`);
    return response.data;
};

export const updateMoveOutRequestAPI = async (id, payload) => {
    const response = await API.put(`/requests/move-out/${id}`, payload);
    return response.data;
};

// Room-change requests
export const createRoomChangeRequestAPI = async (payload) => {
    const response = await API.post('/requests/room-change', payload);
    return response.data;
};

export const getRoomChangeRequestsAPI = async () => {
    const response = await API.get('/requests/room-change');
    return response.data;
};

export const getRoomChangeRequestsByStudentAPI = async (studentId) => {
    const response = await API.get(`/requests/room-change/student/${studentId}`);
    return response.data;
};

export const updateRoomChangeRequestAPI = async (id, payload) => {
    const response = await API.put(`/requests/room-change/${id}`, payload);
    return response.data;
};

// Feedback
export const createFeedbackAPI = async (payload) => {
    const response = await API.post('/requests/feedback', payload);
    return response.data;
};

export const getFeedbackAPI = async () => {
    const response = await API.get('/requests/feedback');
    return response.data;
};

export const getFeedbackByStudentAPI = async (studentId) => {
    const response = await API.get(`/requests/feedback/student/${studentId}`);
    return response.data;
};

export const updateFeedbackAPI = async (id, payload) => {
    const response = await API.put(`/requests/feedback/${id}`, payload);
    return response.data;
};
