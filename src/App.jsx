import { useState } from 'react'
import './App.css'
import Map from './pages/Map'
import Report from './pages/Reports'
import UserProfile from './pages/UserProfile'
import { Routes, Route, useNavigate } from "react-router-dom";

function Home() {
  return (
    <div>hello</div>
  )
}

function ReportWrapper() {
  const navigate = useNavigate();
  return <Report onBack={() => navigate("/")} />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/map" element={<Map />} />
      <Route path="/userProfile" element={<UserProfile />} />
      <Route path="/report" element={<ReportWrapper />} />
    </Routes>
  )
}

export default App