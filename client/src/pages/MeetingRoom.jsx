import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { wsClient } from '../services/wsClient';
import api from '../services/api';
import { Mic2, Square, Wifi, WifiOff, Loader2, ArrowLeft, Radio, Users2 } from 'lucide-react';

export default function MeetingRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [connected, setConnected] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [liveText, setLiveText] = useState('');
  const [status, setStatus] = useState('idle');
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptEndRef = useRef(null);
  const chunkIndexRef = useRef(0);

  useEffect(() => {
    api.get(`/meetings/${id}`).then((res) => setMeeting(res.data));
  }, [id]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    wsClient.connect(token);

    const offOpen = wsClient.on('open', () => setConnected(true));
    const offClose = wsClient.on('close', () => setConnected(false));
    const offTranscript = wsClient.on('transcript_update', (data) => {
      if (data.meetingId === id) setTranscript((p) => [...p, data.segment]);
    });
    const offComplete = wsClient.on('meeting_completed', (data) => {
      navigate(`/meetings/${data.meeting._id}`);
    });
    const offProcessing = wsClient.on('processing_started', () => setStatus('processing'));

    return () => { offOpen(); offClose(); offTranscript(); offComplete(); offProcessing(); wsClient.disconnect(); };
  }, [id, navigate]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      wsClient.send({ type: 'start_recording', meetingId: id });
      setRecording(true);
      setStatus('recording');

      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SR();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const r = event.results[i];
            if (r.isFinal) {
              const text = r[0].transcript.trim();
              if (text) {
                wsClient.send({ type: 'transcript_chunk', meetingId: id, text, timestamp: Date.now(), confidence: r[0].confidence || 0.85, speaker: `Speaker ${(chunkIndexRef.current % 2) + 1}` });
                chunkIndexRef.current++;
                setLiveText('');
              }
            } else {
              interim += r[0].transcript;
            }
          }
          setLiveText(interim);
        };

        recognition.onerror = (e) => console.error('SR error:', e);
        recognition.start();
        recognitionRef.current = recognition;
      }
      mediaRecorderRef.current = stream;
    } catch {
      alert('Microphone access denied. Please allow microphone access.');
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    mediaRecorderRef.current?.getTracks().forEach((t) => t.stop());
    mediaRecorderRef.current = null;
    wsClient.send({ type: 'stop_recording', meetingId: id });
    setRecording(false);
    setLiveText('');
    setStatus('processing');
  };

  if (!meeting) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0c0a14' }}>
      <Loader2 size={28} className="animate-spin" style={{ color: '#7c3aed' }} />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0c0a14' }}>
      {/* Room header */}
      <div className="px-6 py-4 border-b" style={{ borderColor: 'rgba(42,32,72,0.6)', background: 'rgba(12,10,20,0.9)' }}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="p-2 rounded-xl transition-colors" style={{ color: '#5a4f7a', border: '1px solid rgba(42,32,72,0.6)' }}
              onMouseEnter={e => { e.currentTarget.style.color = '#e4e0f0'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = '#5a4f7a'; e.currentTarget.style.borderColor = 'rgba(42,32,72,0.6)'; }}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="font-semibold text-sm" style={{ color: '#e4e0f0' }}>{meeting.title}</h1>
              {meeting.participants?.length > 0 && (
                <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: '#5a4f7a' }}>
                  <Users2 size={10} /> {meeting.participants.join(', ')}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="badge" style={{ background: connected ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)', color: connected ? '#34d399' : '#f87171', border: `1px solid ${connected ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.25)'}` }}>
              {connected ? <Wifi size={11} /> : <WifiOff size={11} />}
              {connected ? 'Connected' : 'Disconnected'}
            </span>
            {recording && (
              <span className="badge" style={{ background: 'rgba(248,113,113,0.1)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
                <Radio size={11} />
                Recording
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Transcript area */}
      <div className="flex-1 overflow-y-auto py-8 px-6">
        <div className="max-w-3xl mx-auto">
          {transcript.length === 0 && !recording && status === 'idle' && (
            <div className="text-center py-32 fade-up">
              <div className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)' }}>
                <Mic2 size={32} style={{ color: 'rgba(124,58,237,0.4)' }} />
              </div>
              <p className="text-lg font-semibold mb-1" style={{ color: '#e4e0f0' }}>Ready to record</p>
              <p className="text-sm" style={{ color: '#5a4f7a' }}>Click the button below — the transcript will appear here live</p>
            </div>
          )}

          <div className="space-y-5">
            {transcript.map((seg, i) => (
              <div key={i} className="flex gap-4 fade-up">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                  style={{ background: seg.speaker?.endsWith('1') ? 'rgba(124,58,237,0.2)' : 'rgba(245,158,11,0.15)', color: seg.speaker?.endsWith('1') ? '#a78bfa' : '#f59e0b', border: `1px solid ${seg.speaker?.endsWith('1') ? 'rgba(124,58,237,0.3)' : 'rgba(245,158,11,0.25)'}` }}>
                  {seg.speaker?.slice(-1)}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-xs font-semibold" style={{ color: seg.speaker?.endsWith('1') ? '#a78bfa' : '#f59e0b' }}>{seg.speaker}</span>
                    <span className="text-xs" style={{ color: '#2a2048' }}>
                      {new Date(seg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: '#c4b8e8' }}>{seg.text}</p>
                </div>
              </div>
            ))}

            {liveText && (
              <div className="flex gap-4 opacity-50">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs" style={{ background: 'rgba(42,32,72,0.5)', color: '#5a4f7a' }}>?</div>
                <div>
                  <span className="text-xs" style={{ color: '#5a4f7a' }}>Listening…</span>
                  <p className="text-sm italic mt-0.5" style={{ color: '#a89bc8' }}>{liveText}</p>
                </div>
              </div>
            )}

            {status === 'processing' && (
              <div className="card p-5 flex items-center gap-4">
                <div className="flex gap-1">
                  <span className="stream-dot w-2 h-2 rounded-full" style={{ background: '#7c3aed' }} />
                  <span className="stream-dot w-2 h-2 rounded-full" style={{ background: '#7c3aed' }} />
                  <span className="stream-dot w-2 h-2 rounded-full" style={{ background: '#7c3aed' }} />
                </div>
                <p className="text-sm" style={{ color: '#a89bc8' }}>Generating AI summary and extracting action items…</p>
              </div>
            )}
          </div>
          <div ref={transcriptEndRef} />
        </div>
      </div>

      {/* Controls */}
      <div className="py-6 border-t flex justify-center" style={{ borderColor: 'rgba(42,32,72,0.4)', background: 'rgba(12,10,20,0.8)' }}>
        {status === 'processing' ? (
          <div className="flex items-center gap-3 px-6 py-3 rounded-2xl text-sm" style={{ background: 'rgba(18,14,35,0.9)', border: '1px solid rgba(42,32,72,0.6)', color: '#a89bc8' }}>
            <Loader2 size={15} className="animate-spin" style={{ color: '#7c3aed' }} />
            Analyzing your meeting…
          </div>
        ) : recording ? (
          <button onClick={stopRecording} className="flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold text-sm transition-all record-pulse" style={{ background: 'linear-gradient(135deg, #dc2626, #b91c1c)', color: '#fff', boxShadow: '0 4px 24px rgba(220,38,38,0.4)' }}>
            <Square size={16} fill="currentColor" />
            Stop recording
          </button>
        ) : (
          <button onClick={startRecording} disabled={!connected} className="btn-primary px-8 py-4 rounded-2xl text-sm" style={{ fontSize: '15px' }}>
            <Mic2 size={18} />
            Start recording
          </button>
        )}
      </div>
    </div>
  );
}
