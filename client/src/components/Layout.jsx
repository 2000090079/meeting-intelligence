import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mic2, LayoutGrid, LogOut, Sparkles, ChevronDown } from 'lucide-react';
import { useState } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0c0a14' }}>
      {/* Top nav */}
      <header className="sticky top-0 z-40 border-b" style={{ borderColor: 'rgba(42,32,72,0.8)', background: 'rgba(12,10,20,0.85)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', boxShadow: '0 4px 14px rgba(124,58,237,0.45)' }}>
              <Mic2 size={15} className="text-white" />
            </div>
            <span className="font-bold text-[15px]" style={{ color: '#e4e0f0', letterSpacing: '-0.02em' }}>
              Meeting<span style={{ color: '#a78bfa' }}>IQ</span>
            </span>
          </NavLink>

          {/* Nav links */}
          <nav className="flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'text-violet-light'
                    : 'text-muted hover:text-soft'
                }`
              }
              style={({ isActive }) => isActive ? { background: 'rgba(124,58,237,0.12)' } : {}}
            >
              <LayoutGrid size={15} />
              Dashboard
            </NavLink>
          </nav>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setDropOpen(!dropOpen)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all"
              style={{ border: '1px solid rgba(42,32,72,0.8)' }}
              onBlur={() => setTimeout(() => setDropOpen(false), 150)}
            >
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm font-medium" style={{ color: '#a89bc8' }}>{user?.name?.split(' ')[0]}</span>
              <ChevronDown size={13} style={{ color: '#5a4f7a' }} />
            </button>

            {dropOpen && (
              <div className="absolute right-0 top-full mt-2 w-44 rounded-xl py-1 z-50 fade-up" style={{ background: '#1a1530', border: '1px solid rgba(42,32,72,0.9)' }}>
                <div className="px-3 py-2 border-b" style={{ borderColor: 'rgba(42,32,72,0.6)' }}>
                  <p className="text-xs font-medium" style={{ color: '#e4e0f0' }}>{user?.name}</p>
                  <p className="text-xs truncate" style={{ color: '#5a4f7a' }}>{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors"
                  style={{ color: '#a89bc8' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
                  onMouseLeave={e => e.currentTarget.style.color = '#a89bc8'}
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer glow line */}
      <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.3), transparent)' }} />
    </div>
  );
}
