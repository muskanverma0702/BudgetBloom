
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config";

function BudgetSection({ categories, refreshKey }) {
  const [budgets, setBudgets] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  async function fetchBudgets() {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/budgets`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch budgets");
      }

      const budgetDetails = await Promise.all(
        data.budgets.map(async (budget) => {
          const id =
            typeof budget.categoryId === "object"
              ? budget.categoryId._id
              : budget.categoryId;

          const summaryResponse = await fetch(
            `${API_BASE_URL}/api/budgets/summary?categoryId=${id}&month=${budget.month}&year=${budget.year}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const summary = await summaryResponse.json();

          return {
            ...budget,
            summary: summaryResponse.ok
              ? summary
              : {
                  budget: budget.amount,
                  spent: 0,
                  remaining: budget.amount,
                  percentageUsed: 0,
                },
          };
        })
      );

      setBudgets(budgetDetails);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    fetchBudgets();
  }, [refreshKey]);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/budgets`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            categoryId,
            amount: Number(amount),
            month: Number(month),
            year: Number(year),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create budget");
      }

      setMessage("Budget created successfully!");

      setCategoryId("");
      setAmount("");

      await fetchBudgets();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="budget-section" id="budgets">
      <p className="eyebrow">YOUR BUDGETS</p>
      <h2>Manage your monthly budgets</h2>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <label>Category</label>

        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          required
        >
          <option value="">Select category</option>

          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>

        <label>Budget Amount (₹)</label>

        <input
          type="number"
          min="1"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Enter budget amount"
          required
        />

        <label>Month</label>

        <select
          value={month}
          onChange={(event) => setMonth(event.target.value)}
        >
          {Array.from({ length: 12 }, (_, index) => (
            <option key={index + 1} value={index + 1}>
              {new Date(2000, index).toLocaleString("en-IN", {
                month: "long",
              })}
            </option>
          ))}
        </select>

        <label>Year</label>

        <input
          type="number"
          min="2020"
          value={year}
          onChange={(event) => setYear(event.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Create Budget"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <div className="budget-list">
        <h3>Your Saved Budgets</h3>

        {budgets.length === 0 ? (
          <p>No budgets created yet.</p>
        ) : (
          budgets.map((budget) => (
            <div className="budget-card" key={budget._id}>
              <h3>
                {budget.categoryId?.name || "Category"} -{" "}
                {new Date(2000, budget.month - 1).toLocaleString("en-IN", {
                  month: "long",
                })}{" "}
                {budget.year}
              </h3>

              <p>Budget: ₹{budget.summary.budget}</p>
              <p>Spent: ₹{budget.summary.spent}</p>
              <p>Remaining: ₹{budget.summary.remaining}</p>
              <p>
                Used: {budget.summary.percentageUsed.toFixed(1)}%
              </p>
              {budget.summary.spent > budget.summary.budget && (
                <p role="alert" className="budget-warning">
                  Budget exceeded! You have spent ₹{(budget.summary.spent - budget.summary.budget).toLocaleString("en-IN")} over your limit.
                </p>
              )}

              <progress
                value={Math.min(budget.summary.percentageUsed, 100)}
                max="100"
              />
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default BudgetSection;
