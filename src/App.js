import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HomePage from './pages/HomePage';
import FeaturesPage from './pages/FeaturesPage';
import DashboardPage from './pages/DashboardPage';
import TrackingPage from './pages/TrackingPage';
import PredictionPage from './pages/PredictionPage';
import PreventionPage from './pages/PreventionPage';
import ProtectionPage from './pages/ProtectionPage';

export default function App() {
  const { user } = useAuth();
  const [authView, setAuthView] = useState('login'); // 'login' | 'signup'
  const [page, setPage] = useState('home');

  const showPage = (p) => setPage(p);

  if (!user) {
    return authView === 'login'
      ? <LoginPage onSwitch={() => setAuthView('signup')} />
      : <SignupPage onSwitch={() => setAuthView('login')} />;
  }

  const renderPage = () => {
    switch (page) {
      case 'home':       return <HomePage showPage={showPage} />;
      case 'features':   return <FeaturesPage showPage={showPage} />;
      case 'dashboard':  return <DashboardPage />;
      case 'tracking':   return <TrackingPage />;
      case 'prediction': return <PredictionPage />;
      case 'prevention': return <PreventionPage />;
      case 'protection': return <ProtectionPage />;
      default:           return <HomePage showPage={showPage} />;
    }
  };

  return (
    <>
      <Navbar currentPage={page} showPage={showPage} />
      <main>{renderPage()}</main>
      <Footer />
    </>
  );
}
