const express = require('express');
const multer = require('multer');
const Meeting = require('../models/Meeting');
const { authenticate } = require('../middleware/auth');
const { transcribeAudio } = require('../services/sttService');
const { generateInsights } = require('../services/llmService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

router.use(authenticate);

router.post('/:meetingId/upload', upload.single('audio'), async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ _id: req.params.meetingId, userId: req.user._id });
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    if (!req.file) return res.status(400).json({ message: 'Audio file required' });

    meeting.status = 'processing';
    await meeting.save();

    const transcriptSegments = await transcribeAudio(req.file.buffer, req.file.mimetype);

    const fullText = transcriptSegments.map((s) => s.text).join(' ');
    const insights = await generateInsights(fullText, meeting.title);

    meeting.transcript = transcriptSegments;
    meeting.summary = insights.summary;
    meeting.actionItems = insights.actionItems;
    meeting.keywords = insights.keywords;
    meeting.sentiment = insights.sentiment;
    meeting.status = 'completed';
    await meeting.save();

    res.json(meeting);
  } catch (err) {
    console.error('Transcription error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
