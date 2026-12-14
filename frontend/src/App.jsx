import { useEffect, useState } from "react";
import { API_BASE_URL } from "./config";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import "./App.css";
import Dashboard from "./components/Dashboard";
import TransactionForm from "./components/TransactionForm";
import Login from "./components/Login";
import BudgetSection from "./components/BudgetSection";
import CategoryForm from "./components/CategoryForm";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [transactionRefreshKey, setTransactionRefreshKey] = useState(0);
  const [categories, setCategories] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token")),
  );
  function handleAddCategory(newCategory) {
  setCategories((currentCategories) => [
    newCategory,
    ...currentCategories,
  ]);
  }

  useEffect(() => {
    if (!isLoggedIn) return;

    async function fetchData() {
      const token = localStorage.getItem("token");

      // Fetch transactions
      try {
        const response = await fetch(`${API_BASE_URL}/api/transactions`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch transactions");
        }

        setTransactions(data.transactions);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      }

      // Fetch categories
      try {
        const categoryResponse = await fetch(
          `${API_BASE_URL}/api/categories`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const categoryData = await categoryResponse.json();

        if (!categoryResponse.ok) {
          throw new Error(categoryData.message || "Failed to fetch categories");
        }

        console.log("Categories received:", categoryData.categories);

        setCategories(categoryData.categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    }

    fetchData();
  }, [isLoggedIn]);

  function handleAddTransaction(transaction) {
    setTransactions((currentTransactions) => [
      transaction,
      ...currentTransactions,
    ]);
    setTransactionRefreshKey((key) => key + 1);
  }

  function handleUpdateTransaction(updatedTransaction) {
  if (updatedTransaction === null) {
    setEditingTransaction(null);
    return;
  }

  setTransactions((currentTransactions) =>
    currentTransactions.map((transaction) =>
      transaction._id === updatedTransaction._id
        ? updatedTransaction
        : transaction,
    ),
  );

  setEditingTransaction(null);
  setTransactionRefreshKey((key) => key + 1);
  } 
  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  async function handleDeleteTransaction(transactionId) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/transactions/${transactionId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete transaction");
      }

      console.log("Transaction deleted:", data);

      setTransactions((currentTransactions) =>
        currentTransactions.filter(
          (transaction) => transaction._id !== transactionId,
        ),
      );
      setTransactionRefreshKey((key) => key + 1);
    } catch (error) {
      console.error("Error deleting transaction:", error);
    }
  }

  return (
    <>
      <Navbar onLogout={() => setIsLoggedIn(false)} />

      <main id="top">
        <Hero />

        <Dashboard
          transactionCount={transactions.length}
          transactions={transactions}
          categories={categories}
          onEditTransaction={setEditingTransaction}
          onDeleteTransaction={handleDeleteTransaction}
        />

        <CategoryForm onCategoryAdded={handleAddCategory} />

        <TransactionForm
          onAddTransaction={handleAddTransaction}
          onUpdateTransaction={handleUpdateTransaction}
          categories={categories}
          editingTransaction={editingTransaction}
        />
        <BudgetSection categories={categories} refreshKey={transactionRefreshKey} />
      </main>
    </>
  );
}

export default App;
