<<<<<<< HEAD
import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import {supabase} from './lib/supabase';
import { useAuth } from './contexts/AuthContext'

=======
>>>>>>> main
import './App.css'
import Navbar from './components/Navbar'
import Map from './pages/Map'
import Report from './pages/Reports'
import UserProfile from './pages/UserProfile'
<<<<<<< HEAD
import Moderation from './pages/Moderation'
import Notification from './pages/Notification'
import LogIn from './pages/LogIn'
import SignUp from './pages/SignUp'
=======
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
>>>>>>> main

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  if (loading) return null          // wait for session check
  if (!user)   return <Navigate to="/logIn" replace />
  return children
}

function App() {
  const scrollRef = useRef(null);

  // Simple scroll to top effect
  const location = useLocation();
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  return (
<<<<<<< HEAD
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      <Navbar />
      <div 
        ref={scrollRef}
        style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', width: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}
      >
        <Routes>
          <Route path="/" element={<Navigate to="/map" replace />} />
          <Route path='/logIn' element={
            <div style={{ height: '100%', width: '100%' }}>
              <LogIn />
            </div>
          } />
          <Route path='/signUp' element={
            <div style={{ height: '100%', width: '100%' }}>
              <SignUp />
            </div>
          } />

          <Route path="/map" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Map />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/userProfile" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <UserProfile />
              </div>
            </ProtectedRoute>
          } />
=======
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/map" element={<Map />} />
        <Route path="/userProfile" element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        } />
        <Route path="/report" element={<Report />} />

      </Routes>
    </AuthProvider>
>>>>>>> main

          <Route path="/report" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Report />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/moderation" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Moderation />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/notification" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Notification />
              </div>
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </div>
  )
}

export default App
