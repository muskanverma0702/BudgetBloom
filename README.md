# BudgetBloom – Expense & Budget Tracker

**BudgetBloom** is a full-stack personal finance management web application that helps users track income, manage expenses, set monthly budgets, and monitor their spending.

🚀 **Live Website:** [https://budget-bloom-vert.vercel.app/](https://budget-bloom-vert.vercel.app/)

## ✨ Features

- 🔐 User Registration and Login
- 💰 Income and Expense Tracking
- 📊 Expense Summary and Dashboard
- 🗂️ Custom Expense Categories
- 🎯 Monthly Budget Management
- ⚠️ Budget Exceeded Notifications
- ✏️ Edit and Delete Transactions
- 👤 Individual User Accounts
- 📱 Responsive User Interface
- ☁️ Cloud Deployment

## 🛠️ Tech Stack

**Frontend**

- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**

- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

**Database**

- MongoDB Atlas
- Mongoose

**Deployment**

- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database Hosting

## 🏗️ Project Architecture

```text
BudgetBloom
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/muskanverma0702/BudgetBloom.git
cd BudgetBloom
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5005
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5005
```

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🔒 Security

- Passwords are hashed using bcrypt.
- JWT authentication is used to protect private routes.
- User-specific data is maintained through authenticated requests.
- Environment variables are used to store sensitive configuration.

**Note:** Never upload `.env` files, database passwords, JWT secrets, or API credentials to GitHub.

## 🌐 Live Demo

Try BudgetBloom here:

[**https://budget-bloom-vert.vercel.app/**](https://budget-bloom-vert.vercel.app/)

Create an account and start managing your personal finances!

## 👩‍💻 Author

**Muskan Verma**

B.Tech – Information Technology

[GitHub Profile](https://github.com/muskanverma0702)

---

⭐ If you find this project useful, consider giving the repository a star!
