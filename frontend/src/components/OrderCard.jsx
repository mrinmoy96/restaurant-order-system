import { advanceStatus, deleteOrder } from '../api';

const STATUS_FLOW = ['Preparing', 'Ready', 'Completed'];

const NEXT_LABEL = {
  Preparing: '→ Ready',
  Ready: '→ Completed',
  Completed: null,
};

function formatTime(dt) {
  const d = new Date(dt.replace(' ', 'T') + 'Z');
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function OrderCard({ order, onUpdated, onDeleted }) {
  const idx = STATUS_FLOW.indexOf(order.status);

  async function handleAdvance() {
    try {
      const updated = await advanceStatus(order.id);
      onUpdated(updated);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete order #${order.id}?`)) return;
    try {
      await deleteOrder(order.id);
      onDeleted(order.id);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="order-card">
      <div className="order-card-top">
        <div>
          <div className="order-id">Order #{order.id}</div>
          <div className="order-name">{order.customer_name}</div>
        </div>
        <span className={`badge badge-${order.status}`}>{order.status}</span>
      </div>

      {/* Status progress track */}
      <div className="status-track">
        {STATUS_FLOW.map((s, i) => (
          <span key={s} style={{ display: 'flex', alignItems: 'center' }}>
            <span className={`track-step ${i < idx ? 'done' : i === idx ? 'active' : ''}`}>{s}</span>
            {i < STATUS_FLOW.length - 1 && <span className="track-sep">›</span>}
          </span>
        ))}
      </div>

      {/* Items */}
      <div className="order-items">
        {order.items.map((item, i) => (
          <span key={i} className="order-item-chip">{item}</span>
        ))}
      </div>

      {/* Footer */}
      <div className="order-footer">
        <span className="order-time">{formatTime(order.created_at)}</span>
        <div className="order-actions">
          <button className="btn btn-delete" onClick={handleDelete} title="Delete order">🗑</button>
          {NEXT_LABEL[order.status] && (
            <button className="btn btn-advance" onClick={handleAdvance}>
              {NEXT_LABEL[order.status]}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
