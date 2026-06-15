const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const Meeting = require('../models/Meeting');
const { streamInsights } = require('../services/llmService');

const clients = new Map();

function initWebSocket(server) {
  const wss = new WebSocket.Server({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const params = new URLSearchParams(req.url.replace('/ws?', ''));
    const token = params.get('token');

    let userId;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.userId;
    } catch {
      ws.close(4001, 'Unauthorized');
      return;
    }

    ws.userId = userId;
    if (!clients.has(userId)) clients.set(userId, new Set());
    clients.get(userId).add(ws);

    console.log(`WebSocket connected: user ${userId}`);

    ws.on('message', async (data) => {
      try {
        const msg = JSON.parse(data.toString());
        await handleMessage(ws, msg);
      } catch (err) {
        sendToClient(ws, { type: 'error', message: err.message });
      }
    });

    ws.on('close', () => {
      const userClients = clients.get(userId);
      if (userClients) {
        userClients.delete(ws);
        if (userClients.size === 0) clients.delete(userId);
      }
    });

    ws.on('error', (err) => console.error('WebSocket error:', err));

    sendToClient(ws, { type: 'connected', message: 'Real-time pipeline ready' });
  });

  return wss;
}

async function handleMessage(ws, msg) {
  switch (msg.type) {
    case 'start_recording': {
      const meeting = await Meeting.findOne({ _id: msg.meetingId, userId: ws.userId });
      if (!meeting) {
        sendToClient(ws, { type: 'error', message: 'Meeting not found' });
        return;
      }
      meeting.status = 'recording';
      meeting.startedAt = new Date();
      await meeting.save();
      sendToClient(ws, { type: 'recording_started', meetingId: meeting._id });
      break;
    }

    case 'transcript_chunk': {
      const meeting = await Meeting.findOne({ _id: msg.meetingId, userId: ws.userId });
      if (!meeting) return;

      const segment = {
        speaker: msg.speaker || 'Speaker 1',
        text: msg.text,
        timestamp: msg.timestamp || Date.now(),
        confidence: msg.confidence || 0.85
      };

      meeting.transcript.push(segment);
      await meeting.save();

      sendToClient(ws, { type: 'transcript_update', segment, meetingId: msg.meetingId });
      break;
    }

    case 'stop_recording': {
      const meeting = await Meeting.findOne({ _id: msg.meetingId, userId: ws.userId });
      if (!meeting) return;

      meeting.status = 'processing';
      meeting.endedAt = new Date();
      if (meeting.startedAt) {
        meeting.duration = Math.round((meeting.endedAt - meeting.startedAt) / 1000);
      }
      await meeting.save();

      sendToClient(ws, { type: 'processing_started', meetingId: meeting._id });

      const fullText = meeting.transcript.map((s) => s.text).join(' ');

      if (fullText.trim().length > 10) {
        let summaryText = '';
        await streamInsights(fullText, meeting.title, (chunk) => {
          summaryText += chunk;
          sendToClient(ws, { type: 'summary_stream', chunk, meetingId: meeting._id });
        });

        meeting.summary = summaryText;
        meeting.status = 'completed';
        await meeting.save();
      } else {
        meeting.status = 'completed';
        await meeting.save();
      }

      const updated = await Meeting.findById(meeting._id);
      sendToClient(ws, { type: 'meeting_completed', meeting: updated });
      break;
    }

    case 'ping':
      sendToClient(ws, { type: 'pong', timestamp: Date.now() });
      break;

    default:
      sendToClient(ws, { type: 'error', message: `Unknown message type: ${msg.type}` });
  }
}

function sendToClient(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcastToUser(userId, data) {
  const userClients = clients.get(userId.toString());
  if (userClients) {
    userClients.forEach((ws) => sendToClient(ws, data));
  }
}

module.exports = { initWebSocket, broadcastToUser };
