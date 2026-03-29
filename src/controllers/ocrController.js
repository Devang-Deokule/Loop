const ocrService = require('../services/ocrService');

// POST /ocr/scan
// Body: { imageBase64: "data:image/jpeg;base64,..." }
const scanFood = async (req, res, next) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'imageBase64 is required' });

    const result = await ocrService.extractNutrition(imageBase64);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { scanFood };
