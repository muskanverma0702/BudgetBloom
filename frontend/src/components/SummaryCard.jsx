function SummaryCard({ title, amount, type }) {
  return (
    <article className={`summary-card ${type}`}>
      <p>{title}</p>
      <h3>{amount}</h3>
    </article>
  )
}

export default SummaryCard;