import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { format } from 'date-fns';
import {
  Plus, Search, Mic2, CheckCircle2, Clock, Loader2,
  FileText, Trash2, ArrowRight, Calendar, Users2,
  Sparkles, TrendingUp, Zap
} from 'lucide-react';
import NewMeetingModal from '../components/NewMeetingModal';

const STATUS_CONFIG = {
  scheduled: { label: 'Scheduled', color: '#a89bc8', bg: 'rgba(168,155,200,0.1)', border: 'rgba(168,155,200,0.2)' },
  recording: { label: 'Live', color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.3)' },
  processing: { label: 'Processing', color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.25)' },
  completed: { label: 'Completed', color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.25)' }
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const res = await api.get('/meetings', { params });
      setMeetings(res.data.meetings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchMeetings, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchMeetings]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this meeting?')) return;
    setDeleting(id);
    try {
      await api.delete(`/meetings/${id}`);
      setMeetings((p) => p.filter((m) => m._id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const completed = meetings.filter((m) => m.status === 'completed').length;
  const live = meetings.filter((m) => m.status === 'recording').length;
  const actionItems = meetings.reduce((a, m) => a + (m.actionItems?.length || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Hero header */}
      <div className="flex items-start justify-between mb-10 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#7c3aed' }}>
            {getGreeting()} — {format(new Date(), 'EEEE, MMM d')}
          </p>
          <h1 className="text-3xl font-bold leading-tight" style={{ color: '#e4e0f0', letterSpacing: '-0.03em' }}>
            {user?.name?.split(' ')[0]}'s{' '}
            <span className="text-gradient">workspace</span>
          </h1>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex-shrink-0">
          <Plus size={16} />
          New meeting
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total meetings', value: meetings.length, icon: <FileText size={18} />, accent: '#7c3aed' },
          { label: 'Completed', value: completed, icon: <CheckCircle2 size={18} />, accent: '#34d399' },
          { label: 'Live now', value: live, icon: <Mic2 size={18} />, accent: '#f87171' },
          { label: 'Action items', value: actionItems, icon: <Zap size={18} />, accent: '#f59e0b' }
        ].map((s) => (
          <div key={s.label} className="card-accent p-5 fade-up" style={{ borderTopColor: s.accent }}>
            <div className="flex items-center justify-between mb-3">
              <span style={{ color: s.accent }}>{s.icon}</span>
              <TrendingUp size={13} style={{ color: '#2a2048' }} />
            </div>
            <p className="text-2xl font-bold mb-0.5" style={{ color: '#e4e0f0' }}>{s.value}</p>
            <p className="text-xs" style={{ color: '#5a4f7a' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#5a4f7a' }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search meetings, transcripts, action items…"
          className="input pl-10"
        />
      </div>

      {/* Meeting list */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={28} className="animate-spin" style={{ color: '#7c3aed' }} />
            <p className="text-sm" style={{ color: '#5a4f7a' }}>Loading meetings…</p>
          </div>
        </div>
      ) : meetings.length === 0 ? (
        <div className="text-center py-24 fade-up">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
            <Mic2 size={26} style={{ color: '#7c3aed' }} />
          </div>
          <p className="font-semibold text-lg mb-1" style={{ color: '#e4e0f0' }}>No meetings yet</p>
          <p className="text-sm mb-6" style={{ color: '#5a4f7a' }}>Record your first meeting and let AI do the rest</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Sparkles size={15} />
            Start your first meeting
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting, i) => {
            const cfg = STATUS_CONFIG[meeting.status] || STATUS_CONFIG.scheduled;
            return (
              <div
                key={meeting._id}
                onClick={() =>
                  meeting.status === 'recording'
                    ? navigate(`/meetings/${meeting._id}/room`)
                    : navigate(`/meetings/${meeting._id}`)
                }
                className="group cursor-pointer fade-up"
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                <div className="card p-5 transition-all duration-200 hover:border-[rgba(124,58,237,0.4)]" style={{ borderColor: 'rgba(42,32,72,0.6)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(24,20,48,0.9)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(18,14,35,0.85)'}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-semibold text-[15px] truncate transition-colors group-hover:text-violet-light" style={{ color: '#e4e0f0' }}>
                          {meeting.title}
                        </h3>
                        <span className="badge flex-shrink-0" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
                          {meeting.status === 'recording' && <span className="w-1.5 h-1.5 rounded-full bg-red-500 record-pulse mr-1" />}
                          {cfg.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs flex-wrap" style={{ color: '#5a4f7a' }}>
                        <span className="flex items-center gap-1">
                          <Calendar size={11} />
                          {format(new Date(meeting.createdAt), 'MMM d, yyyy')}
                        </span>
                        {meeting.participants?.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Users2 size={11} />
                            {meeting.participants.length} participant{meeting.participants.length !== 1 ? 's' : ''}
                          </span>
                        )}
                        {meeting.duration && (
                          <span className="flex items-center gap-1">
                            <Clock size={11} />
                            {Math.round(meeting.duration / 60)} min
                          </span>
                        )}
                        {meeting.actionItems?.length > 0 && (
                          <span className="flex items-center gap-1" style={{ color: '#f59e0b' }}>
                            <Zap size={11} />
                            {meeting.actionItems.length} action{meeting.actionItems.length !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>

                      {meeting.summary && (
                        <p className="mt-2.5 text-sm leading-relaxed line-clamp-2" style={{ color: '#5a4f7a' }}>
                          {meeting.summary}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleDelete(e, meeting._id)}
                        disabled={deleting === meeting._id}
                        className="p-2 rounded-lg transition-colors"
                        style={{ color: '#5a4f7a' }}
                        onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = '#5a4f7a'; e.currentTarget.style.background = 'transparent'; }}
                      >
                        {deleting === meeting._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                      </button>
                      <ArrowRight size={16} style={{ color: '#5a4f7a' }} className="group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <NewMeetingModal
          onClose={() => setShowModal(false)}
          onCreate={(meeting) => {
            setMeetings((p) => [meeting, ...p]);
            navigate(`/meetings/${meeting._id}/room`);
          }}
        />
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
