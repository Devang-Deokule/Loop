/**
 * Minimal validation middleware — no extra libraries.
 *
 * Usage:
 *   validate({
 *     name:     { required: true, type: 'string' },
 *     calories: { required: true, type: 'number', min: 0, max: 10000 },
 *     meal:     { required: true, enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
 *   })
 */
const validate = (rules) => (req, res, next) => {
  const errors = [];

  for (const [field, checks] of Object.entries(rules)) {
    const val = req.body[field];

    if (checks.required && (val === undefined || val === null || val === '')) {
      errors.push(`${field} is required`);
      continue;
    }

    if (val !== undefined && val !== null && val !== '') {
      if (checks.type === 'number') {
        const n = Number(val);
        if (isNaN(n)) {
          errors.push(`${field} must be a number`);
        } else if (checks.min !== undefined && n < checks.min) {
          errors.push(`${field} must be >= ${checks.min}`);
        } else if (checks.max !== undefined && n > checks.max) {
          errors.push(`${field} must be <= ${checks.max}`);
        } else {
          req.body[field] = n; // coerce "250" → 250
        }
      }

      if (checks.type === 'string' && typeof val !== 'string') {
        errors.push(`${field} must be a string`);
      }

      if (checks.enum && !checks.enum.includes(val)) {
        errors.push(`${field} must be one of: ${checks.enum.join(', ')}`);
      }
    }
  }

  if (errors.length) return res.status(400).json({ errors });
  next();
};

module.exports = validate;
