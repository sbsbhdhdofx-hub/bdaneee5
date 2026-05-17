/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import Search from './pages/Search';
import TopReward from './pages/TopReward';
import TopClosedServer from './pages/TopClosedServer';
import Navbar from './components/layout/Navbar';
import RightSidebar from './components/layout/RightSidebar';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-main">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto opacity-20"></div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-bold animate-pulse">Initializing Union</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-bg-main text-text-primary font-sans flex flex-col md:flex-row overflow-x-hidden">
        {user && <Navbar profile={user} />}
        
        <main className={user ? "flex-grow md:ml-[240px] lg:mr-[300px] min-h-screen border-x border-border-subtle" : "w-full"}>
          {user && (
            <header className="h-[60px] border-b border-border-subtle flex items-center px-4 md:px-8 justify-between bg-bg-sidebar sticky top-0 z-40">
              <div className="flex space-x-12 hidden md:flex">
                <div className="text-center">
                  <p className="text-[10px] text-text-muted uppercase tracking-tighter">Status</p>
                  <p className="text-sm font-serif italic text-white">Union Active</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-text-muted uppercase tracking-tighter">System</p>
                  <p className="text-sm font-serif italic text-white">v4.0.1</p>
                </div>
              </div>
              <div className="flex-1 md:flex-none flex justify-end">
                <p className="text-[10px] tracking-widest text-text-muted uppercase">Reward Union / {user?.username || 'Guest'}</p>
              </div>
            </header>
          )}
          
          <div className={user ? "p-4 md:p-8 max-w-4xl mx-auto custom-scrollbar" : ""}>
            <Routes>
              <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/" />} />
              <Route path="/" element={user ? <Home profile={user} /> : <Navigate to="/auth" />} />
              <Route path="/profile/:username" element={user ? <Profile currentUserProfile={user} /> : <Navigate to="/auth" />} />
              <Route path="/search" element={user ? <Search /> : <Navigate to="/auth" />} />
              <Route path="/top-reward" element={user ? <TopReward /> : <Navigate to="/auth" />} />
              <Route path="/top-closed-server" element={user ? <TopClosedServer /> : <Navigate to="/auth" />} />
            </Routes>
          </div>
        </main>

        {user && <RightSidebar />}
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}


