import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PortfolioPage from './pages/PortfolioPage';
import UploadPage from './pages/UploadPage';

export default function App() {
  const [profileData, setProfileData] = useState(null);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UploadPage onProfileGenerated={setProfileData} />} />
        <Route path="/portfolio" element={<PortfolioPage profile={profileData} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
