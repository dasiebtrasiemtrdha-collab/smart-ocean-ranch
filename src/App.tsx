import { Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import DashboardLayout from './components/layout/DashboardLayout';
import HeaderBar from './components/layout/HeaderBar';
import ManagementPage from './pages/ManagementPage';

export default function App() {
  const [currentTime, setCurrentTime] = useState(dayjs());

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(dayjs()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="dashboard-bg h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px scanline opacity-80" />
      <HeaderBar currentTime={currentTime} />
      <Routes>
        <Route path="/" element={<DashboardLayout />} />
        <Route path="/areas" element={<ManagementPage kind="areas" />} />
        <Route path="/devices" element={<ManagementPage kind="devices" />} />
        <Route path="/alarms" element={<ManagementPage kind="alarms" />} />
        <Route path="/patrols" element={<ManagementPage kind="patrols" />} />
        <Route path="/videos" element={<ManagementPage kind="videos" />} />
        <Route path="/analysis" element={<ManagementPage kind="analysis" />} />
        <Route path="/settings" element={<ManagementPage kind="settings" />} />
      </Routes>
    </div>
  );
}
