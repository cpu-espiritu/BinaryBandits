import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import {supabase} from './lib/supabase';
import { useAuth } from './contexts/AuthContext'

import './App.css'
import Navbar from './components/Navbar'
import Map from './pages/Map'
import Report from './pages/Reports'
import UserProfile from './pages/UserProfile'
import Moderation from './pages/Moderation'
import Notification from './pages/Notification'
import LogIn from './pages/LogIn'
import SignUp from './pages/SignUp'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  if (loading) return null          // wait for session check
  if (!user)   return <Navigate to="/logIn" replace />
  return children
}

function App() {

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Navbar />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Routes>
          <Route path="/" />
          <Route path='/logIn' element={<LogIn />} />
          <Route path='/signUp' element={<SignUp />} />

          <Route path="/map" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Map />
              </div>
            </ProtectedRoute>
          } />

          <Route path="/userProfile" element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          } />

          <Route path="/report" element={
            <ProtectedRoute>
              <Report />
            </ProtectedRoute>
          } />

          <Route path="/moderation" element={
            <ProtectedRoute>
              <Moderation />
            </ProtectedRoute>
          } />

          <Route path="/notification" element={
            <ProtectedRoute>
              <Notification />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </div>
  )
}

export default App
