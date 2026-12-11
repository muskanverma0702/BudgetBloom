import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import Transaction from "./models/Transaction.js";
import User from "./models/User.js";
import Category from "./models/Category.js";
import Budget from "./models/Budget.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import authMiddleware from "./middleware/authMiddleware.js";

dotenv.config();

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (for example, health checks).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);
app.use(express.json());

const PORT = process.env.PORT || 5005;
const MONGO_URI = process.env.MONGO_URI;

// MongoDB connection
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("\n✅ Connected to MongoDB\n"))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Expense Tracker API is running",
  });
});

// ==================== USER ====================


//gives the budget summary for specified user, category and time period
app.get("/api/budgets/summary", authMiddleware, async (req, res) => {
  try {
    const { categoryId, month, year } = req.query;
    const userId = req.userId;  

    const budget = await Budget.findOne({
      userId,
      categoryId,
      month,
      year,
    });

    if (!budget) {
      return res.status(404).json({
        message: "Budget not found",
      });
    }

    const startDate = new Date(year, month - 1, 1); //date range query
    const endDate = new Date(year, month, 1);

    const transactions = await Transaction.find({
      userId,
      categoryId,
      type: "expense",
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    });

    const spent = transactions.reduce(
      (total, transaction) => total + transaction.amount,
      0,
    );

    const remaining = budget.amount - spent;

    const percentageUsed =
      budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

    res.json({
      budget: budget.amount,
      spent,
      remaining,
      percentageUsed,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to calculate budget summary",
      error: error.message,
    });
  }
});
// ==================== CATEGORY ====================

app.post("/api/categories", authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;

    const category = await Category.create({
      name,
      userId: req.userId,
    });

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create category",
      error: error.message,
    });
  }
});

app.get("/api/categories", authMiddleware, async (req, res) => {
  try {
    const categories = await Category.find({
      userId: req.userId,
    }).sort({ createdAt: -1 });

    res.json({
      categories,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch categories",
      error: error.message,
    });
  }
});



app.post("/api/budgets", authMiddleware, async (req, res) => {
  try {
    const { categoryId, amount, month, year } = req.body;

    // Check category ownership
    const category = await Category.findOne({
      _id: categoryId,
      userId: req.userId,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Check whether this budget already exists
    const existingBudget = await Budget.findOne({
      userId: req.userId,
      categoryId,
      month,
      year,
    });

    let budget;
    let message;

    if (existingBudget) {
      // Update the existing budget
      budget = await Budget.findByIdAndUpdate(
        existingBudget._id,
        { amount },
        { new: true, runValidators: true }
      );

      message = "Existing budget updated successfully";
    } else {
      // Create a new budget
      budget = await Budget.create({
        userId: req.userId,
        categoryId,
        amount,
        month,
        year,
      });

      message = "Budget created successfully";
    }

    res.status(200).json({
      message,
      budget,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save budget",
      error: error.message,
    });
  }
});


//Get all budgets
app.get("/api/budgets", authMiddleware, async (req, res) => {
  try {
    const budgets = await Budget.find({
      userId: req.userId,
    })
      .populate("userId", "name email")
      .populate("categoryId", "name")
      .sort({ createdAt: -1 });

    res.json({
      budgets,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch budgets",
      error: error.message,
    });
  }
});

// Delete duplicate budgets for the same category and month
app.delete("/api/budgets/duplicates", authMiddleware, async (req, res) => {
  try {
    const budgets = await Budget.find({
      userId: req.userId,
    }).sort({ createdAt: 1 });

    const seen = new Set();
    const duplicateIds = [];

    for (const budget of budgets) {
      const key = `${budget.categoryId}-${budget.month}-${budget.year}`;

      if (seen.has(key)) {
        duplicateIds.push(budget._id);
      } else {
        seen.add(key);
      }
    }

    if (duplicateIds.length > 0) {
      await Budget.deleteMany({
        _id: { $in: duplicateIds },
        userId: req.userId,
      });
    }

    res.json({
      message: "Duplicate budgets removed successfully",
      deletedCount: duplicateIds.length,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to remove duplicate budgets",
      error: error.message,
    });
  }
});


// ==================== TRANSACTION ====================


app.post("/api/transactions", authMiddleware, async (req, res) => {
  try {
    const { categoryId, title, amount, type } = req.body;

    // Verify that this category belongs to the logged-in user
    const category = await Category.findOne({
      _id: categoryId,
      userId: req.userId,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    const transaction = await Transaction.create({
      userId: req.userId,
      categoryId,
      title,
      amount,
      type,
    });

    res.status(201).json({
      message: "Transaction created successfully",
      transaction,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create transaction",
      error: error.message,
    });
  }
});


// ==================== GET ALL TRANSACTIONS ====================

app.get("/api/transactions", authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      userId: req.userId,
    }).sort({ createdAt: -1 });

    res.json({
      transactions,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch transactions",
      error: error.message,
    });
  }
});

// ==================== GET TRANSACTIONS ====================Authentication

app.get("/api/transactions/:id", authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.json({
      transaction,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch transaction",
      error: error.message,
    });
  }
});

// ==================== UPDATE TRANSACTION ====================


app.put("/api/transactions/:id", authMiddleware, async (req, res) => {
  try {
    const { categoryId, title, amount, type } = req.body;

    // Validate required fields
    if (
      !categoryId ||
      !title ||
      !title.trim() ||
      amount === undefined ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !["income", "expense"].includes(type)
    ) {
      return res.status(400).json({
        message: "Please provide valid transaction details",
      });
    }

    // Check whether the category belongs to the logged-in user
    const category = await Category.findOne({
      _id: categoryId,
      userId: req.userId,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Update only the logged-in user's transaction
    const transaction = await Transaction.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId,
      },
      {
        categoryId,
        title: title.trim(),
        amount: Number(amount),
        type,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.json({
      message: "Transaction updated successfully",
      transaction,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update transaction",
      error: error.message,
    });
  }
});


app.delete("/api/transactions/:id", authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.json({
      message: "Transaction deleted successfully",
      transaction,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete transaction",
      error: error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Check whether user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // 4. Send response
    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Signup failed",
      error: error.message,
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // 2. Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // 3. Create JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // 4. Send response
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
});
