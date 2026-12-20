import { useEffect, useState } from 'react';
import { X, Scale, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';

const ProductModal = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.ringSizes?.[0] || 'Standard');
      setActiveImageIdx(0);
    }
  }, [product]);

  if (!product) return null;

  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  const mainImage = images[activeImageIdx] || images[0] || '';

  return (
    <div className="glass-backdrop" onClick={onClose}>
      <div className="glass-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close Modal">
          <X size={18} />
        </button>

        <div className="form-row-2" style={{ gap: '32px', alignItems: 'center' }}>
          <div style={{ display: 'grid', gap: '10px' }}>
            <img
              src={optimizeImage(mainImage, 900)}
              alt={product.title}
              decoding="async"
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                objectFit: 'cover',
                borderRadius: '14px',
                border: '1px solid var(--border-glass)',
              }}
            />

            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {images.map((url, idx) => (
                  <button
                    type="button"
                    key={`${url}-${idx}`}
                    onClick={() => setActiveImageIdx(idx)}
                    style={{
                      padding: 0,
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border:
                        activeImageIdx === idx
                          ? '2px solid var(--accent-crimson)'
                          : '1px solid var(--border-glass)',
                      background: 'none',
                      cursor: 'pointer',
                    }}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <img
                      src={optimizeImage(url, 200)}
                      alt={`${product.title} ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      style={{ width: '56px', height: '56px', objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <span className="section-label" style={{ marginBottom: 0 }}>
              {product.category}
            </span>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '34px', lineHeight: 1.15 }}>
              {product.title}
            </h2>

            <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--accent-silver)' }}>
              ₹{Number(product.price).toLocaleString('en-IN')}
              <span
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  marginLeft: '10px',
                  fontWeight: 400,
                }}
              >
                (Incl. taxes)
              </span>
            </div>

            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.75 }}>
              {product.description}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '10px',
                padding: '14px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-glass)',
                fontSize: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={14} color="#c0c0c0" />
                <span>Weight: {product.weightInGrams}g</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={14} color="#c0c0c0" />
                <span>
                  {product.stockCount < 1 ? 'Out of stock' : `Stock: ${product.stockCount} left`}
                </span>
              </div>
            </div>

            {product.ringSizes?.length > 0 && (
              <div>
                <span className="field-label">Select Size / Fit</span>
                <div className="size-chip-row">
                  {product.ringSizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      className={`size-chip ${selectedSize === size ? 'selected' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              className="btn-crimson"
              disabled={product.stockCount < 1}
              onClick={() => {
                addToCart(product, selectedSize);
                onClose();
              }}
              style={{ marginTop: '8px' }}
            >
              {product.stockCount < 1 ? 'Out of Stock' : 'Add to Acquisition Bag'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
