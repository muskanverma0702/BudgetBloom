# Expense Budget Tracker — Backend

Express.js + MongoDB backend for the Expense Budget Tracker.

## Scripts

- `npm run dev` — start server with auto-restart on code changes
- `npm start` — start server normally

## Setup

1. Create a MongoDB Atlas cluster
2. Copy your connection string into `.env` as `MONGO_URI`
3. Run `npm install`
4. Run `npm run dev`

## Folder Structure

```
backend/
├── server.js          # Entry point — creates Express app, connects MongoDB
├── config/            # (coming) db connection, env config
├── models/            # (coming) Mongoose schemas (User, Transaction, Budget)
├── routes/            # (coming) API route definitions
├── controllers/       # (coming) route handler logic
├── middleware/        # (coming) auth, error handlers
├── .env               # secrets (gitignored)
└── package.json
```
