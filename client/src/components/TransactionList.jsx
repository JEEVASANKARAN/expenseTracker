import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  RiAddLine, RiEdit2Line, RiDeleteBinLine,
  RiArrowUpCircleLine, RiArrowDownCircleLine,
  RiSearchLine, RiFilterLine,
} from 'react-icons/ri';
import { fetchTransactions, deleteTransaction } from '../api/api';
import { ALL_CATEGORIES } from '../utils/categorizer';

const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const CAT_ICONS = {
  Food: '🍽', Transport: '🚗', Shopping: '🛍', Entertainment: '🎬',
  Health: '💊', Education: '📚', Salary: '💼', Freelance: '💻', Other: '📌',
};

export default function TransactionList({ onAddClick, onEditClick, onDeleted }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    type: 'All',
    startDate: '',
    endDate: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Build query params — omit empty values
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.category !== 'All') params.category = filters.category;
      if (filters.type !== 'All') params.type = filters.type;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const res = await fetchTransactions(params);
      setTransactions(res.data.data);
    } catch {
      toast.error('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(load, 350); // debounce search
    return () => clearTimeout(timer);
  }, [load]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      toast.success('Transaction deleted');
      onDeleted();
      load();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const clearFilters = () =>
    setFilters({ search: '', category: 'All', type: 'All', startDate: '', endDate: '' });

  return (
    <>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2>Transactions</h2>
          <p>Manage and filter all your transactions</p>
        </div>
        <button className="add-btn" onClick={onAddClick}><RiAddLine /> Add Transaction</button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        {/* Search */}
        <div className="filter-group" style={{ flex: 1 }}>
          <label className="filter-label">Search</label>
          <div style={{ position: 'relative' }}>
            <RiSearchLine style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 15 }} />
            <input
              className="search-input"
              style={{ paddingLeft: 32, width: '100%' }}
              placeholder="Search by title..."
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        {/* Category */}
        <div className="filter-group">
          <label className="filter-label">Category</label>
          <select className="filter-select" name="category" value={filters.category} onChange={handleFilterChange}>
            <option value="All">All Categories</option>
            {ALL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Type */}
        <div className="filter-group">
          <label className="filter-label">Type</label>
          <select className="filter-select" name="type" value={filters.type} onChange={handleFilterChange}>
            <option value="All">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        {/* Date range */}
        <div className="filter-group">
          <label className="filter-label">From</label>
          <input className="filter-date" type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} />
        </div>
        <div className="filter-group">
          <label className="filter-label">To</label>
          <input className="filter-date" type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} />
        </div>

        {/* Clear */}
        <div className="filter-group" style={{ justifyContent: 'flex-end' }}>
          <label className="filter-label" style={{ visibility: 'hidden' }}>.</label>
          <button
            onClick={clearFilters}
            style={{
              padding: '8px 14px', background: 'var(--bg-input)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', cursor: 'pointer',
              fontSize: 13, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6,
              transition: 'all 0.15s'
            }}
          >
            <RiFilterLine /> Clear
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="transactions-table-card">
        <div className="txn-table-header">
          <span>Title</span>
          <span>Amount</span>
          <span>Category</span>
          <span>Date</span>
          <span>Type</span>
          <span>Actions</span>
        </div>

        {loading ? (
          <div className="spinner-wrapper"><div className="spinner" /></div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <p>No transactions found. Try adjusting your filters.</p>
          </div>
        ) : (
          transactions.map((txn) => (
            <div className="txn-table-row" key={txn._id}>
              {/* Title + icon */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div
                  style={{
                    width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16,
                    background: txn.type === 'income' ? 'var(--income-bg)' : 'var(--expense-bg)',
                  }}
                >
                  {CAT_ICONS[txn.category] || '📌'}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{txn.title}</div>
                  {txn.note && <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{txn.note}</div>}
                </div>
              </div>

              {/* Amount */}
              <div className={`txn-amount ${txn.type}`} style={{ fontSize: 14 }}>
                {txn.type === 'income' ? '+' : '-'}{fmt(txn.amount)}
              </div>

              {/* Category */}
              <div>
                <span className="category-badge">{txn.category}</span>
              </div>

              {/* Date */}
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                {new Date(txn.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>

              {/* Type pill */}
              <div>
                <span
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                    background: txn.type === 'income' ? 'var(--income-bg)' : 'var(--expense-bg)',
                    color: txn.type === 'income' ? 'var(--income)' : 'var(--expense)',
                  }}
                >
                  {txn.type === 'income' ? <RiArrowUpCircleLine /> : <RiArrowDownCircleLine />}
                  {txn.type.charAt(0).toUpperCase() + txn.type.slice(1)}
                </span>
              </div>

              {/* Actions */}
              <div className="txn-actions" style={{ display: 'flex', gap: 6 }}>
                <button className="icon-btn edit" onClick={() => onEditClick(txn)} title="Edit"><RiEdit2Line /></button>
                <button className="icon-btn delete" onClick={() => handleDelete(txn._id)} title="Delete"><RiDeleteBinLine /></button>
              </div>
            </div>
          ))
        )}

        {!loading && transactions.length > 0 && (
          <div className="txn-count">{transactions.length} transaction{transactions.length !== 1 ? 's' : ''} found</div>
        )}
      </div>
    </>
  );
}
