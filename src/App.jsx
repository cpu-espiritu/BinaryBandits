import { useState } from 'react'

import './App.css'
import Map from './pages/Map'
import Report from './pages/Reports'
import UserProfile from './pages/UserProfile'
import { Routes, Route } from "react-router-dom";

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
