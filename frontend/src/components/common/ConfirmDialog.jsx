export default function ConfirmDialog({
  message = "Are you sure?",
  title = "Confirm action",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}) {
  return (
    <div className="confirm-dialog">
      <div>
        <h3>{title}</h3>
        <p>{message}</p>
      </div>
      <div className="confirm-actions">
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
        )}
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
