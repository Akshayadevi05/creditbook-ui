
import { reminderLink, reminderText } from '../utils/whatsapp'

export default function ReminderModal({ customer, shopName, onClose }) {
  return (
    <div className="modal d-block" style={{ background: 'rgba(15, 23, 42, 0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">WhatsApp reminder</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>

          <div className="modal-body">
            <p className="text-muted small mb-2">
              WhatsApp opens with this message for {customer.name} ({customer.phone}):
            </p>

            <pre
              className="bg-light p-3 rounded"
              style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}
            >
              {reminderText(customer, shopName)}
            </pre>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-light" onClick={onClose}>
              Cancel
            </button>

            <a
              className="btn btn-success"
              href={reminderLink(customer, shopName)}
              target="_blank"
              rel="noreferrer"
              onClick={onClose}
            >
              Send on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
