import { useEffect, useRef } from 'react'
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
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
import ModMap from './pages/modMap'

function AuthLoadingScreen() {
  return (
    <div style={{
      height: '100%',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.95rem',
      color: '#94a3b8'
    }}>
      Checking session...
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return children
}

function ModeratorRoute({ children }) {
  const { user, loading, roleLoading, isModerator } = useAuth()
  if (loading || roleLoading) return <AuthLoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  if (!isModerator) return <Navigate to="/map" replace />
  return children
}

function App() {
  const scrollRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    const pageTitles = {
      '/login':        'Log In',
      '/signUp':       'Sign Up',
      '/map':          'Campus Map',
      '/userProfile':  'User Profile',
      '/report':       'New Report',
      '/moderation':   'Moderation',
      '/moderatorMap': 'Moderator Map',
      '/notification': 'Notifications',
    };
    document.title = (pageTitles[location.pathname] || 'Campus Map') + ' | AccessMap';
  }, [location.pathname]);

  const hideNavbar = location.pathname === '/login' || location.pathname === '/signUp';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      {!hideNavbar && <Navbar />}
      <main
        id="main-content"
        ref={scrollRef}
        tabIndex={-1}
        style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', width: '100%', display: 'flex', flexDirection: 'column', position: 'relative', outline: 'none' }}
      >
        <Routes>
          <Route path="/" element={<Navigate to="/map" replace />} />

          {/* Normalise login URL — support both casings */}
          <Route path='/login' element={
            <div style={{ height: '100%', width: '100%' }}>
              <LogIn />
            </div>
          } />
          <Route path='/logIn' element={<Navigate to="/login" replace />} />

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

          <Route path="/report" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Report />
              </div>
            </ProtectedRoute>
          } />

          {/* Moderator only — redirects non-moderators to /map */}
          <Route path="/moderation" element={
            <ModeratorRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Moderation />
              </div>
            </ModeratorRoute>
          } />

          <Route path="/moderatorMap" element={
            <ModeratorRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <ModMap/>
              </div>
            </ModeratorRoute>
          } />

          <Route path="/notification" element={
            <ProtectedRoute>
              <div style={{ height: '100%', width: '100%' }}>
                <Notification />
              </div>
            </ProtectedRoute>
          } />

          {/* Catch-all — unknown routes go to map */}
          <Route path="*" element={<Navigate to="/map" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App