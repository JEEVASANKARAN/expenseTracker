# ExpenseAI — Smart AI Expense Tracker

A full-stack MERN (MongoDB, Express, React, Node.js) expense tracker with **AI-powered auto-categorization** using keyword matching, interactive Chart.js visualizations, and a sleek dark-mode dashboard.

---

## Features

### Dashboard
- **Summary cards** — Total Income, Total Expenses, Net Balance
- **Doughnut chart** — Monthly spending breakdown by category
- **Bar chart** — Income vs Expense for the last 6 months
- **Recent transactions** list with edit/delete actions

### Transaction Management
- Add income or expense with title, amount, date, category, and optional note
- Edit and delete any transaction with instant UI feedback
- **Filters**: by category, type (income/expense), and date range
- **Search** by title with 350ms debounce for performance

### AI Auto-Categorization
When a user types a transaction title, the system automatically suggests the best category using keyword matching:

| Keywords | Category |
|---|---|
| Swiggy, Zomato, lunch, dinner, restaurant | Food |
| Uber, Ola, petrol, bus, metro, flight | Transport |
| Amazon, Flipkart, Myntra, clothes | Shopping |
| Netflix, Spotify, movie, cinema | Entertainment |
| Doctor, hospital, pharmacy, medicine | Health |
| Udemy, college, tuition, course | Education |
| salary, paycheck, bonus | Salary |
| freelance, Upwork, Fiverr, client | Freelance |

### Data Persistence
All transactions are stored in MongoDB Atlas. Each document contains:
```json
{
  "_id": "ObjectId",
  "title": "Swiggy Dinner",
  "amount": 350,
  "type": "expense",
  "category": "Food",
  "date": "2025-06-09T00:00:00.000Z",
  "note": "Optional note",
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), Chart.js, react-chartjs-2 |
| Styling | Vanilla CSS3 with custom design system |
| Icons | react-icons (Remix Icons) |
| Notifications | react-hot-toast |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Dev Server | Nodemon |

---

## Project Structure

```
Tracker/
├── client/                     # React frontend (Vite)
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js          # Axios instance + API helpers
│   │   ├── components/
│   │   │   ├── Dashboard.jsx   # Overview with charts + recent transactions
│   │   │   ├── TransactionForm.jsx  # Add/Edit modal form
│   │   │   └── TransactionList.jsx  # Filterable full transaction table
│   │   ├── utils/
│   │   │   └── categorizer.js  # AI keyword-based categorizer
│   │   ├── App.jsx             # Root component + sidebar navigation
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Global design system CSS
│   └── package.json
│
├── server/                     # Express backend
│   ├── controllers/
│   │   └── transactionController.js  # CRUD + aggregation logic
│   ├── models/
│   │   └── Transaction.js      # Mongoose schema
│   ├── routes/
│   │   └── transactions.js     # Express router
│   ├── server.js               # Entry point: Express app + MongoDB connection
│   ├── .env                    # Environment variables (not committed)
│   └── package.json
│
├── .gitignore
├── package.json                # Root convenience scripts
└── README.md
```

---

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transactions` | Fetch all (supports ?search, ?category, ?type, ?startDate, ?endDate) |
| POST | `/api/transactions` | Create a new transaction |
| PUT | `/api/transactions/:id` | Update an existing transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |
| GET | `/api/transactions/summary` | Totals + category breakdown + monthly data |

---

## Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repo

```bash
git clone https://github.com/glitchedngg1/expenseTracker.git
cd expenseTracker
```

### 2. Configure the backend

```bash
cd server
cp .env.example .env   # or create .env manually
```

Edit `server/.env`:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/expensetracker?retryWrites=true&w=majority
PORT=5000
```

### 3. Install dependencies

```bash
# From project root
cd server && npm install
cd ../client && npm install
```

### 4. Run the app

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# App opens on http://localhost:5173
```

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://...` |
| `PORT` | Backend port (default 5000) | `5000` |

---

## Design Highlights

- **Dark mode first** — deep navy/indigo palette
- **Glassmorphism-inspired cards** with subtle gradients
- **Smooth Chart.js animations** — 800ms ease-in-out transitions
- **Micro-interactions** — hover effects, modal slide-in animation, AI suggestion pop-in
- **Toast notifications** via react-hot-toast
- **Responsive** — mobile-friendly layout

---

## Author

Built by [@glitchedngg1](https://github.com/glitchedngg1)
