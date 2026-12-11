# Expense Budget Tracker — Project Roadmap

## Architecture

```
React Frontend (Vite)
       ↓
   HTTP / Fetch API
       ↓
Express.js Backend (REST API)
       ↓
   JWT Auth Middleware
       ↓
MongoDB (Mongoose ODM)
       ↓
Response / JSON
```

## Tech Stack

| Layer        | Technology               |
|-------------|--------------------------|
| Frontend    | React 19 + Vite          |
| Styling     | CSS (existing)           |
| Backend     | Express.js (Node.js)     |
| Database    | MongoDB                  |
| Auth        | JWT (JSON Web Tokens)    |
| ORM/ODM     | Mongoose                 |
| Validation  | express-validator        |
| Environment | dotenv                   |
| Passwords   | bcrypt                   |

---

## Phase 1 — Foundation (No AI, No background processing)

### 10-Day Plan (5 hours/day)

**Day 1 — Project Setup + MongoDB**
- [ ] Install MongoDB (Docker or Atlas)
- [ ] Set up Express.js server
- [ ] Connect MongoDB with Mongoose
- [ ] Test connection
- [ ] Understand the full request flow

**Day 2 — User Model + Authentication**
- [ ] Create User model (Mongoose schema)
- [ ] Implement signup (register)
- [ ] Implement login
- [ ] Implement JWT token generation
- [ ] Implement auth middleware
- [ ] Test protected routes

**Day 3 — Transaction Model + CRUD**
- [ ] Design Transaction schema
- [ ] Create transaction (POST)
- [ ] Read transactions (GET all, GET one)
- [ ] Update transaction (PUT)
- [ ] Delete transaction (DELETE)
- [ ] User isolation (User A can't see User B's data)

**Day 4 — Categories + Validation**
- [ ] Add categories to transactions
- [ ] Server-side validation (express-validator)
- [ ] Input sanitization
- [ ] Error handling middleware
- [ ] Test all edge cases

**Day 5 — Search + Filters + Pagination**
- [ ] Search transactions by title/description
- [ ] Filter by category, type (income/expense), date range
- [ ] Pagination (limit, skip, page numbers)
- [ ] Sort by date, amount

**Day 6 — Budget Limits**
- [ ] Budget model (per category, per month)
- [ ] CRUD for budgets
- [ ] Check if spending exceeds budget
- [ ] Budget summary endpoint

**Day 7 — Frontend Integration**
- [ ] React ↔ Express API connection
- [ ] Login/Signup pages
- [ ] Transaction list (fetch from API)
- [ ] Add transaction form (POST to API)
- [ ] Protected routes (redirect if not logged in)

**Day 8 — Profile + Password**
- [ ] User profile endpoint
- [ ] Update profile
- [ ] Change password (with old password verification)
- [ ] Frontend profile page

**Day 9 — Testing**
- [ ] Unit tests for models
- [ ] API integration tests
- [ ] Auth tests (token validation)
- [ ] Permission tests (user isolation)
- [ ] CRUD correctness tests

**Day 10 — Polish**
- [ ] Error handling (frontend + backend)
- [ ] Loading states
- [ ] Empty states
- [ ] Responsive design fixes
- [ ] Final review

---

## Phase 2 — Intelligence
- Spending charts and analytics
- Monthly/weekly spending breakdown
- Budget alerts

## Phase 3 — Advanced
- CSV/PDF export
- Background jobs (Node.js worker threads or Bull queue)
- AI-powered spending insights
- Receipt scanning (OCR)

---

## Security Requirements

User A must NOT be able to:
- View User B's transactions
- Edit User B's transactions
- Delete User B's transactions
- Access User B's budget

Authentication = Who are you? (JWT)
Authorization = What are you allowed to do? (ownership checks)

---

## Medical/Financial Safety

This is an informational expense-tracking project.
Use synthetic/sample data during development.
Do not present AI output as financial advice.
Encourage users to consult financial professionals.
