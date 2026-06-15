import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mic2, Loader2, ArrowRight, Sparkles } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0c0a14' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-12 relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #120e23 0%, #0c0a14 100%)', borderRight: '1px solid rgba(42,32,72,0.6)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)' }} />
          <div className="absolute bottom-32 right-8 w-48 h-48 rounded-full" style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)' }} />
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', boxShadow: '0 4px 20px rgba(124,58,237,0.5)' }}>
            <Mic2 size={17} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight" style={{ color: '#e4e0f0' }}>
            Meeting<span style={{ color: '#a78bfa' }}>IQ</span>
          </span>
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs font-medium" style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', color: '#a78bfa' }}>
            <Sparkles size={11} />
            Powered by real-time AI
          </div>
          <h2 className="text-3xl font-bold mb-4 leading-tight" style={{ color: '#e4e0f0', letterSpacing: '-0.03em' }}>
            Turn every meeting into<br />
            <span style={{ color: '#a78bfa' }}>structured knowledge</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: '#5a4f7a' }}>
            Live transcription, AI summaries, and action items — streamed in real time as your meeting happens.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 relative z-10">
          {[
            { label: 'Transcription accuracy', value: '97%' },
            { label: 'Action items extracted', value: 'Auto' },
            { label: 'Avg summary time', value: '< 5s' },
            { label: 'WebSocket latency', value: '~40ms' }
          ].map((s) => (
            <div key={s.label} className="p-3 rounded-xl" style={{ background: 'rgba(18,14,35,0.6)', border: '1px solid rgba(42,32,72,0.5)' }}>
              <p className="text-lg font-bold" style={{ color: '#a78bfa' }}>{s.value}</p>
              <p className="text-xs" style={{ color: '#5a4f7a' }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)' }}>
              <Mic2 size={15} className="text-white" />
            </div>
            <span className="font-bold" style={{ color: '#e4e0f0' }}>Meeting<span style={{ color: '#a78bfa' }}>IQ</span></span>
          </div>

          <h1 className="text-2xl font-bold mb-1" style={{ color: '#e4e0f0', letterSpacing: '-0.03em' }}>Welcome back</h1>
          <p className="text-sm mb-8" style={{ color: '#5a4f7a' }}>Sign in to your workspace</p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#5a4f7a' }}>Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: '#5a4f7a' }}>Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center mt-2"
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: '#5a4f7a' }}>
            No account?{' '}
            <Link to="/register" className="font-semibold" style={{ color: '#a78bfa' }}>
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
