import { useState } from 'react';
import { createOrder } from '../api';

export default function NewOrderForm({ onCreated }) {
  const [name, setName]       = useState('');
  const [itemInput, setItemInput] = useState('');
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  function addItem() {
    const v = itemInput.trim();
    if (!v) return;
    setItems(prev => [...prev, v]);
    setItemInput('');
  }

  function removeItem(idx) {
    setItems(prev => prev.filter((_, i) => i !== idx));
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') { e.preventDefault(); addItem(); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name.trim())        return setError('Customer name is required.');
    if (items.length === 0)  return setError('Add at least one item.');

    setLoading(true);
    try {
      const order = await createOrder({ customer_name: name.trim(), items });
      onCreated(order);
      setName('');
      setItems([]);
      setItemInput('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-card">
      <h2 className="section-title">New Order</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label>Customer Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Table 4 / John"
            />
          </div>

          <div className="field">
            <label>Add Items</label>
            <div className="items-row">
              <input
                value={itemInput}
                onChange={e => setItemInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. Margherita Pizza"
              />
              <button type="button" className="btn btn-icon" onClick={addItem} title="Add item">+</button>
            </div>

            <div className="item-tag-list">
              {items.map((item, i) => (
                <span className="item-tag" key={i}>
                  {item}
                  <button type="button" onClick={() => removeItem(i)}>×</button>
                </span>
              ))}
              {items.length === 0 && (
                <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>No items added yet</span>
              )}
            </div>
          </div>
        </div>

        <div className="form-footer">
          {error ? <span className="error-msg">{error}</span> : <span />}
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Placing…' : '🍽 Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
