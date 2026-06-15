import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { format } from 'date-fns';
import {
  ArrowLeft, CheckCircle2, Clock, User2, Tag,
  FileText, Loader2, CheckSquare, Square, AlertCircle,
  TrendingUp, TrendingDown, Minus, Sparkles, Users2, Zap
} from 'lucide-react';

const SENTIMENT_CONFIG = {
  positive: { icon: <TrendingUp size={12} />, color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.25)', label: 'Positive' },
  neutral: { icon: <Minus size={12} />, color: '#a89bc8', bg: 'rgba(168,155,200,0.1)', border: 'rgba(168,155,200,0.2)', label: 'Neutral' },
  negative: { icon: <TrendingDown size={12} />, color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.25)', label: 'Negative' }
};

const PRIORITY_CONFIG = {
  high: { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)' },
  medium: { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)' },
  low: { color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.2)' }
};

const TABS = ['Summary', 'Action Items', 'Transcript'];

export default function MeetingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Summary');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/meetings/${id}`)
      .then((res) => setMeeting(res.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const toggleActionItem = async (index) => {
    const updated = meeting.actionItems.map((item, i) =>
      i === index ? { ...item, completed: !item.completed } : item
    );
    setMeeting({ ...meeting, actionItems: updated });
    setSaving(true);
    try {
      await api.patch(`/meetings/${id}`, { actionItems: updated });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0c0a14' }}>
      <Loader2 size={28} className="animate-spin" style={{ color: '#7c3aed' }} />
    </div>
  );

  if (!meeting) return null;

  const sentiment = SENTIMENT_CONFIG[meeting.sentiment] || SENTIMENT_CONFIG.neutral;
  const completedItems = meeting.actionItems?.filter((i) => i.completed).length || 0;
  const totalItems = meeting.actionItems?.length || 0;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Back */}
      <button onClick={() => navigate('/')} className="flex items-center gap-2 text-xs font-medium mb-6 transition-colors" style={{ color: '#5a4f7a' }}
        onMouseEnter={e => e.currentTarget.style.color = '#a89bc8'}
        onMouseLeave={e => e.currentTarget.style.color = '#5a4f7a'}>
        <ArrowLeft size={14} />
        Back to dashboard
      </button>

      {/* Title card */}
      <div className="card p-6 mb-6 fade-up">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <h1 className="text-xl font-bold mb-2" style={{ color: '#e4e0f0', letterSpacing: '-0.02em' }}>
              {meeting.title}
            </h1>
            <div className="flex items-center gap-3 flex-wrap text-xs" style={{ color: '#5a4f7a' }}>
              <span>{format(new Date(meeting.createdAt), 'MMMM d, yyyy · h:mm a')}</span>
              {meeting.duration && (
                <span className="flex items-center gap-1">
                  <Clock size={11} />
                  {Math.round(meeting.duration / 60)} min
                </span>
              )}
              {meeting.sentiment && (
                <span className="badge" style={{ background: sentiment.bg, color: sentiment.color, border: `1px solid ${sentiment.border}` }}>
                  {sentiment.icon}
                  {sentiment.label}
                </span>
              )}
              {saving && <Loader2 size={12} className="animate-spin" style={{ color: '#7c3aed' }} />}
            </div>
          </div>
        </div>

        {meeting.participants?.length > 0 && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Users2 size={13} style={{ color: '#5a4f7a' }} />
            {meeting.participants.map((p) => (
              <span key={p} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs" style={{ background: 'rgba(42,32,72,0.6)', color: '#a89bc8', border: '1px solid rgba(42,32,72,0.8)' }}>
                <User2 size={10} />
                {p}
              </span>
            ))}
          </div>
        )}

        {meeting.keywords?.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag size={12} style={{ color: '#5a4f7a' }} />
            {meeting.keywords.map((kw) => (
              <span key={kw} className="px-2 py-0.5 rounded text-xs" style={{ background: 'rgba(124,58,237,0.1)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.2)' }}>
                {kw}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit" style={{ background: 'rgba(18,14,35,0.8)', border: '1px solid rgba(42,32,72,0.5)' }}>
        {TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={activeTab === tab
              ? { background: 'rgba(124,58,237,0.2)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.3)' }
              : { color: '#5a4f7a' }}>
            {tab === 'Action Items' && totalItems > 0 ? `Action Items (${completedItems}/${totalItems})` : tab}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      {activeTab === 'Summary' && (
        <div className="card p-6 fade-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.15)' }}>
              <Sparkles size={14} style={{ color: '#a78bfa' }} />
            </div>
            <h2 className="font-semibold text-sm" style={{ color: '#e4e0f0' }}>AI-generated summary</h2>
          </div>
          {meeting.summary ? (
            <p className="text-sm leading-relaxed" style={{ color: '#a89bc8', whiteSpace: 'pre-wrap' }}>{meeting.summary}</p>
          ) : (
            <div className="flex items-center gap-3 py-4" style={{ color: '#5a4f7a' }}>
              <AlertCircle size={15} />
              <span className="text-sm">No summary available for this meeting</span>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Action Items' && (
        <div className="card p-6 fade-up">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.12)' }}>
              <Zap size={14} style={{ color: '#f59e0b' }} />
            </div>
            <h2 className="font-semibold text-sm" style={{ color: '#e4e0f0' }}>Action items</h2>
          </div>
          {totalItems === 0 ? (
            <div className="flex items-center gap-3 py-4" style={{ color: '#5a4f7a' }}>
              <AlertCircle size={15} />
              <span className="text-sm">No action items were identified</span>
            </div>
          ) : (
            <div className="space-y-3">
              {meeting.actionItems.map((item, i) => {
                const p = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.medium;
                return (
                  <div key={i} onClick={() => toggleActionItem(i)}
                    className="flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all"
                    style={{ background: item.completed ? 'rgba(18,14,35,0.4)' : 'rgba(26,21,48,0.6)', border: `1px solid ${item.completed ? 'rgba(42,32,72,0.3)' : 'rgba(42,32,72,0.7)'}`, opacity: item.completed ? 0.6 : 1 }}>
                    <div className="flex-shrink-0 mt-0.5" style={{ color: item.completed ? '#34d399' : '#5a4f7a' }}>
                      {item.completed ? <CheckSquare size={16} /> : <Square size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium" style={{ color: item.completed ? '#5a4f7a' : '#e4e0f0', textDecoration: item.completed ? 'line-through' : 'none' }}>
                        {item.text}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                        {item.assignee && item.assignee !== 'Unassigned' && (
                          <span className="text-xs flex items-center gap-1" style={{ color: '#5a4f7a' }}>
                            <User2 size={10} />{item.assignee}
                          </span>
                        )}
                        {item.dueDate && item.dueDate !== 'TBD' && (
                          <span className="text-xs flex items-center gap-1" style={{ color: '#5a4f7a' }}>
                            <Clock size={10} />{item.dueDate}
                          </span>
                        )}
                        {item.priority && (
                          <span className="badge text-xs" style={{ background: p.bg, color: p.color, border: `1px solid ${p.border}` }}>
                            {item.priority}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'Transcript' && (
        <div className="card p-6 fade-up">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.15)' }}>
              <FileText size={14} style={{ color: '#a78bfa' }} />
            </div>
            <h2 className="font-semibold text-sm" style={{ color: '#e4e0f0' }}>Full transcript</h2>
          </div>
          {!meeting.transcript?.length ? (
            <div className="flex items-center gap-3 py-4" style={{ color: '#5a4f7a' }}>
              <AlertCircle size={15} />
              <span className="text-sm">No transcript available</span>
            </div>
          ) : (
            <div className="space-y-5">
              {meeting.transcript.map((seg, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                    style={{ background: seg.speaker?.endsWith('1') ? 'rgba(124,58,237,0.15)' : 'rgba(245,158,11,0.1)', color: seg.speaker?.endsWith('1') ? '#a78bfa' : '#f59e0b' }}>
                    {seg.speaker?.slice(-1)}
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-xs font-semibold" style={{ color: seg.speaker?.endsWith('1') ? '#a78bfa' : '#f59e0b' }}>{seg.speaker}</span>
                      {seg.timestamp && (
                        <span className="text-xs" style={{ color: '#2a2048' }}>
                          {typeof seg.timestamp === 'number' && seg.timestamp > 1e12
                            ? new Date(seg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : `${Math.floor(seg.timestamp / 60)}:${String(Math.floor(seg.timestamp % 60)).padStart(2, '0')}`}
                        </span>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: '#a89bc8' }}>{seg.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
