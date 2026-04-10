const express = require('express');
const cors = require('cors');
const { getDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Valid status flow
const STATUS_FLOW = ['Preparing', 'Ready', 'Completed'];

function getNextStatus(current) {
  const idx = STATUS_FLOW.indexOf(current);
  return idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
}

// ─────────────────────────────────────────
// Routes
// ─────────────────────────────────────────

// GET /api/orders — list all orders (newest first)
app.get('/api/orders', (req, res) => {
  try {
    const db = getDb();
    const orders = db
      .prepare('SELECT * FROM orders ORDER BY created_at DESC')
      .all();
    // Parse items JSON string back to array
    const parsed = orders.map(o => ({ ...o, items: JSON.parse(o.items) }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id — single order
app.get('/api/orders/:id', (req, res) => {
  try {
    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ ...order, items: JSON.parse(order.items) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders — create order
// Body: { customer_name: string, items: string[] }
app.post('/api/orders', (req, res) => {
  try {
    const { customer_name, items } = req.body;

    if (!customer_name || typeof customer_name !== 'string' || !customer_name.trim()) {
      return res.status(400).json({ error: 'customer_name is required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items must be a non-empty array' });
    }

    const db = getDb();
    const result = db
      .prepare(
        'INSERT INTO orders (customer_name, items, status) VALUES (?, ?, ?)'
      )
      .run(customer_name.trim(), JSON.stringify(items), 'Preparing');

    const newOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ ...newOrder, items: JSON.parse(newOrder.items) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/orders/:id/status — advance to next status
app.patch('/api/orders/:id/status', (req, res) => {
  try {
    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const next = getNextStatus(order.status);
    if (!next) {
      return res.status(400).json({ error: `Order is already in final status: ${order.status}` });
    }

    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(next, order.id);
    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
    res.json({ ...updated, items: JSON.parse(updated.items) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/orders/:id — remove an order
app.delete('/api/orders/:id', (req, res) => {
  try {
    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
    res.json({ message: 'Order deleted', id: Number(req.params.id) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`🍽️  Restaurant API running at http://localhost:${PORT}`);
});
