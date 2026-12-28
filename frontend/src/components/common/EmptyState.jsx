export default function EmptyState({ message = "Nothing to show yet." }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">--</div>
      <p>{message}</p>
    </div>
  );
}
