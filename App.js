import React from 'react';
import './App.css';
import { Routes, Route } from 'react-router-dom';

// Import Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Import Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
// We need to create the SignUpPage
import SignUpPage from './pages/SignUpPage';
import ChatPage from './pages/ChatPage';
import UserInfoPage from './pages/UserInfoPage'; 

//... (keep all the imports at the top)

function App() {
  return (
    // Add this div below
    <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/user-info" element={<UserInfoPage />} /> {/* <-- ADD ROUTE */}
            
          </Routes>
        </main>
        <Footer />
    </div> // And close it here
  );
}

export default App;