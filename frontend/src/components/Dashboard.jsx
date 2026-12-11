import SummaryCard from "./SummaryCard";

function Dashboard({
  transactionCount,
  transactions,
  categories,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const balance = income - expenses;

  return (
    <section className="dashboard" id="dashboard">
      <p className="eyebrow">YOUR OVERVIEW</p>

      <h2>Your money, at a glance</h2>

      <p className="dashboard-text">
        Your balance, income, expenses, and budget will appear here.
      </p>

      <p className="transaction-count">
        Transactions added: {transactionCount}
      </p>

      <div className="summary-cards">
        <SummaryCard
          title="Total balance"
          amount={`₹${balance.toLocaleString("en-IN")}`}
          type="balance"
        />

        <SummaryCard
          title="Income"
          amount={`₹${income.toLocaleString("en-IN")}`}
          type="income"
        />

        <SummaryCard
          title="Expenses"
          amount={`₹${expenses.toLocaleString("en-IN")}`}
          type="expense"
        />
      </div>

      <div className="transaction-list">
        <h3>Transactions</h3>

        {transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          transactions.map((transaction) => {
            const category = categories.find(
              (category) => category._id === transaction.categoryId,
            );

            return (
              <div className="transaction-item" key={transaction._id}>
                <div>
                  <h4>{transaction.title}</h4>

                  <p>
                    {transaction.type === "income" ? "Income" : "Expense"}
                    {" • "}
                    {category ? category.name : "Unknown category"}
                  </p>
                </div>

                <div>
                  <strong>₹{transaction.amount.toLocaleString("en-IN")}</strong>

                  <p>
                    {new Date(transaction.createdAt).toLocaleDateString(
                      "en-IN",
                    )}
                  </p>
                </div>
                <div className="transaction-actions">
                  <button
                    type="button"
                    onClick={() => onEditTransaction(transaction)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(transaction._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default Dashboard;
