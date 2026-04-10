import { useState, useEffect, useCallback } from 'react';
import './index.css';
import NewOrderForm from './components/NewOrderForm';
import OrderCard from './components/OrderCard';
import { fetchOrders } from './api';

const ALL_FILTERS = ['All', 'Preparing', 'Ready', 'Completed'];

export default function App() {
  const [orders, setOrders]   = useState([]);
  const [filter, setFilter]   = useState('All');
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts]   = useState([]);

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch(() => toast('Could not load orders. Is the server running?', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  function handleCreated(order) {
    setOrders(prev => [order, ...prev]);
    toast(`Order #${order.id} placed for ${order.customer_name}`);
  }

  function handleUpdated(updated) {
    setOrders(prev => prev.map(o => (o.id === updated.id ? updated : o)));
    toast(`Order #${updated.id} is now ${updated.status}`);
  }

  function handleDeleted(id) {
    setOrders(prev => prev.filter(o => o.id !== id));
    toast(`Order #${id} deleted`);
  }

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  const counts = {
    Preparing: orders.filter(o => o.status === 'Preparing').length,
    Ready:     orders.filter(o => o.status === 'Ready').length,
    Completed: orders.filter(o => o.status === 'Completed').length,
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <h1>Resto <span>Orders</span></h1>
          <div className="header-sub">Kitchen Management System</div>
        </div>
        <div className="header-stats">
          <div className="stat">
            <div className="stat-num" style={{ color: 'var(--amber)' }}>{counts.Preparing}</div>
            <div className="stat-label">Preparing</div>
          </div>
          <div className="stat">
            <div className="stat-num" style={{ color: 'var(--green)' }}>{counts.Ready}</div>
            <div className="stat-label">Ready</div>
          </div>
          <div className="stat">
            <div className="stat-num" style={{ color: 'var(--slate)' }}>{counts.Completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      </header>

      {/* New Order Form */}
      <NewOrderForm onCreated={handleCreated} />

      {/* Filter Tabs */}
      <h2 className="section-title">Active Orders</h2>
      <div className="filters">
        {ALL_FILTERS.map(f => (
          <button
            key={f}
            className={`filter-btn${filter === f ? ' active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f} {f !== 'All' && `(${counts[f] ?? 0})`}
          </button>
        ))}
      </div>

      {/* Orders Grid */}
      {loading ? (
        <div className="loading">Loading orders…</div>
      ) : (
        <div className="orders-grid">
          {filtered.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🍽️</div>
              <h3>No orders here</h3>
              <p>{filter === 'All' ? 'Place an order above to get started.' : `No orders with status "${filter}".`}</p>
            </div>
          ) : (
            filtered.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ))
          )}
        </div>
      )}

      {/* Toasts */}
      <div className="toast-wrapper">
        {toasts.map(t => (
          <div key={t.id} className={`toast${t.type === 'error' ? ' error' : ''}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
