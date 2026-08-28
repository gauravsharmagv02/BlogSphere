import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
          <Navbar />
          <main className="flex-1">
            <AppRoutes />
          </main>
          <footer className="py-6 border-t border-slate-800/60 text-center text-xs text-slate-400">
            <div className="max-w-7xl mx-auto px-4">
              BlogSphere &copy; {new Date().getFullYear()} — Production Full-Stack MERN Platform. All rights reserved.
            </div>
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
