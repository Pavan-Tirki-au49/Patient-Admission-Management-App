function ConfirmDialog({ patient, onCancel, onConfirm }) {
  if (!patient) return null

  return (
    <div className="modal-overlay">
      <div className="modal-dialog confirm-dialog" role="dialog" aria-modal="true">
        <p>Are you sure you want to delete {patient.name}?</p>
        <div className="form-actions">
          <button type="button" onClick={onCancel}>Cancel</button>
          <button type="button" className="delete-button" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
