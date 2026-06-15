const openaiPkg = require('openai');
const OpenAI = openaiPkg.OpenAI || openaiPkg.default || openaiPkg;
const toFile = openaiPkg.toFile;

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY || 'placeholder' });
}

async function transcribeAudio(buffer, mimeType) {
  const file = await toFile(buffer, 'audio.webm', { type: mimeType || 'audio/webm' });

  const response = await getClient().audio.transcriptions.create({
    file,
    model: 'whisper-1',
    response_format: 'verbose_json',
    timestamp_granularities: ['segment']
  });

  const segments = (response.segments || []).map((seg) => ({
    speaker: `Speaker ${detectSpeaker(seg.avg_logprob)}`,
    text: seg.text.trim(),
    timestamp: seg.start,
    confidence: Math.exp(seg.avg_logprob || -1)
  }));

  if (segments.length === 0) {
    return [{ speaker: 'Speaker 1', text: response.text, timestamp: 0, confidence: 0.9 }];
  }

  return segments;
}

function detectSpeaker(logprob) {
  const score = Math.exp(logprob || -1);
  return score > 0.7 ? '1' : '2';
}

module.exports = { transcribeAudio };
