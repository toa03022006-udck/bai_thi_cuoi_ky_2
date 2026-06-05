import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import GuestHome from './pages/GuestHome';
import GuestRegistration from './pages/GuestRegistration';
import GuestSignup from './pages/GuestSignup';
import GuestDashboard from './pages/GuestDashboard';
import GuestRoomDetail from './pages/GuestRoomDetail';
import GuestLayout from './pages/GuestLayout';
import GuestRooms from './pages/GuestRooms';
import GuestRegistrationHistory from './pages/GuestRegistrationHistory';
import GuestContracts from './pages/GuestContracts';
import GuestPayments from './pages/GuestPayments';
// GuestNotifications page removed per request
// GuestFeedback removed per request
import GuestProfile from './pages/GuestProfile';
import NotFound from './pages/NotFound';
import AdminLayout from './pages/AdminLayout';
import LoginSelector from './pages/LoginSelector';
import StudentManagement from './pages/StudentManagement';
import RoomManagement from './pages/RoomManagement';
import RegistrationManagement from './pages/RegistrationManagement';
import ContractManagement from './pages/ContractManagement';
import InvoiceManagement from './pages/InvoiceManagement';
import AdminRequests from './pages/AdminRequests';

function Header({ isAuthenticated, isAdmin, user, onLogout }) {
    const location = useLocation();
    const isHomePage = location.pathname === '/';
    const isAdminPage = location.pathname.startsWith('/admin');
    const userName = user?.name || user?.fullname || user?.username || 'Admin';

    return (
        <header className="app-header">
            <Link to="/" className="brand">KTX UDCK</Link>
            {isHomePage && !isAuthenticated ? null : !isHomePage && (
                <div className="nav">
                    {isAuthenticated ? (
                        isAdmin && isAdminPage ? (
                            <span style={{ fontWeight: 600 }}>{userName}</span>
                        ) : isAdmin ? (
                            <Link to="/admin">Admin</Link>
                        ) : (
                            <Link to="/student">Sinh viên</Link>
                        )
                    ) : (
                        <>
                            <Link to="/login">Đăng nhập</Link>
                            <Link to="/signup">Đăng ký</Link>
                        </>
                    )}
                </div>
            )}
        </header>
    );
}

function AppRoutes({ token, user, setToken, setUser }) {
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken('');
        setUser(null);
    };

    const isAuthenticated = Boolean(token);
    const isAdmin = user?.role === 'admin';
    const isStudentPage = location.pathname.startsWith('/student');
    const hideHeader = isAuthenticated && !isAdmin && isStudentPage || location.pathname.startsWith('/admin') || location.pathname.startsWith('/login') || location.pathname === '/signup' || location.pathname === '/register';

    return (
        <>
            {!hideHeader && <Header isAuthenticated={isAuthenticated} isAdmin={isAdmin} user={user} onLogout={handleLogout} />}
            <Routes>
                <Route path="/" element={isAuthenticated ? (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/student" replace />) : <GuestHome />} />
                <Route path="/student" element={isAuthenticated && !isAdmin ? <GuestLayout user={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}>
                    <Route index element={<GuestDashboard user={user} onLogout={handleLogout} />} />
                    <Route path="rooms" element={<GuestRooms />} />
                    <Route path="rooms/:id" element={<GuestRoomDetail />} />
                    <Route path="registration" element={<GuestRegistration />} />
                        <Route path="registration/history" element={<GuestRegistrationHistory />} />
                    <Route path="contracts" element={<GuestContracts />} />
                    <Route path="payments" element={<GuestPayments />} />
                    {/* notifications page removed */}
                    {/* feedback route removed */}
                    <Route path="profile" element={<GuestProfile />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
                <Route path="/login" element={isAuthenticated ? (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/student" replace />) : <LoginSelector />} />
                <Route path="/login/student" element={isAuthenticated ? (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/student" replace />) : <Login setToken={setToken} setUser={setUser} role="student" />} />
                <Route path="/login/admin" element={isAuthenticated ? (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/student" replace />) : <Login setToken={setToken} setUser={setUser} role="admin" />} />
                <Route path="/signup" element={isAuthenticated ? (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/student" replace />) : <GuestSignup />} />
                <Route path="/register" element={isAuthenticated ? (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/student" replace />) : <GuestRegistration />} />
                <Route path="/admin" element={isAuthenticated && isAdmin ? <AdminLayout onLogout={handleLogout} /> : <Navigate to="/login" replace />}>
                    <Route index element={<Dashboard />} />
                    <Route path="students" element={<StudentManagement />} />
                    <Route path="rooms" element={<RoomManagement />} />
                    <Route path="payments" element={<InvoiceManagement />} />
                    <Route path="registrations" element={<RegistrationManagement />} />
                    <Route path="contracts" element={<ContractManagement />} />
                    <Route path="requests" element={<AdminRequests />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
                <Route path="*" element={<NotFound />} />
            </Routes>
        </>
    );
}

export default function App() {
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('user');
        return stored ? JSON.parse(stored) : null;
    });

    return (
        <BrowserRouter>
            <AppRoutes token={token} user={user} setToken={setToken} setUser={setUser} />
        </BrowserRouter>
    );
}
