# BFHL Challenge — Hierarchy Analyzer

REST API and frontend for the Chitkara Full Stack Engineering Challenge.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` with **your actual** credentials:

```env
USER_ID=yourfullname_ddmmyyyy
EMAIL_ID=your.email@chitkara.edu.in
COLLEGE_ROLL_NUMBER=YOUR_ROLL
PORT=3000
```

## Run locally

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## Test

```bash
npm test
```

## API

`POST /bfhl`

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

Returns identity fields, hierarchies, invalid entries, duplicate edges, and summary.

## Deploy (Render — recommended)

1. Push this repo to a public GitHub repository.
2. Create a new **Web Service** on [Render](https://render.com).
3. Connect the repo, set:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Add environment variables from `.env.example`.
5. Deploy — your API will be at `https://your-app.onrender.com/bfhl` and the frontend at the same origin.

## Deploy (Railway)

1. Import the GitHub repo on [Railway](https://railway.app).
2. Add env vars (`USER_ID`, `EMAIL_ID`, `COLLEGE_ROLL_NUMBER`).
3. Railway sets `PORT` automatically.

## Submission checklist

- [ ] Update `.env` / hosting env vars with your real `user_id`, `email_id`, and `college_roll_number`
- [ ] Push to a **public** GitHub repo
- [ ] Deploy API + frontend (same origin works best)
- [ ] Verify CORS and `POST /bfhl` from the hosted frontend
- [ ] Submit hosted API URL, frontend URL, and GitHub repo URL
