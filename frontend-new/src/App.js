import React, { useState, useEffect, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Shelves from './pages/Shelves';
import Inventory from './pages/Inventory';
import Misplacements from './pages/Misplacements';
import './index.css';
import { AuthContext, AppDataContext } from './contexts';
import API_BASE_URL from './config';

const RequireAuth = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

// Global State Context for WebSocket Data

const AppLayout = ({ children }) => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TopBar />
        <main style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {children}
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('adminToken') === 'dummy-jwt-token'
  );
  
  const [appData, setAppData] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws/monitor';
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setAppData(data);
      } catch (err) {
        console.error("WS Parse error", err);
      }
    };
    return () => ws.close();
  }, [isAuthenticated]);

  const login = (token) => {
    localStorage.setItem('adminToken', token);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      <AppDataContext.Provider value={appData}>
        <Router>
          <Routes>
            <Route path="/login" element={
              isAuthenticated ? <Navigate to="/" replace /> : <Login />
            } />
            
            <Route path="/*" element={
              <RequireAuth>
                <AppLayout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/shelves" element={<Shelves />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/misplacements" element={<Misplacements />} />
                  </Routes>
                </AppLayout>
              </RequireAuth>
            } />
          </Routes>
        </Router>
      </AppDataContext.Provider>
    </AuthContext.Provider>
  );
};

export default App;
