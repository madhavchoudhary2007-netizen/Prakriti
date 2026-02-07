import { Router } from 'express';
import { ChatbotEngine } from '../chatbot/engine.js';

const router = Router();
let engine;

function getEngine() {
  if (!engine) {
    engine = new ChatbotEngine();
    engine.initialize();
  }
  return engine;
}

// POST /api/chat
router.post('/', (req, res) => {
  const { message, context } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const chatEngine = getEngine();
  const response = chatEngine.processMessage(message.trim(), context || {});

  res.json(response);
});

// GET /api/chat/suggestions - Get suggested queries
router.get('/suggestions', (req, res) => {
  res.json({
    suggestions: [
      'What are the medicinal uses of Ashwagandha?',
      'Which plants help with anxiety?',
      'Tell me about Tulsi',
      'List nervine tonic plants',
      'Which plants are used for skin problems?',
      'What is the scientific name of Neem?',
      'Show plants from the Ayurvedic tradition',
      'Which plants affect neurotransmitters?',
      'What plants help with digestion?',
      'Tell me about bioelectric properties of Brahmi',
    ],
  });
});

export default router;
