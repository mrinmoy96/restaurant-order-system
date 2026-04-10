# 🍽️ Resto — Restaurant Order Management System

A full-stack restaurant order management system built with **React**, **Node.js/Express**, and **SQLite**.

## Features

| Feature | Description |
|---|---|
| ➕ Create Orders | Add customer name + menu items |
| 🔄 Advance Status | Fixed flow: `Preparing → Ready → Completed` |
| 📋 View All Orders | Filter by status, live stats in header |
| 🗑 Delete Orders | Remove any order |
| 🔔 Toast Notifications | Instant feedback on every action |

## Status Flow

```
Preparing  →  Ready  →  Completed
```
Orders can only move **forward** — no skipping or reverting.

---

## Project Structure

```
restaurant-order-system/
├── backend/
│   ├── server.js      # Express API
│   ├── db.js          # SQLite setup (better-sqlite3)
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.jsx
    │   ├── index.js
    │   ├── index.css
    │   ├── api.js
    │   └── components/
    │       ├── NewOrderForm.jsx
    │       └── OrderCard.jsx
    └── package.json
```

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
npm start          # Starts on http://localhost:5000
# or: npm run dev  # With nodemon hot-reload
```

### 2. Frontend

```bash
cd frontend
npm install
npm start          # Starts on http://localhost:3000
```

The frontend proxies API calls to `localhost:5000` automatically.

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/orders` | List all orders |
| `GET` | `/api/orders/:id` | Get single order |
| `POST` | `/api/orders` | Create order |
| `PATCH` | `/api/orders/:id/status` | Advance status |
| `DELETE` | `/api/orders/:id` | Delete order |

### Create Order — Request Body

```json
{
  "customer_name": "Table 5",
  "items": ["Margherita Pizza", "Tiramisu", "Sparkling Water"]
}
```

---

## Tech Stack

- **Frontend**: React 18, CSS Variables, Google Fonts (DM Serif Display + DM Sans)
- **Backend**: Node.js, Express 4
- **Database**: SQLite via `better-sqlite3` (zero-config, file-based)
