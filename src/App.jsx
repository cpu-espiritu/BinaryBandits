import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import {supabase} from './lib/supabase';
import { useAuth } from './contexts/AuthContext'

import './App.css'
import Map from './pages/Map'
import Report from './pages/Reports'
import UserProfile from './pages/UserProfile'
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

    <Routes>
      <Route path="/" />
      <Route path='/logIn' element={<LogIn />} />
      <Route path='/signUp' element={<SignUp />} />

      <Route path="/map" element={
        <ProtectedRoute>
          <Map />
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
    </Routes>

  )
}

export default App
