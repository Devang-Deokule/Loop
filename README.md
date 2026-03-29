# Loop Backend

Node.js + Express + MongoDB backend for the Loop fitness tracking app.

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Fill in your values:
- `MONGODB_URI` — from MongoDB Atlas
- `GOOGLE_VISION_API_KEY` — from Google Cloud Console

### 3. Add Firebase service account
1. Go to Firebase Console → Project Settings → Service Accounts
2. Click **Generate new private key**
3. Save the downloaded JSON as `firebase-service-account.json` in the project root
   (same level as `package.json`)

Alternative options:
- Set `FIREBASE_SERVICE_ACCOUNT_PATH` in `.env` to a custom JSON path
- Or set `FIREBASE_SERVICE_ACCOUNT_JSON` in `.env` with full JSON credentials

### 4. Run the server
```bash
# Development (auto-restarts on file change)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:5000`

---

## Folder Structure

```
src/
├── config/         # DB + Firebase init
├── middleware/     # auth, validate, rateLimiter, errorHandler
├── models/         # Mongoose schemas
├── controllers/    # Route logic
├── routes/         # Express routers
└── services/       # OCR, push notifications, cron jobs
```

---

## API Endpoints

| Method | Endpoint                | Auth | Description               |
|--------|-------------------------|------|---------------------------|
| POST   | /user/register          | ✅   | Register user after signup |
| PATCH  | /user/push-token        | ✅   | Update Expo push token     |
| GET    | /food/today             | ✅   | Get today's food log       |
| POST   | /food/add               | ✅   | Add food item              |
| DELETE | /food/item/:id          | ✅   | Remove food item           |
| POST   | /workout/start          | ✅   | Start workout session      |
| POST   | /workout/add-exercise   | ✅   | Add exercise to session    |
| POST   | /workout/add-set        | ✅   | Log a set (weight + reps)  |
| POST   | /workout/finish         | ✅   | Complete workout            |
| GET    | /workout/history        | ✅   | Paginated workout history  |
| GET    | /workout/active         | ✅   | Current active session     |
| POST   | /ocr/scan               | ✅   | Scan food label image      |
| POST   | /progress/weight        | ✅   | Log body weight            |
| GET    | /progress               | ✅   | Get all progress data      |

All protected endpoints require:
```
Authorization: Bearer <firebase_id_token>
```

---

## Deployment (Railway / Render)

1. Push this folder to a GitHub repository
2. Create new project on Railway or Render → connect the repo
3. Add all environment variables from `.env` in the dashboard
4. Done — the service URL is your `BASE_URL` for the frontend

---

## Notes

- Android emulator uses `10.0.2.2` to reach `localhost` on your machine
- OCR endpoint is rate-limited to 10 requests / 15 min per IP
- Push notifications fire on: workout complete + daily 8 AM reminder
