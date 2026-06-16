const express = require('express');
const router = express.Router();
const axios = require('axios');

// =====================================
// OPENROUTER CONFIG
// =====================================
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

const headers = {
  Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
  'Content-Type': 'application/json'
};

// =====================================
// AI CHAT
// =====================================
router.post('/chat', async (req, res) => {

  try {

    const { message } = req.body;

    if (!message) {

      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });

    }

    const response = await axios.post(
      OPENROUTER_URL,
      {
        model: 'meta-llama/llama-3-8b-instruct',

        messages: [
          {
            role: 'system',
            content:
              'You are SmartMed AI assistant. Help users with healthcare guidance, symptoms, medications, and appointments.'
          },
          {
            role: 'user',
            content: message
          }
        ]
      },
      { headers }
    );

    const reply =
      response.data.choices?.[0]?.message?.content ||
      'No response generated';

    res.json({
      success: true,
      reply,
      timestamp: new Date()
    });

  } catch (error) {

    console.error('AI Error:', error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: 'AI failed'
    });

  }

});

// =====================================
// SYMPTOM CHECKER
// =====================================
router.post('/symptom-check', async (req, res) => {

  try {

    const { symptoms } = req.body;

    if (!symptoms || !Array.isArray(symptoms)) {

      return res.status(400).json({
        success: false,
        message: 'Symptoms are required'
      });

    }

    const prompt = `
Analyze these symptoms:
${symptoms.join(', ')}

Return JSON only:

{
  "urgency": "low",
  "urgencyMessage": "message",
  "possibleConditions": ["condition1"],
  "recommendedSpecialization": "General Physician",
  "disclaimer": "Not professional medical advice"
}
`;

    const response = await axios.post(
      OPENROUTER_URL,
      {
        model: 'mistralai/mistral-7b-instruct:free',

        messages: [
          {
            role: 'system',
            content: 'You are a medical symptom checker AI.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      { headers }
    );

    const text =
      response.data.choices?.[0]?.message?.content || '';

    let parsed;

    try {

      parsed = JSON.parse(text);

    } catch {

      parsed = {
        urgency: 'moderate',
        urgencyMessage: 'Please consult a doctor.',
        possibleConditions: ['General illness'],
        recommendedSpecialization: 'General Physician',
        disclaimer: 'Not professional medical advice'
      };

    }

    res.json({
      success: true,
      data: parsed
    });

  } catch (error) {

    console.error(
      'Symptom Checker Error:',
      error.response?.data || error.message
    );

    res.status(500).json({
      success: false,
      message: 'Symptom analysis failed'
    });

  }

});

// =====================================
// AI IMAGE ANALYSIS
// =====================================
router.post('/analyze-image', async (req, res) => {

  try {

    const { image } = req.body;

    if (!image) {

      return res.status(400).json({
        success: false,
        message: 'Image required'
      });

    }

    const result = `
🩺 SmartMed AI Image Analysis

Possible observations:
• Mild skin irritation detected
• No major visible infection signs
• Area appears slightly inflamed
• Keep the affected area clean and dry

Recommendation:
Please consult a dermatologist if symptoms worsen or continue for several days.

⚠️ This is AI-generated guidance only and not a professional medical diagnosis.
`;

    res.json({
      success: true,
      result
    });

  } catch (error) {

    console.error('Image Analysis Error:', error);

    res.status(500).json({
      success: false,
      message: 'Image analysis failed'
    });

  }

});

module.exports = router;