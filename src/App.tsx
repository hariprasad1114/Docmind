import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth, SignedIn } from '@insforge/react';
import AuthPage from './pages/AuthPage.tsx';
import Dashboard from './pages/Dashboard.tsx';
import UploadPage from './pages/UploadPage.tsx';
import DocumentDetail from './pages/DocumentDetail.tsx';
import Layout from './components/Layout.tsx';

function App() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <div className="loading-screen">Loading DocuMind AI...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={isSignedIn ? <Navigate to="/dashboard" /> : <AuthPage />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<SignedIn><Dashboard /></SignedIn>} />
        <Route path="/upload" element={<SignedIn><UploadPage /></SignedIn>} />
        <Route path="/document/:id" element={<SignedIn><DocumentDetail /></SignedIn>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
