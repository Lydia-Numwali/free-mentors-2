import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MentorList from './pages/MentorList';
import MentorDetail from './pages/MentorDetail';
import UserOverview from './pages/UserOverview';
import MySessions from './pages/MySessions';
import MentorOverview from './pages/MentorOverview';
import SessionRequests from './pages/SessionRequests';
import AdminOverview from './pages/AdminOverview';
import ManageUsers from './pages/ManageUsers';
import MyReviews from './pages/MyReviews';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const getDashboardRedirect = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/dashboard/admin';
      case 'MENTOR': return '/dashboard/mentor';
      default: return '/dashboard/user';
    }
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to={getDashboardRedirect()} /> : <Login />} />
        <Route path="/signup" element={isAuthenticated ? <Navigate to={getDashboardRedirect()} /> : <Signup />} />
        <Route path="/mentors" element={<MentorList />} />
        <Route path="/mentors/:id" element={<MentorDetail />} />
      </Route>

      {/* Protected Dashboard Routes */}
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Navigate to={getDashboardRedirect()} />} />
        
        {/* User Routes */}
        <Route path="/dashboard/user" element={<UserOverview />} />
        <Route path="/dashboard/user/sessions" element={<MySessions />} />
        
        {/* Mentor Routes */}
        <Route path="/dashboard/mentor" element={
          <ProtectedRoute roles={['MENTOR', 'ADMIN']}><MentorOverview /></ProtectedRoute>
        } />
        <Route path="/dashboard/mentor/requests" element={
          <ProtectedRoute roles={['MENTOR', 'ADMIN']}><SessionRequests /></ProtectedRoute>
        } />
        <Route path="/dashboard/mentor/reviews" element={
          <ProtectedRoute roles={['MENTOR', 'ADMIN']}><MyReviews /></ProtectedRoute>
        } />
        
        {/* Admin Routes */}
        <Route path="/dashboard/admin" element={
          <ProtectedRoute roles={['ADMIN']}><AdminOverview /></ProtectedRoute>
        } />
        <Route path="/dashboard/admin/users" element={
          <ProtectedRoute roles={['ADMIN']}><ManageUsers /></ProtectedRoute>
        } />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
