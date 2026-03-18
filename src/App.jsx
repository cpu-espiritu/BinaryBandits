import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Map from './pages/Map';
import Reports from './pages/Reports';
import UserProfile from './pages/UserProfile';
import Moderation from './pages/Moderation';
import SignOut from './pages/signout';
import Notification from './pages/Notification';

import Navbar from './components/Navbar';

export default function App() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      <Navbar />

      <main
        style={{
          flex: 1,
          minHeight: 0,
          paddingTop: 64,
          boxSizing: 'border-box',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Routes>
          {/* Default route -> Map */}
          <Route path="/" element={<Navigate to="/map" replace />} />

          {/* App routes */}
          <Route path="/report" element={<Reports />} />
          <Route path="/userProfile" element={<UserProfile />} />
          <Route path="/moderation" element={<Moderation />} />
          <Route path="/map" element={<Map />} />
          <Route path="/notification" element={<Notification />} />

          {/* Log out route */}
          <Route path="/sign-out" element={<SignOut />} />

          {/* 404 */}
          <Route path="*" element={<div>Page not found</div>} />
        </Routes>
      </main>
    </div>
  );
}
