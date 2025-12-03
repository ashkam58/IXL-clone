import React from 'react';
import { HashRouter as Router, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { SubscriptionBanner } from './components/SubscriptionBanner';
import { AuthPage } from './pages/AuthPage';
import { TopicsPage } from './pages/TopicsPage';
import { LabPage } from './pages/LabPage';
import { AdminPage } from './pages/AdminPage';

// Layout wrapper to conditionally show headers
const Layout: React.FC = () => {
  const location = useLocation();
  const isAuthPage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900">
      {!isAuthPage && <SubscriptionBanner />}
      {!isAuthPage && <Header />}
      <Outlet />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<AuthPage />} />
          <Route path="/topics" element={<TopicsPage />} />
          <Route path="/lab/:topicId" element={<LabPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;