import { useEffect, useState } from 'react';
import {
  UploadCloud,
  Trash2,
  PlusCircle,
  Pencil,
  X,
  Search,
  Plus,
  Minus,
  Ban,
} from 'lucide-react';
import api from '../api/client';
import { optimizeImage } from '../utils/cloudinary';

const CATEGORIES = [
  'Pendants',
  'Bracelets',
  'Rings',
  'Earrings',
  'Keychains',
  'Phone charms',
  'Pouch',
];

const MAX_IMAGES = 4;

const INITIAL_FORM = {
  title: '',
  description: '',
  price: '',
  stockCount: 5,
  weightInGrams: '',
  ringSizes: '6, 7, 8, 9, 10',
  category: 'Pendants',
  featured: false,
};

const AdminDashboard = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingStockId, setUpdatingStockId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [products, setProducts] = useState([]);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState('All');

  const loadProducts = async () => {
    try {
      const prodRes = await api.get('/api/products');
      setProducts(prodRes.data || []);
    } catch {
      // Ignore partial load errors
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetForm = () => {
    pendingFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setForm(INITIAL_FORM);
    setEditingId(null);
    setExistingImages([]);
    setPendingFiles([]);
  };

  const handleEditStart = (product) => {
    pendingFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setEditingId(product._id);
    setForm({
      title: product.title || '',
      description: product.description || '',
      price: product.price ?? '',
      stockCount: product.stockCount ?? 0,
      weightInGrams: product.weightInGrams ?? '',
      ringSizes: Array.isArray(product.ringSizes) ? product.ringSizes.join(', ') : '',
      category: product.category || 'Pendants',
      featured: Boolean(product.featured),
    });
    setExistingImages(Array.isArray(product.images) ? product.images.filter(Boolean) : []);
    setPendingFiles([]);
    setFeedback({ type: '', text: '' });
  };

  const handleFileChange = (e) => {
    const chosen = Array.from(e.target.files || []);
    if (!chosen.length) return;

    const remainingSlots = MAX_IMAGES - (existingImages.length + pendingFiles.length);
    if (remainingSlots <= 0) {
      setFeedback({ type: 'error', text: `Maximum ${MAX_IMAGES} images per listing.` });
      e.target.value = '';
      return;
    }

    const toAdd = chosen.slice(0, remainingSlots).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPendingFiles((prev) => [...prev, ...toAdd]);
    e.target.value = '';
  };

  const removeExistingImage = (idx) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const removePendingFile = (idx) => {
    setPendingFiles((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const uploadFilesToCloudinary = async (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    const { data } = await api.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.urls?.length ? data.urls : data.url ? [data.url] : [];
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (existingImages.length === 0 && pendingFiles.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Please choose at least one product image from your computer.',
      });
      return;
    }

    try {
      let newlyUploadedUrls = [];
      if (pendingFiles.length > 0) {
        setUploading(true);
        newlyUploadedUrls = await uploadFilesToCloudinary(pendingFiles.map((p) => p.file));
        setUploading(false);
      }

      const finalImages = [...existingImages, ...newlyUploadedUrls].slice(0, MAX_IMAGES);

      setSaving(true);
      const payload = {
        ...form,
        price: Number(form.price),
        stockCount: Number(form.stockCount),
        weightInGrams: Number(form.weightInGrams),
        images: finalImages,
        ringSizes: form.ringSizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await api.put(`/api/products/${editingId}`, payload);
        setFeedback({
          type: 'success',
          text: `Updated "${form.title}" in MongoDB.`,
        });
      } else {
        await api.post('/api/products', payload);
        setFeedback({
          type: 'success',
          text: `Published "${form.title}" (${finalImages.length} photo${
            finalImages.length > 1 ? 's' : ''
          }) to MongoDB.`,
        });
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to upload images or save product.',
      });
    } finally {
      setUploading(false);
      setSaving(false);
    }
  };

  const handleQuickStock = async (product, nextStock) => {
    const safeStock = Math.max(0, nextStock);
    setUpdatingStockId(product._id);
    try {
      const { data } = await api.put(`/api/products/${product._id}`, {
        stockCount: safeStock,
      });
      setProducts((prev) => prev.map((p) => (p._id === product._id ? data : p)));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update stock.',
      });
    } finally {
      setUpdatingStockId(null);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.title}" permanently from MongoDB?`)) return;
    try {
      await api.delete(`/api/products/${product._id}`);
      if (editingId === product._id) resetForm();
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete product.',
      });
    }
  };

  const totalCount = products.length;
  const outOfStockCount = products.filter((p) => Number(p.stockCount) < 1).length;
  const heroCount = products.filter((p) => p.featured).length;

  const filteredInventory = products.filter((p) => {
    const matchesCategory =
      inventoryCategory === 'All' ? true : p.category === inventoryCategory;
    const q = inventorySearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(p.title || '').toLowerCase().includes(q) ||
      String(p.category || '').toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const totalSelectedImages = existingImages.length + pendingFiles.length;

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom: '28px' }}>
        <span className="section-label">TAINYSELLS STUDIO</span>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(34px, 5vw, 52px)' }}>
          Admin Vault Studio
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Upload up to {MAX_IMAGES} photos per listing to Cloudinary and manage names, pricing,
          stock, and hero featured pieces in MongoDB.
        </p>
      </div>

      {/* SUMMARY STATS BAR */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '14px',
          marginBottom: '28px',
        }}
      >
        {[
          { label: 'Total Pieces', value: totalCount },
          { label: 'In Stock', value: totalCount - outOfStockCount },
          { label: 'Sold Out', value: outOfStockCount },
          { label: 'Hero Featured', value: heroCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="glass-panel"
            style={{ padding: '16px 20px', display: 'grid', gap: '4px' }}
          >
            <span style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              {stat.label}
            </span>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--accent-silver)' }}>
              {stat.value}
            </strong>
          </div>
        ))}
      </div>

      <div className="form-row-2" style={{ gap: '28px', alignItems: 'start' }}>
        {/* UPLOAD & CREATE / EDIT FORM */}
        <form onSubmit={handleSubmitProduct} className="glass-panel form-grid">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px' }}>
              {editingId ? 'Edit Listing' : 'Forge New Listing'}
            </h2>
            {editingId && (
              <button type="button" className="glass-icon-btn" onClick={resetForm}>
                <X size={14} />
                <span>Cancel Edit</span>
              </button>
            )}
          </div>

          {feedback.text && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                background:
                  feedback.type === 'success'
                    ? 'rgba(16, 185, 129, 0.14)'
                    : 'rgba(139, 0, 0, 0.28)',
                border:
                  feedback.type === 'success'
                    ? '1px solid rgba(16, 185, 129, 0.4)'
                    : '1px solid var(--border-crimson)',
              }}
            >
              {feedback.text}
            </div>
          )}

          <div>
            <label className="field-label">Piece Title</label>
            <input
              className="field-input"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Obsidian Cathedral Signet"
            />
          </div>

          <div>
            <label className="field-label">Description</label>
            <textarea
              className="field-textarea"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Hand-carved Gothic piece crafted for everyday statement wear..."
            />
          </div>

          <div className="form-row-2">
            <div>
              <label className="field-label">Price (INR ₹)</label>
              <input
                className="field-input"
                type="number"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="5499"
              />
            </div>
            <div>
              <label className="field-label">Stock Count</label>
              <input
                className="field-input"
                type="number"
                min="0"
                required
                value={form.stockCount}
                onChange={(e) => setForm({ ...form, stockCount: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="field-label">Weight (Grams)</label>
            <input
              className="field-input"
              type="number"
              step="0.1"
              min="0.1"
              required
              value={form.weightInGrams}
              onChange={(e) => setForm({ ...form, weightInGrams: e.target.value })}
              placeholder="18.4"
            />
          </div>

          <div className="form-row-2">
            <div>
              <label className="field-label">Category</label>
              <select
                className="field-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Sizes / Lengths (comma-separated)</label>
              <input
                className="field-input"
                value={form.ringSizes}
                onChange={(e) => setForm({ ...form, ringSizes: e.target.value })}
                placeholder="6, 7, 8, 9, 10"
              />
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Feature in Homepage Hero Banner
          </label>

          <div>
            <label className="field-label">
              Product Photos ({totalSelectedImages}/{MAX_IMAGES}) — Uploads to Cloudinary
            </label>
            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                padding: '20px',
                borderRadius: '10px',
                border: '1px dashed rgba(192, 192, 192, 0.35)',
                background: 'rgba(255, 255, 255, 0.02)',
                cursor: totalSelectedImages >= MAX_IMAGES ? 'not-allowed' : 'pointer',
                opacity: totalSelectedImages >= MAX_IMAGES ? 0.6 : 1,
              }}
            >
              <UploadCloud size={26} color="#c0c0c0" />
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center' }}>
                {totalSelectedImages >= MAX_IMAGES
                  ? `Maximum ${MAX_IMAGES} images selected`
                  : 'Click to select up to 4 images (front, side, worn)'}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={totalSelectedImages >= MAX_IMAGES}
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>

            {totalSelectedImages > 0 && (
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                {existingImages.map((url, idx) => (
                  <div key={`existing-${idx}`} style={{ position: 'relative' }}>
                    <img
                      src={url}
                      alt={`Saved ${idx + 1}`}
                      style={{
                        width: '68px',
                        height: '68px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid var(--border-glass)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      title="Remove photo"
                      style={{
                        position: 'absolute',
                        top: '-6px',
                        right: '-6px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: 'none',
                        background: '#8b0000',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}

                {pendingFiles.map((item, idx) => (
                  <div key={`pending-${idx}`} style={{ position: 'relative' }}>
                    <img
                      src={item.previewUrl}
                      alt={`New ${idx + 1}`}
                      style={{
                        width: '68px',
                        height: '68px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid rgba(110, 231, 183, 0.5)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removePendingFile(idx)}
                      title="Remove photo"
                      style={{
                        position: 'absolute',
                        top: '-6px',
                        right: '-6px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: 'none',
                        background: '#8b0000',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn-crimson" disabled={uploading || saving}>
            <PlusCircle size={16} />
            {uploading
              ? 'Uploading to Cloudinary...'
              : saving
              ? 'Saving to MongoDB...'
              : editingId
              ? 'Save Changes'
              : 'Upload & Publish Piece'}
          </button>
        </form>

        {/* INVENTORY OVERVIEW */}
        <div className="glass-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px' }}>
              Vault Inventory ({filteredInventory.length})
            </h2>
          </div>

          {/* ADMIN SEARCH & CATEGORY FILTER */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px', marginBottom: '16px' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                className="field-input"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search inventory..."
                style={{ paddingLeft: '34px' }}
              />
            </div>
            <select
              className="field-select"
              value={inventoryCategory}
              onChange={(e) => setInventoryCategory(e.target.value)}
              style={{ width: 'auto', minWidth: '140px' }}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {filteredInventory.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              No matching products found.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '12px', maxHeight: '640px', overflowY: 'auto' }}>
              {filteredInventory.map((p) => (
                <div
                  key={p._id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '52px 1fr auto',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '10px',
                    borderRadius: '10px',
                    background:
                      editingId === p._id ? 'rgba(139, 0, 0, 0.16)' : 'rgba(255,255,255,0.03)',
                    border:
                      editingId === p._id
                        ? '1px solid var(--border-crimson)'
                        : '1px solid var(--border-glass)',
                  }}
                >
                  <img
                    src={optimizeImage(p.images?.[0], 200)}
                    alt={p.title}
                    loading="lazy"
                    decoding="async"
                    style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>
                      {p.title}
                      {p.featured && (
                        <span
                          style={{
                            fontSize: '10px',
                            marginLeft: '6px',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: 'rgba(139, 0, 0, 0.35)',
                            border: '1px solid var(--border-crimson)',
                            color: '#fff',
                          }}
                        >
                          HERO
                        </span>
                      )}
                      {p.stockCount < 1 && (
                        <span
                          style={{
                            fontSize: '10px',
                            marginLeft: '6px',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: 'rgba(255, 255, 255, 0.08)',
                            color: '#fca5a5',
                          }}
                        >
                          SOLD OUT
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      ₹{Number(p.price).toLocaleString('en-IN')} • {p.category} •{' '}
                      {p.weightInGrams}g • Photos: {p.images?.length || 0}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                      <button
                        type="button"
                        className="glass-icon-btn"
                        style={{ padding: '3px 7px' }}
                        disabled={updatingStockId === p._id || p.stockCount < 1}
                        onClick={() => handleQuickStock(p, Number(p.stockCount) - 1)}
                        title="Decrease stock"
                      >
                        <Minus size={11} />
                      </button>
                      <span style={{ fontSize: '12px', minWidth: '58px', textAlign: 'center' }}>
                        Stock: {p.stockCount}
                      </span>
                      <button
                        type="button"
                        className="glass-icon-btn"
                        style={{ padding: '3px 7px' }}
                        disabled={updatingStockId === p._id}
                        onClick={() => handleQuickStock(p, Number(p.stockCount) + 1)}
                        title="Increase stock"
                      >
                        <Plus size={11} />
                      </button>
                      {p.stockCount > 0 && (
                        <button
                          type="button"
                          className="glass-icon-btn"
                          style={{ padding: '3px 8px', fontSize: '11px' }}
                          disabled={updatingStockId === p._id}
                          onClick={() => handleQuickStock(p, 0)}
                          title="Mark Sold Out"
                        >
                          <Ban size={11} />
                          <span>Sold Out</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className="glass-icon-btn"
                      onClick={() => handleEditStart(p)}
                      title="Edit Product"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="glass-icon-btn"
                      onClick={() => handleDeleteProduct(p)}
                      title="Delete Product"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
