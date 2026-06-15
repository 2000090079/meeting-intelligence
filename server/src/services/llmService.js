const anthropicPkg = require('@anthropic-ai/sdk');
const Anthropic = anthropicPkg.default || anthropicPkg.Anthropic || anthropicPkg;

function getClient() {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || 'placeholder' });
}

async function generateInsights(transcript, meetingTitle) {
  const prompt = `You are analyzing a meeting transcript. Meeting title: "${meetingTitle}".

Transcript:
${transcript}

Respond with valid JSON only. No markdown, no explanation — just the JSON object:
{
  "summary": "2-3 sentence executive summary",
  "actionItems": [
    {
      "text": "action item description",
      "assignee": "person name or 'Unassigned'",
      "dueDate": "specific date or 'TBD'",
      "priority": "low|medium|high"
    }
  ],
  "keywords": ["keyword1", "keyword2"],
  "sentiment": "positive|neutral|negative"
}`;

  const message = await getClient().messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }]
  });

  const raw = message.content[0].text.trim();
  try {
    return JSON.parse(raw);
  } catch {
    return { summary: raw.slice(0, 300), actionItems: [], keywords: [], sentiment: 'neutral' };
  }
}

async function streamInsights(transcript, meetingTitle, onChunk) {
  const prompt = `Analyze this meeting transcript and provide a structured summary.

Meeting: "${meetingTitle}"
Transcript: ${transcript}

Provide:
1. A clear summary
2. Key action items with owners
3. Important decisions made
4. Next steps`;

  const stream = getClient().messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }]
  });

  for await (const chunk of stream) {
    if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
      onChunk(chunk.delta.text);
    }
  }

  const finalMessage = await stream.finalMessage();
  return finalMessage.content[0].text;
}

module.exports = { generateInsights, streamInsights };
