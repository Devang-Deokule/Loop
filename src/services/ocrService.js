const axios = require('axios');

const VISION_API_URL = `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_VISION_API_KEY}`;

// Main entry — called by ocrController
const extractNutrition = async (imageBase64) => {
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');

  const requestBody = {
    requests: [
      {
        image: { content: base64Data },
        features: [{ type: 'TEXT_DETECTION', maxResults: 1 }],
      },
    ],
  };

  const response  = await axios.post(VISION_API_URL, requestBody);
  const annotation = response.data.responses[0];

  if (!annotation || !annotation.fullTextAnnotation) {
    return { name: '', calories: 0, protein: 0, note: 'No text found in image', confidence: 'low' };
  }

  const rawText = annotation.fullTextAnnotation.text;
  const parsed  = parseNutritionText(rawText);

  return { ...parsed, rawText };
};

const parseNutritionText = (text) => {
  // Normalize: collapse newlines that appear between a label and its value
  // e.g. "Calories\n250" → "Calories 250"
  const normalized = text
    .replace(/\r/g, '')
    .replace(/([A-Za-z])\n(\d)/g, '$1 $2')
    .replace(/\n/g, ' ');

  const lower = normalized.toLowerCase();

  // ── Calories ──────────────────────────────────────────────────────────────
  // Skip "Calories from Fat", handle kJ conversion
  let calories = 0;
  const calMatches = [...lower.matchAll(/(?:calories|energy)[:\s]*(\d+)\s*(kcal|kj)?/gi)];
  for (const m of calMatches) {
    const context = lower.substring(Math.max(0, m.index - 5), m.index + 25);
    if (context.includes('from fat')) continue;
    let val = parseInt(m[1]);
    if (m[2] && m[2].toLowerCase() === 'kj') val = Math.round(val / 4.184); // kJ → kcal
    calories = val;
    break;
  }

  // ── Protein ───────────────────────────────────────────────────────────────
  let protein = 0;
  const protMatch = lower.match(/proteins?[:\s]+(\d+\.?\d*)\s*g/);
  if (protMatch) protein = parseFloat(protMatch[1]);

  // ── Serving size warning ───────────────────────────────────────────────────
  const hasPer100g    = /per\s*100\s*g/i.test(text);
  const hasPerServing = /per\s*serving/i.test(text);
  let note = null;
  if (hasPer100g && !hasPerServing) {
    note = 'Values are per 100g — adjust for your actual serving size';
  }

  // ── Food name: first clean alphabetic line ────────────────────────────────
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const name  = lines.find((l) => /^[a-zA-Z\s&''-]{3,}$/.test(l)) || 'Scanned Food';

  return {
    name,
    calories,
    protein,
    note,
    confidence: calories > 0 && protein > 0 ? 'high' : 'low',
  };
};

module.exports = { extractNutrition };
