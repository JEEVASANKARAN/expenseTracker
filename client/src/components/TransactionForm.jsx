import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { RiCloseLine, RiArrowUpCircleLine, RiArrowDownCircleLine, RiSparklingLine } from 'react-icons/ri';
import { addTransaction, updateTransaction } from '../api/api';
import { suggestCategory, ALL_CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/categorizer';

const today = () => new Date().toISOString().split('T')[0];

const INITIAL = {
  title: '',
  amount: '',
  type: 'expense',
  category: 'Other',
  date: today(),
  note: '',
};

export default function TransactionForm({ editTxn, onClose, onSaved }) {
  const [form, setForm] = useState(INITIAL);
  const [suggestion, setSuggestion] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (editTxn) {
      setForm({
        title: editTxn.title,
        amount: editTxn.amount,
        type: editTxn.type,
        category: editTxn.category,
        date: new Date(editTxn.date).toISOString().split('T')[0],
        note: editTxn.note || '',
      });
    }
  }, [editTxn]);

  // Update available categories when type changes
  const availableCategories =
    form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // AI suggestion: trigger on title input
    if (name === 'title') {
      const cat = suggestCategory(value);
      setSuggestion(cat !== 'Other' ? cat : '');
    }

    // When type changes, reset category to first available
    if (name === 'type') {
      const cats = value === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      setForm((prev) => ({ ...prev, [name]: value, category: cats[0] }));
      setSuggestion('');
    }
  };

  const applySuggestion = () => {
    setForm((prev) => ({ ...prev, category: suggestion }));
    setSuggestion('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount || Number(form.amount) <= 0) {
      toast.error('Please fill in all required fields correctly.');
      return;
    }

    setSubmitting(true);
    try {
      if (editTxn) {
        await updateTransaction(editTxn._id, form);
        toast.success('Transaction updated!');
      } else {
        await addTransaction(form);
        toast.success('Transaction added!');
      }
      onSaved();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <h3>{editTxn ? 'Edit Transaction' : 'New Transaction'}</h3>
          <button className="close-btn" onClick={onClose}><RiCloseLine /></button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Type toggle */}
          <div className="form-group">
            <label className="form-label">Type</label>
            <div className="type-toggle">
              <button
                type="button"
                className={`type-btn income ${form.type === 'income' ? 'active' : ''}`}
                onClick={() => handleChange({ target: { name: 'type', value: 'income' } })}
              >
                <RiArrowUpCircleLine /> Income
              </button>
              <button
                type="button"
                className={`type-btn expense ${form.type === 'expense' ? 'active' : ''}`}
                onClick={() => handleChange({ target: { name: 'type', value: 'expense' } })}
              >
                <RiArrowDownCircleLine /> Expense
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              className="form-input"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Swiggy order, Uber ride..."
              required
              autoFocus
            />
            {/* AI Suggestion pill */}
            {suggestion && availableCategories.includes(suggestion) && (
              <button type="button" className="ai-suggestion" onClick={applySuggestion}>
                <RiSparklingLine />
                AI suggests: <strong>{suggestion}</strong> — tap to apply
              </button>
            )}
          </div>

          {/* Amount + Category */}
          <div className="form-row">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Amount (INR) *</label>
              <input
                className="form-input"
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Category *</label>
              <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                {availableCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="form-group" style={{ marginTop: 18 }}>
            <label className="form-label">Date *</label>
            <input
              className="form-input"
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          {/* Note (optional) */}
          <div className="form-group">
            <label className="form-label">Note (optional)</label>
            <input
              className="form-input"
              name="note"
              value={form.note}
              onChange={handleChange}
              placeholder="Add a note..."
            />
          </div>

          <button className="submit-btn" type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : editTxn ? 'Update Transaction' : 'Add Transaction'}
          </button>
        </form>
      </div>
    </div>
  );
}
