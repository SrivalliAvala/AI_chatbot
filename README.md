# FavorAd AI Chatbot

A floating chat widget for [favorad.in](https://www.favorad.in) powered by OpenAI.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-your-actual-key
```

Get a key at: https://platform.openai.com/api-keys

### 3. Start the server

```bash
npm start
```

The server runs on `http://localhost:3000` by default.

## Deploy

Deploy this server to a hosting platform (Render, Railway, Fly.io, VPS, etc.) so it's accessible from the internet. Once deployed, note your server URL (e.g., `https://favorad-chatbot.onrender.com`).

## Embed on favorad.in

Add this snippet to your website. Since you use **Google Tag Manager**, you can add it as a Custom HTML tag:

1. Go to [Google Tag Manager](https://tagmanager.google.com/)
2. Create a new **Tag** → **Custom HTML**
3. Paste this code:

```html
<script>
  window.FAVORAD_CHATBOT_URL = 'https://your-server-url.com';
</script>
<script src="https://your-server-url.com/widget/widget.js"></script>
```

4. Set the trigger to **All Pages**
5. **Publish** the container

Replace `your-server-url.com` with your actual deployed server URL.

### Alternative: Direct HTML

If you have access to the site's HTML, add before `</body>`:

```html
<script>window.FAVORAD_CHATBOT_URL = 'https://your-server-url.com';</script>
<script src="https://your-server-url.com/widget/widget.js"></script>
```

## Customization

| Setting | File | Description |
|---------|------|-------------|
| Bot personality | `.env` → `SYSTEM_PROMPT` | Change what the bot knows and how it behaves |
| AI model | `.env` → `OPENAI_MODEL` | `gpt-4o-mini` (cheap), `gpt-4o` (smarter) |
| Colors & styling | `public/widget.js` | Edit the CSS in the `styles.textContent` section |
| Rate limiting | `server.js` | Adjust `max` and `windowMs` in `chatLimiter` |

## Cost Estimate

Using `gpt-4o-mini` at ~$0.15 per 1M input tokens:
- ~1,000 conversations/day ≈ **$1-3/month**
- Very affordable for most websites
