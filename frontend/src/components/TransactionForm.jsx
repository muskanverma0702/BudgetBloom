
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config";

function TransactionForm({
  onAddTransaction,
  onUpdateTransaction,
  categories,
  editingTransaction,
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [categoryId, setCategoryId] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMessage("");
    setMessageType("");

    if (editingTransaction) {
      setTitle(editingTransaction.title);
      setAmount(editingTransaction.amount);

      setType(editingTransaction.type);

      const selectedCategoryId =
        typeof editingTransaction.categoryId === "object"
          ? editingTransaction.categoryId?._id
          : editingTransaction.categoryId;

      setCategoryId(selectedCategoryId || "");
    }
  }, [editingTransaction]);

  function resetForm() {
    setTitle("");
    setAmount("");
    setType("expense");
    setCategoryId("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      setMessage("Please enter a description.");
      setMessageType("error");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setMessage("Please enter an amount greater than zero.");
      setMessageType("error");
      return;
    }

    if (!categoryId) {
      setMessage("Please select a category.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const url = editingTransaction
        ? `${API_BASE_URL}/api/transactions/${editingTransaction._id}`
        : `${API_BASE_URL}/api/transactions`;

      const method = editingTransaction ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          title: trimmedTitle,
          amount: numericAmount,
          type,
          categoryId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save transaction");
      }

      if (editingTransaction) {
        onUpdateTransaction(data.transaction);
        setMessage("Transaction updated successfully!");
      } else {
        onAddTransaction(data.transaction);
        setMessage("Transaction added successfully!");
      }

      setMessageType("success");
      resetForm();
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="transaction-form-section" id="transactions">
      <p className="eyebrow">NEW TRANSACTION</p>
      <h2>{editingTransaction ? "Edit transaction" : "Add a transaction"}</h2>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <label htmlFor="title">Description</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Example: Grocery shopping"
          required
        />

        <label htmlFor="amount">Amount</label>
        <input
          id="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Example: 500"
          required
        />

        <label htmlFor="type">Type</label>
        <select
          id="type"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <label htmlFor="category">Category</label>

        <select
          id="category"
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

        <button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : editingTransaction
              ? "Update transaction"
              : "Add transaction"}
        </button>

        {editingTransaction && (
          <button
            type="button"
            onClick={() => {
              resetForm();
              onUpdateTransaction(null);
            }}
          >
            Cancel editing
          </button>
        )}
      </form>

      {message && (
        <p
          role="status"
          style={{
            color: messageType === "success" ? "green" : "red",
            marginTop: "12px",
          }}
        >
          {message}
        </p>
      )}
    </section>
  );
}

export default TransactionForm;
