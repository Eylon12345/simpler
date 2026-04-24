const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const OpenAI = require('openai');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const serverApiKey = process.env.OPENAI_API_KEY;

function buildClient(requestApiKey) {
  const apiKey = typeof requestApiKey === 'string' && requestApiKey.trim().length > 0
    ? requestApiKey.trim()
    : serverApiKey;

  if (!apiKey) {
    return null;
  }

  return new OpenAI({ apiKey });
}

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/simplify', async (req, res) => {
  try {
    const { selectedText, readingLevel, contextText, model, apiKey } = req.body;

    if (!selectedText || typeof selectedText !== 'string') {
      return res.status(400).json({ error: 'selectedText is required.' });
    }

    const client = buildClient(apiKey);

    if (!client) {
      return res.status(400).json({
        error: 'Missing OpenAI API key. Provide one in the app UI or set OPENAI_API_KEY on the server.'
      });
    }

    const selectedModel = typeof model === 'string' && model.trim().length > 0
      ? model.trim()
      : 'gpt-5.5';

    const response = await client.responses.create({
      model: selectedModel,
      input: [
        {
          role: 'system',
          content: [
            {
              type: 'input_text',
              text:
                'You simplify user-selected text while preserving meaning, facts, and tone. Keep it concise and clear. Respond only with the rewritten text, no labels or commentary.'
            }
          ]
        },
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: `Reading level target: ${readingLevel || 'general audience'}\n\nFull document context (for meaning only):\n${contextText || ''}\n\nSelected text to simplify:\n${selectedText}`
            }
          ]
        }
      ],
      temperature: 0.3
    });

    const simplifiedText = response.output_text?.trim();

    if (!simplifiedText) {
      return res.status(502).json({ error: 'Model returned an empty response.' });
    }

    return res.json({ simplifiedText });
  } catch (error) {
    const message = error?.message || 'Unexpected error from OpenAI API.';
    return res.status(500).json({ error: message });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
