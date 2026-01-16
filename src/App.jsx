import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useUserStore } from './store';
import { connectSocket, disconnectSocket } from './services/socket';
import { verifyToken } from './services/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CVPage from './pages/CVPage';
import CompanyList from './pages/CompanyList';
import CompanyProfile from './pages/CompanyProfile';
import JobDetail from './pages/JobDetail';
import ApplicationStatus from './components/ApplicationStatus';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import JobSearch from './pages/JobSearch';
import JobPostForm from './pages/JobPostForm';
import JobManager from './pages/JobManager';
import ProtectedRoute from './components/ProtectedRoute';
import NotificationBell from './components/NotificationBell';

const App = () => {
  const { user, setUser } = useUserStore();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token && !user) {
        try {
          const response = await verifyToken();
          setUser(response.data.user);
        } catch (error) {
          console.error('Token verification failed:', error);
          localStorage.removeItem('token');
        }
      }
    };

    checkAuth();
  }, [setUser, user]);

  useEffect(() => {
    if (user) {
      connectSocket(user.id);
    } else {
      disconnectSocket();
    }
  }, [user]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar>
        {user && <NotificationBell />}
      </Navbar>
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cv/new" element={
            <ProtectedRoute requiredRole="candidate">
              <CVPage mode="create" />
            </ProtectedRoute>
          } />
          <Route path="/cv/:cvId" element={
            <ProtectedRoute requiredRole="candidate">
              <CVPage mode="edit" />
            </ProtectedRoute>
          } />
          <Route path="/cv-manager" element={
            <ProtectedRoute requiredRole="candidate">
              <CVPage mode="manage" />
            </ProtectedRoute>
          } />
          <Route path="/companies" element={<CompanyList />} />
          <Route path="/companies/:id" element={<CompanyProfile />} />
          <Route path="/jobs" element={<JobSearch />} />
          <Route path="/jobs/new" element={
            <ProtectedRoute requiredRole="recruiter">
              <JobPostForm />
            </ProtectedRoute>
          } />
          <Route path="/jobs/:id/edit" element={
            <ProtectedRoute requiredRole="recruiter">
              <JobPostForm />
            </ProtectedRoute>
          } />
          <Route path="/jobs/manage" element={
            <ProtectedRoute requiredRole="recruiter">
              <JobManager />
            </ProtectedRoute>
          } />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/applications" element={
            <ProtectedRoute requiredRole="candidate">
              <ApplicationStatus />
            </ProtectedRoute>
          } />
          <Route path="/recruiter/applications" element={
            <ProtectedRoute requiredRole="recruiter">
              <ApplicationStatus isRecruiter={true} />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
};

export default App; 