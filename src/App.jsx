import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Map from './pages/Map';
import Reports from './pages/Reports';
import UserProfile from './pages/UserProfile';
import Moderation from './pages/Moderation';
import SignOut from './pages/signout';
import Notification from './pages/Notification';

import Navbar from './components/Navbar';

function Home() {

  return (
    <div>hello</div>
  )
}

function App() {


  return (

    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/map" element={<Map />} />
      <Route path="/userProfile" element={<UserProfile />} />
      <Route path="/report" element={<Report />} />

    </Routes>

  )
}

export default App
