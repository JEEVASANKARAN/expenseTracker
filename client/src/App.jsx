import React, { useState, useEffect, useCallback } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Toaster } from 'react-hot-toast';
import {
  RiDashboardLine,
  RiExchangeLine,
  RiMenuLine,
  RiCloseLine,
  RiWalletLine,
} from 'react-icons/ri';

import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import TransactionForm from './components/TransactionForm';
import { fetchTransactions, fetchSummary } from './api/api';

// Register Chart.js components globally
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: RiDashboardLine },
  { id: 'transactions', label: 'Transactions', icon: RiExchangeLine },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTxn, setEditTxn] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [txnRes, sumRes] = await Promise.all([fetchTransactions(), fetchSummary()]);
      setTransactions(txnRes.data.data);
      setSummary(sumRes.data.data);
    } catch (e) {
      console.error('Load error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const openAdd = () => { setEditTxn(null); setShowForm(true); };
  const openEdit = (txn) => { setEditTxn(txn); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditTxn(null); };

  const onSaved = () => { closeForm(); loadAll(); };
  const onDeleted = () => loadAll();

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">
            <RiWalletLine color="#fff" />
          </div>
          <div>
            <h1>ExpenseAI</h1>
            <span>Smart Tracker</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${page === id ? 'active' : ''}`}
              onClick={() => { setPage(id); setSidebarOpen(false); }}
            >
              <Icon /> {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="main-content">
        {/* Mobile header */}
        <div style={{ display: 'none', alignItems: 'center', gap: 12, marginBottom: 20 }} className="mobile-header">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="icon-btn" style={{ opacity: 1, width: 36, height: 36, border: '1px solid var(--border)', borderRadius: 8 }}>
            {sidebarOpen ? <RiCloseLine /> : <RiMenuLine />}
          </button>
        </div>

        {page === 'dashboard' && (
          <Dashboard
            summary={summary}
            transactions={transactions}
            loading={loading}
            onAddClick={openAdd}
            onEditClick={openEdit}
            onDeleted={onDeleted}
          />
        )}
        {page === 'transactions' && (
          <TransactionList
            onAddClick={openAdd}
            onEditClick={openEdit}
            onDeleted={onDeleted}
          />
        )}
      </main>

      {/* Transaction Form Modal */}
      {showForm && (
        <TransactionForm
          editTxn={editTxn}
          onClose={closeForm}
          onSaved={onSaved}
        />
      )}

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1d2e',
            color: '#e8eaf6',
            border: '1px solid #2a2d3e',
            borderRadius: '10px',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#1a1d2e' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#1a1d2e' } },
        }}
      />
    </div>
  );
}
