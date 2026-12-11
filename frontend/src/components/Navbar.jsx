function Navbar({ onLogout }) {
  function handleLogout() {
    localStorage.removeItem('token')
    onLogout()
  }

  return (
    <nav className="navbar">
      <a className="logo" href="#top">
        BudgetBloom
      </a>

      <div className="nav-links">
        <a href="#dashboard">Dashboard</a>
        <a href="#transactions">Transactions</a>
        <a href="#budgets">Budgets</a>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar