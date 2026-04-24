# Simpler Web App

A web app where users can:

1. Upload a `.txt` document.
2. Upload an infographic image for reference.
3. Highlight any phrase, sentence, or paragraph.
4. Click **Simplify Selection** to rewrite only the selected text for a chosen reading level.
5. Repeat this process as many times as needed.

## Setup

```bash
npm install
cp .env.example .env
# optional: add OPENAI_API_KEY in .env
npm start
```

Open `http://localhost:3000`.

## API key options

You can authenticate either way:

- Enter your OpenAI API key in the app UI (`OpenAI API key` field).
- Or set `OPENAI_API_KEY` in the server environment (`.env`).

If both are provided, the UI key is used for that request.

## Notes

- Backend endpoint: `POST /api/simplify`
- Uses OpenAI Responses API through the `openai` Node SDK.
- Model defaults to `gpt-5.5` and the UI also offers `gpt-5.4`.
