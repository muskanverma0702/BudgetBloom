
import { useState } from "react";
import { API_BASE_URL } from "../config";

function CategoryForm({ onCategoryAdded }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const trimmedName = name.trim();

    if (!trimmedName) {
      setMessage("Please enter a category name.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/categories`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ name: trimmedName }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create category");
      }

      onCategoryAdded(data.category);
      setName("");
      setMessage("Category created successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="category-section">
      <p className="eyebrow">MANAGE CATEGORIES</p>
      <h2>Create a category</h2>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <label>Category Name</label>

        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Food, Travel, Shopping"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Add Category"}
        </button>
      </form>

      {message && <p>{message}</p>}
    </section>
  );
}

export default CategoryForm;
