import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { ShieldCheck, AlertTriangle, XCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const data = await api.getInventory();
      setInventory(data);
    } catch (err) {
      toast.error('Failed to load inventory status levels');
    } finally {
      setLoading(false);
    }
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'All' || item.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Inventory Stock Status</h2>
          <p>Monitor stock thresholds, item availability, and inventory status alerts</p>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="card" style={{ padding: '16px', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '36px' }}
            placeholder="Search by Name or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`btn btn-sm ${filterStatus === status ? 'btn-primary' : 'btn-ghost'}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <span>Loading inventory levels...</span>
        </div>
      ) : filteredInventory.length === 0 ? (
        <div className="card empty-state">
          <p>No products match your search/filter criteria.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Quantity in Stock</th>
                <th>Availability Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map((item) => {
                let statusIcon = <ShieldCheck size={16} style={{ color: 'var(--accent-secondary)' }} />;
                let badgeClass = 'badge-success';
                let rowBg = 'inherit';

                if (item.status === 'Out of Stock') {
                  statusIcon = <XCircle size={16} style={{ color: 'var(--accent-danger)' }} />;
                  badgeClass = 'badge-danger';
                  rowBg = 'rgba(255, 77, 109, 0.05)';
                } else if (item.status === 'Low Stock') {
                  statusIcon = <AlertTriangle size={16} style={{ color: 'var(--accent-warning)' }} />;
                  badgeClass = 'badge-warning';
                  rowBg = 'rgba(255, 179, 71, 0.03)';
                }

                return (
                  <tr key={item.id} style={{ backgroundColor: rowBg }}>
                    <td style={{ fontWeight: '600', color: 'var(--accent-info)' }}>{item.sku}</td>
                    <td style={{ fontWeight: '500' }}>{item.name}</td>
                    <td>${item.price.toFixed(2)}</td>
                    <td style={{ fontWeight: '700' }}>{item.stock_quantity} units</td>
                    <td>
                      <span className={`badge ${badgeClass}`} style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                        {statusIcon}
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
