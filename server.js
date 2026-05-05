require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const OpenAI = require('openai');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Security ---
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['https://www.favorad.in', 'https://favorad.in'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, health checks, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  }
}));

app.use(express.json({ limit: '16kb' }));

// Rate limit: 20 messages per minute per IP
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment.' }
});

// --- Serve the widget file ---
app.use('/widget', express.static(path.join(__dirname, 'public')));

// --- OpenAI setup ---
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT || `You are a helpful AI assistant for FavorAd (favorad.in). 
You help visitors with questions about the business, services, and general inquiries.
Be friendly, concise, and professional. If you don't know something specific about the business, 
say so and offer to connect them with the team.
When appropriate, ask for the visitor's name and email so the team can follow up.`;

// --- Chat endpoint ---
app.post('/api/chat', chatLimiter, async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    // Validate and sanitize messages
    const sanitized = messages.slice(-20).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content).slice(0, 2000)
    }));

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...sanitized
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
    res.json({ reply });
  } catch (err) {
    console.error('Chat error:', err.message);
    if (err.status === 429) {
      return res.status(429).json({ error: 'AI service is busy. Please try again shortly.' });
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// --- Root route ---
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'FavorAd Chatbot API' });
});

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Chatbot server running on port ${PORT}`);
});
