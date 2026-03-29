const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

const defaultServiceAccountPath = path.resolve(__dirname, '../../firebase-service-account.json');
const configuredPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
  ? path.resolve(process.cwd(), process.env.FIREBASE_SERVICE_ACCOUNT_PATH)
  : defaultServiceAccountPath;

const loadServiceAccount = () => {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    } catch (err) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.');
    }
  }

  if (fs.existsSync(configuredPath)) {
    return JSON.parse(fs.readFileSync(configuredPath, 'utf8'));
  }

  throw new Error(
    [
      `Firebase service account not found at: ${configuredPath}`,
      'Set FIREBASE_SERVICE_ACCOUNT_PATH in .env, or place firebase-service-account.json in backend root,',
      'or set FIREBASE_SERVICE_ACCOUNT_JSON with the full JSON credentials.',
    ].join(' ')
  );
};

admin.initializeApp({
  credential: admin.credential.cert(loadServiceAccount()),
});

module.exports = admin;
