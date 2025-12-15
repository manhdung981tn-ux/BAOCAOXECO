import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import PosDemoPage from './pages/PosDemoPage';
import ChatPage from './pages/ChatPage';
import ReportPage from './pages/ReportPage';
import InventoryPage from './pages/InventoryPage';

const App: React.FC = () => {
  return (
    <Router>
      <div className="flex bg-slate-50 min-h-screen font-sans">
        <Sidebar />
        {/* Adjusted margins: ml-0 on mobile, ml-64 on desktop. Added pb-20 on mobile for BottomNav space */}
        <main className="flex-1 ml-0 md:ml-64 pb-20 md:pb-0">
           <Routes>
             <Route path="/" element={<PosDemoPage />} />
             <Route path="/inventory" element={<InventoryPage />} />
             <Route path="/report" element={<ReportPage />} />
             <Route path="/chat" element={<ChatPage />} />
             <Route path="*" element={<Navigate to="/" replace />} />
           </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;