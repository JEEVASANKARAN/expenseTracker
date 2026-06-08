import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  RiArrowUpCircleLine,
  RiArrowDownCircleLine,
  RiScales3Line,
  RiAddLine,
  RiEdit2Line,
  RiDeleteBinLine,
  RiPieChart2Line,
  RiBarChart2Line,
} from 'react-icons/ri';
import toast from 'react-hot-toast';
import { deleteTransaction } from '../api/api';

/* ─── Helpers ──────────────────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CATEGORY_COLORS = {
  Food: '#f97316',
  Transport: '#3b82f6',
  Shopping: '#ec4899',
  Entertainment: '#a855f7',
  Health: '#22c55e',
  Education: '#06b6d4',
  Salary: '#6c63ff',
  Freelance: '#f59e0b',
  Other: '#64748b',
};

/* ─── Build chart data from API response ─────────────────────────────── */
function buildPieData(categoryBreakdown) {
  if (!categoryBreakdown || categoryBreakdown.length === 0) return null;
  return {
    labels: categoryBreakdown.map((c) => c._id),
    datasets: [
      {
        data: categoryBreakdown.map((c) => c.total),
        backgroundColor: categoryBreakdown.map((c) => CATEGORY_COLORS[c._id] || '#64748b'),
        borderColor: '#1a1d2e',
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };
}

function buildBarData(monthlyData) {
  if (!monthlyData || monthlyData.length === 0) return null;

  // Build a map: "YYYY-MM" -> { income, expense }
  const map = {};
  monthlyData.forEach(({ _id, total }) => {
    const key = `${_id.year}-${String(_id.month).padStart(2, '0')}`;
    if (!map[key]) map[key] = { income: 0, expense: 0, year: _id.year, month: _id.month };
    map[key][_id.type] = total;
  });

  const sorted = Object.entries(map).sort(([a], [b]) => a.localeCompare(b));

  return {
    labels: sorted.map(([, v]) => `${MONTH_NAMES[v.month - 1]} ${v.year}`),
    datasets: [
      {
        label: 'Income',
        data: sorted.map(([, v]) => v.income),
        backgroundColor: 'rgba(34,197,94,0.75)',
        borderRadius: 6,
        borderSkipped: false,
      },
      {
        label: 'Expense',
        data: sorted.map(([, v]) => v.expense),
        backgroundColor: 'rgba(239,68,68,0.75)',
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };
}

const PIE_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: '#9094b0', padding: 14, font: { size: 12, family: 'Inter' }, boxWidth: 12, borderRadius: 4 },
    },
    tooltip: {
      backgroundColor: '#1a1d2e',
      borderColor: '#2a2d3e',
      borderWidth: 1,
      titleColor: '#e8eaf6',
      bodyColor: '#9094b0',
      padding: 10,
      callbacks: {
        label: (ctx) => ` ${ctx.label}: ₹${ctx.parsed.toLocaleString('en-IN')}`,
      },
    },
  },
  animation: { animateRotate: true, animateScale: true, duration: 800, easing: 'easeInOutQuart' },
};

const BAR_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: '#9094b0', font: { size: 12, family: 'Inter' }, boxWidth: 12 },
    },
    tooltip: {
      backgroundColor: '#1a1d2e',
      borderColor: '#2a2d3e',
      borderWidth: 1,
      titleColor: '#e8eaf6',
      bodyColor: '#9094b0',
      padding: 10,
      callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ₹${ctx.parsed.y.toLocaleString('en-IN')}` },
    },
  },
  scales: {
    x: { grid: { color: '#2a2d3e' }, ticks: { color: '#9094b0', font: { size: 11, family: 'Inter' } } },
    y: {
      grid: { color: '#2a2d3e' },
      ticks: {
        color: '#9094b0',
        font: { size: 11, family: 'Inter' },
        callback: (v) => `₹${(v / 1000).toFixed(0)}k`,
      },
    },
  },
  animation: { duration: 800, easing: 'easeInOutQuart' },
};

/* ─── Category icon map (text-based) ───────────────────────────────────── */
const CAT_ICONS = {
  Food: '🍽', Transport: '🚗', Shopping: '🛍', Entertainment: '🎬',
  Health: '💊', Education: '📚', Salary: '💼', Freelance: '💻', Other: '📌',
};

/* ─── Dashboard Component ───────────────────────────────────────────────── */
export default function Dashboard({ summary, transactions, loading, onAddClick, onEditClick, onDeleted }) {
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      toast.success('Transaction deleted');
      onDeleted();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const pieData = summary ? buildPieData(summary.categoryBreakdown) : null;
  const barData = summary ? buildBarData(summary.monthlyData) : null;
  const recent = transactions.slice(0, 6);

  return (
    <>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2>Dashboard</h2>
          <p>Your financial overview at a glance</p>
        </div>
        <button className="add-btn" onClick={onAddClick}>
          <RiAddLine /> Add Transaction
        </button>
      </div>

      {/* Stat Cards */}
      <div className="stat-cards">
        <div className="stat-card income">
          <div className="stat-icon"><RiArrowUpCircleLine /></div>
          <div className="stat-info">
            <div className="stat-label">Total Income</div>
            <div className="stat-value">{loading ? '...' : fmt(summary?.totalIncome || 0)}</div>
          </div>
        </div>
        <div className="stat-card expense">
          <div className="stat-icon"><RiArrowDownCircleLine /></div>
          <div className="stat-info">
            <div className="stat-label">Total Expenses</div>
            <div className="stat-value">{loading ? '...' : fmt(summary?.totalExpense || 0)}</div>
          </div>
        </div>
        <div className="stat-card balance">
          <div className="stat-icon"><RiScales3Line /></div>
          <div className="stat-info">
            <div className="stat-label">Net Balance</div>
            <div className="stat-value">{loading ? '...' : fmt(summary?.netBalance || 0)}</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <RiPieChart2Line style={{ color: 'var(--accent)', fontSize: 18 }} />
            <h3 style={{ margin: 0 }}>Spending by Category</h3>
          </div>
          <div className="chart-wrapper">
            {pieData ? (
              <Doughnut data={pieData} options={PIE_OPTIONS} />
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No expense data yet</p>
            )}
          </div>
        </div>

        <div className="chart-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <RiBarChart2Line style={{ color: 'var(--accent)', fontSize: 18 }} />
            <h3 style={{ margin: 0 }}>Income vs Expense (6 months)</h3>
          </div>
          <div className="chart-wrapper">
            {barData ? (
              <Bar data={barData} options={BAR_OPTIONS} />
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data for chart yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="recent-card">
        <div className="section-header">
          <h3>Recent Transactions</h3>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{recent.length} shown</span>
        </div>

        {loading ? (
          <div className="spinner-wrapper"><div className="spinner" /></div>
        ) : recent.length === 0 ? (
          <div className="empty-state">
            <p>No transactions yet. Add your first one!</p>
          </div>
        ) : (
          recent.map((txn) => (
            <div className="transaction-item" key={txn._id}>
              <div
                className="txn-icon"
                style={{
                  background: txn.type === 'income' ? 'var(--income-bg)' : 'var(--expense-bg)',
                  color: txn.type === 'income' ? 'var(--income)' : 'var(--expense)',
                  fontSize: 20,
                }}
              >
                {CAT_ICONS[txn.category] || '📌'}
              </div>
              <div className="txn-info">
                <div className="txn-title">{txn.title}</div>
                <div className="txn-meta">
                  {txn.category} · {new Date(txn.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>
              <div className={`txn-amount ${txn.type}`}>
                {txn.type === 'income' ? '+' : '-'}{fmt(txn.amount)}
              </div>
              <div className="txn-actions">
                <button className="icon-btn edit" onClick={() => onEditClick(txn)} title="Edit">
                  <RiEdit2Line />
                </button>
                <button className="icon-btn delete" onClick={() => handleDelete(txn._id)} title="Delete">
                  <RiDeleteBinLine />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
