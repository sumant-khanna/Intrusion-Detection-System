import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LiveFeed from './pages/LiveFeed';
import EventLog from './pages/EventLog';
import Alerts from './pages/Alerts';
import Cameras from './pages/Cameras';

export default function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0d1318',
            color: '#e8edf2',
            border: '1px solid #1a2d3a',
            fontFamily: "'Inter', sans-serif",
            fontSize: '13px',
          },
          error: { iconTheme: { primary: '#e03030', secondary: '#0d1318' } },
          success: { iconTheme: { primary: '#22c55e', secondary: '#0d1318' } },
        }}
      />
      <Layout>
        <Routes>
          <Route path="/"          element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/live"      element={<LiveFeed />} />
          <Route path="/events"    element={<EventLog />} />
          <Route path="/alerts"    element={<Alerts />} />
          <Route path="/cameras"   element={<Cameras />} />
        </Routes>
      </Layout>
    </Router>
  );
}
