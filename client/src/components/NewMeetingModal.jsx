import { useState } from 'react';
import api from '../services/api';
import { X, Loader2, Plus, User2, Mic2 } from 'lucide-react';

export default function NewMeetingModal({ onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [participantInput, setParticipantInput] = useState('');
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addParticipant = () => {
    const name = participantInput.trim();
    if (name && !participants.includes(name)) setParticipants([...participants, name]);
    setParticipantInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/meetings', { title: title.trim(), participants });
      onCreate(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create meeting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(12,10,20,0.8)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-md fade-up" style={{ background: '#120e23', border: '1px solid rgba(124,58,237,0.25)', borderRadius: '20px' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: 'rgba(42,32,72,0.6)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)' }}>
              <Mic2 size={15} style={{ color: '#a78bfa' }} />
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ color: '#e4e0f0' }}>New meeting</p>
              <p className="text-xs" style={{ color: '#5a4f7a' }}>Recording starts immediately</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors" style={{ color: '#5a4f7a' }}
            onMouseEnter={e => { e.currentTarget.style.color = '#e4e0f0'; e.currentTarget.style.background = 'rgba(42,32,72,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#5a4f7a'; e.currentTarget.style.background = 'transparent'; }}>
            <X size={17} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: '#5a4f7a' }}>Meeting title</label>
              <input
                autoFocus
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Q3 product review, team standup…"
                className="input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: '#5a4f7a' }}>Participants</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={participantInput}
                  onChange={(e) => setParticipantInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addParticipant())}
                  placeholder="Add name, press Enter"
                  className="input flex-1"
                />
                <button type="button" onClick={addParticipant} className="btn-ghost px-3 flex-shrink-0">
                  <Plus size={15} />
                </button>
              </div>

              {participants.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {participants.map((p) => (
                    <span key={p} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', color: '#a78bfa' }}>
                      <User2 size={11} />
                      {p}
                      <button type="button" onClick={() => setParticipants(participants.filter((x) => x !== p))} className="ml-0.5 opacity-60 hover:opacity-100">
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center">
                Cancel
              </button>
              <button type="submit" disabled={!title.trim() || loading} className="btn-primary flex-1 justify-center">
                {loading && <Loader2 size={14} className="animate-spin" />}
                {loading ? 'Creating…' : 'Start recording'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
