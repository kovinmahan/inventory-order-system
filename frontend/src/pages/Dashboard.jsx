import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Box, Users, ShoppingCart, AlertTriangle, DollarSign, PackageOpen } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const data = await api.getInventorySummary();
      setSummary(data);
    } catch (err) {
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <span>Loading summary...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Performance Dashboard</h2>
          <p>Real-time analytics and inventory statistics</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(108, 99, 255, 0.15)', color: 'var(--accent-primary)' }}>
            <Box size={24} />
          </div>
          <span className="stat-value">{summary?.total_products || 0}</span>
          <span className="stat-label">Total Products</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(56, 189, 248, 0.15)', color: 'var(--accent-info)' }}>
            <Users size={24} />
          </div>
          <span className="stat-value">{summary?.total_customers || 0}</span>
          <span className="stat-label">Total Customers</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(0, 212, 170, 0.15)', color: 'var(--accent-secondary)' }}>
            <ShoppingCart size={24} />
          </div>
          <span className="stat-value">{summary?.total_orders || 0}</span>
          <span className="stat-label">Total Orders</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255, 179, 71, 0.15)', color: 'var(--accent-warning)' }}>
            <AlertTriangle size={24} />
          </div>
          <span className="stat-value">{summary?.low_stock || 0}</span>
          <span className="stat-label">Low Stock items</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255, 77, 109, 0.15)', color: 'var(--accent-danger)' }}>
            <PackageOpen size={24} />
          </div>
          <span className="stat-value">{summary?.out_of_stock || 0}</span>
          <span className="stat-label">Out of Stock</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(108, 99, 255, 0.15)', color: 'var(--accent-primary)' }}>
            <DollarSign size={24} />
          </div>
          <span className="stat-value">${summary?.total_inventory_value?.toLocaleString() || '0'}</span>
          <span className="stat-label">Inventory Value</span>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '12px', fontSize: '16px', fontWeight: '600' }}>System Quick-Start</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
          This inventory and order management tool simplifies tracking products, customer accounts, stock levels, and transaction requests.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
            <h4 style={{ color: 'var(--accent-primary)', marginBottom: '6px', fontWeight: '600' }}>1. Add Products</h4>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Define products with unique SKUs and set initial inventory levels.</p>
          </div>
          <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
            <h4 style={{ color: 'var(--accent-info)', marginBottom: '6px', fontWeight: '600' }}>2. Register Customers</h4>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Store customer contact profiles details and unique emails.</p>
          </div>
          <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
            <h4 style={{ color: 'var(--accent-secondary)', marginBottom: '6px', fontWeight: '600' }}>3. Place Orders</h4>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Create sales orders; stock is verified and deducted in a safe transaction.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
