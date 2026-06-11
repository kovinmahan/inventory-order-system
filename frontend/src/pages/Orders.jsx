import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Plus, X, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Create Order Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: 1 }]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [ordersData, customersData, productsData] = await Promise.all([
        api.getOrders(),
        api.getCustomers(),
        api.getProducts(),
      ]);
      setOrders(ordersData);
      setCustomers(customersData);
      setProducts(productsData.filter(p => p.stock_quantity > 0)); // Only show items with stock
    } catch (err) {
      toast.error('Failed to load initial data');
    } finally {
      setLoading(false);
    }
  };

  const refreshOrders = async () => {
    try {
      const ordersData = await api.getOrders();
      setOrders(ordersData);
    } catch (err) {
      toast.error('Failed to refresh orders list');
    }
  };

  const handleOpenCreateModal = () => {
    if (customers.length === 0) {
      toast.error('Please register a customer first.');
      return;
    }
    if (products.length === 0) {
      toast.error('No products have available inventory stock.');
      return;
    }
    setSelectedCustomerId('');
    setOrderItems([{ product_id: '', quantity: 1 }]);
    setShowCreateModal(true);
  };

  const handleAddItemRow = () => {
    setOrderItems(prev => [...prev, { product_id: '', quantity: 1 }]);
  };

  const handleRemoveItemRow = (index) => {
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    setOrderItems(prev => {
      const copy = [...prev];
      copy[index][field] = value;
      return copy;
    });
  };

  const calculateTotalAmount = () => {
    return orderItems.reduce((sum, item) => {
      const product = products.find(p => p.id === parseInt(item.product_id, 10));
      if (!product) return sum;
      return sum + (product.price * (parseInt(item.quantity, 10) || 0));
    }, 0);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      toast.success(`Order status changed to ${newStatus}`);
      refreshOrders();
      if (selectedOrder?.id === orderId) {
        // Update detail modal state if currently viewed
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!selectedCustomerId) {
      toast.error('Please select a customer.');
      return;
    }

    // Check duplicate products in item list
    const productIds = orderItems.map(item => item.product_id);
    if (productIds.some((id, idx) => productIds.indexOf(id) !== idx)) {
      toast.error('Duplicate products added. Adjust quantities instead.');
      return;
    }

    // Validate selections and quantities against actual stock level
    for (const item of orderItems) {
      if (!item.product_id) {
        toast.error('All order items must have a selected product.');
        return;
      }
      const pId = parseInt(item.product_id, 10);
      const qty = parseInt(item.quantity, 10);
      const product = products.find(p => p.id === pId);

      if (!product) {
        toast.error('Product not found.');
        return;
      }
      if (qty <= 0) {
        toast.error(`Quantity for ${product.name} must be at least 1.`);
        return;
      }
      if (product.stock_quantity < qty) {
        toast.error(`Insufficient stock for ${product.name}. Stock available: ${product.stock_quantity}`);
        return;
      }
    }

    const payload = {
      customer_id: parseInt(selectedCustomerId, 10),
      items: orderItems.map(item => ({
        product_id: parseInt(item.product_id, 10),
        quantity: parseInt(item.quantity, 10),
      })),
    };

    try {
      await api.createOrder(payload);
      toast.success('Order placed and stock updated!');
      setShowCreateModal(false);
      
      // Reload lists since inventory quantities have changed
      fetchInitialData();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to place order';
      toast.error(msg);
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailModal(true);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Sales Orders</h2>
          <p>Register new sales and process transaction history</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn btn-primary">
          <Plus size={16} />
          Create Order
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <span>Loading orders data...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="card empty-state">
          <p>No orders registered. Click 'Create Order' to record your first sale.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer Name</th>
                <th>Order Date</th>
                <th>Total Value</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td style={{ fontWeight: '700' }}>#{order.id}</td>
                  <td style={{ fontWeight: '500' }}>{order.customer?.name || 'Unknown'}</td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td style={{ fontWeight: '600' }}>${order.total_amount.toFixed(2)}</td>
                  <td>
                    <select
                      className="form-control"
                      style={{
                        padding: '4px 8px',
                        fontSize: '12px',
                        width: 'auto',
                        height: 'auto',
                        background: 'transparent',
                        borderColor: 'var(--border)',
                        color: order.status === 'cancelled' ? 'var(--accent-danger)' : 'var(--text-primary)'
                      }}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleViewDetails(order)} className="btn btn-ghost btn-sm" title="View Details">
                        <Eye size={14} /> Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE ORDER MODAL */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Create Sales Order</h3>
              <button onClick={() => setShowCreateModal(false)} className="btn btn-ghost btn-sm" style={{ padding: '4px' }}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitOrder}>
              <div className="form-group">
                <label className="form-label">Customer Profile</label>
                <select
                  className="form-control"
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  required
                >
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Order Items</label>
                <div className="order-items-list">
                  {orderItems.map((item, index) => {
                    const selectedProduct = products.find(p => p.id === parseInt(item.product_id, 10));
                    return (
                      <div key={index} className="order-item-row">
                        <select
                          className="form-control"
                          value={item.product_id}
                          onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                          required
                        >
                          <option value="">-- Choose Product --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} (SKU: {p.sku}) — ${p.price.toFixed(2)} (Available: {p.stock_quantity})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          className="form-control"
                          style={{ width: '80px' }}
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                          required
                        />
                        {orderItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(index)}
                            className="btn btn-danger btn-sm"
                            style={{ padding: '8px' }}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleAddItemRow}
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: '8px' }}
                >
                  <Plus size={14} /> Add another item
                </button>
              </div>

              <div style={{ marginTop: '20px', padding: '12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Calculated Total Value:</span>
                <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--accent-secondary)' }}>
                  ${calculateTotalAmount().toFixed(2)}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {showDetailModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Order details: #{selectedOrder.id}</h3>
              <button onClick={() => setShowDetailModal(false)} className="btn btn-ghost btn-sm" style={{ padding: '4px' }}>
                <X size={16} />
              </button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <h4 style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>Customer Info</h4>
                <p style={{ fontWeight: '600' }}>{selectedOrder.customer?.name}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{selectedOrder.customer?.email}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{selectedOrder.customer?.phone}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>Metadata</h4>
                <p style={{ fontSize: '13px' }}>Date: {new Date(selectedOrder.created_at).toLocaleString()}</p>
                <p style={{ fontSize: '13px' }}>
                  Status:{' '}
                  <span className={`badge ${
                    selectedOrder.status === 'confirmed' ? 'badge-success' :
                    selectedOrder.status === 'shipped' ? 'badge-info' :
                    selectedOrder.status === 'cancelled' ? 'badge-danger' : 'badge-warning'
                  }`}>
                    {selectedOrder.status}
                  </span>
                </p>
              </div>
            </div>

            <div className="table-wrapper" style={{ marginBottom: '20px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Unit Price</th>
                    <th>Qty</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items?.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: '500' }}>{item.product?.name || 'Unknown Product'} <br/> <small style={{ color: 'var(--text-muted)' }}>SKU: {item.product?.sku}</small></td>
                      <td>${item.unit_price.toFixed(2)}</td>
                      <td>{item.quantity}</td>
                      <td style={{ textAlign: 'right', fontWeight: '600' }}>${(item.unit_price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ textAlign: 'right', padding: '16px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Order Total:</span>
              <div style={{ fontSize: '22px', fontWeight: '700', color: 'var(--accent-secondary)' }}>
                ${selectedOrder.total_amount.toFixed(2)}
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowDetailModal(false)} className="btn btn-ghost">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
