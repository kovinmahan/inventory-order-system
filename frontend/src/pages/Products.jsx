import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    price: '',
    stock_quantity: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      toast.error('Failed to load products list');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', sku: '', description: '', price: '', stock_quantity: '0' });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      description: product.description || '',
      price: product.price.toString(),
      stock_quantity: product.stock_quantity.toString()
    });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validations
    const priceNum = parseFloat(formData.price);
    const stockNum = parseInt(formData.stock_quantity, 10);
    
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error('Price must be a positive number');
      return;
    }
    if (isNaN(stockNum) || stockNum < 0) {
      toast.error('Stock Quantity cannot be negative');
      return;
    }

    const payload = {
      name: formData.name,
      sku: formData.sku,
      description: formData.description || null,
      price: priceNum,
      stock_quantity: stockNum
    };

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        toast.success('Product updated successfully');
      } else {
        await api.createProduct(payload);
        toast.success('Product added successfully');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      const msg = err.response?.data?.detail || 'An error occurred';
      toast.error(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.deleteProduct(id);
      toast.success('Product removed successfully');
      fetchProducts();
    } catch (err) {
      toast.error('Cannot delete product, it might be referenced in existing orders.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Products Catalog</h2>
          <p>Create, update, and manage your inventory products</p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <span>Loading products catalog...</span>
        </div>
      ) : products.length === 0 ? (
        <div className="card empty-state">
          <p>No products found. Start by adding a new product!</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Price</th>
                <th>Stock Quantity</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td style={{ fontWeight: '600', color: 'var(--accent-info)' }}>{product.sku}</td>
                  <td style={{ fontWeight: '500' }}>{product.name}</td>
                  <td>${product.price.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${product.stock_quantity === 0 ? 'badge-danger' : product.stock_quantity <= 10 ? 'badge-warning' : 'badge-success'}`}>
                      {product.stock_quantity} units
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {product.description || '-'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button onClick={() => openEditModal(product)} className="btn btn-ghost btn-sm" title="Edit">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="btn btn-danger btn-sm" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product Details' : 'Add New Product'}</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-ghost btn-sm" style={{ padding: '4px' }}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="e.g. Premium Wireless Headphones"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">SKU (Unique Identification Number)</label>
                <input
                  type="text"
                  name="sku"
                  className="form-control"
                  placeholder="e.g. WH-1000XM4"
                  value={formData.sku}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingProduct}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Price ($ USD)</label>
                <input
                  type="number"
                  name="price"
                  step="0.01"
                  className="form-control"
                  placeholder="e.g. 299.99"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Initial Stock Quantity</label>
                <input
                  type="number"
                  name="stock_quantity"
                  className="form-control"
                  placeholder="e.g. 50"
                  value={formData.stock_quantity}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Product Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="3"
                  placeholder="Briefly describe the product specs..."
                  value={formData.description}
                  onChange={handleInputChange}
                ></textarea>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
