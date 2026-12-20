import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, Camera } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';

const CartModal = () => {
  const navigate = useNavigate();
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
  } = useCart();

  if (!isCartOpen) return null;

  const handleOpenCartPage = () => {
    setIsCartOpen(false);
    navigate('/cart');
  };

  return (
    <div className="glass-backdrop" onClick={() => setIsCartOpen(false)}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <button
          className="modal-close"
          onClick={() => setIsCartOpen(false)}
          aria-label="Close Cart"
        >
          <X size={18} />
        </button>

        <div style={{ marginBottom: '24px' }}>
          <span className="section-label" style={{ marginBottom: '6px' }}>
            TAINYSELLS BAG
          </span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px' }}>
            Acquisition Bag
          </h2>
        </div>

        {items.length === 0 ? (
          <div
            style={{
              padding: '48px 16px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              border: '1px dashed rgba(192,192,192,0.18)',
              borderRadius: '12px',
            }}
          >
            Your bag is empty. Explore the vault to add pieces.
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '22px' }}>
              {items.map((item) => (
                <div
                  key={`${item._id}-${item.ringSize}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '68px 1fr auto',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-glass)',
                  }}
                >
                  <img
                    src={optimizeImage(item.image, 200)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: '68px',
                      height: '68px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{item.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {item.weightInGrams}g • Size: {item.ringSize}
                    </div>
                    <div
                      style={{
                        color: 'var(--accent-silver)',
                        fontWeight: 600,
                        fontSize: '14px',
                        marginTop: '4px',
                      }}
                    >
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                    <button
                      onClick={() => removeFromCart(item._id, item.ringSize)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                      }}
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        className="glass-icon-btn"
                        style={{ padding: '4px 7px' }}
                        onClick={() => updateQuantity(item._id, item.ringSize, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontSize: '13px', minWidth: '18px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        className="glass-icon-btn"
                        style={{ padding: '4px 7px' }}
                        onClick={() => updateQuantity(item._id, item.ringSize, 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: '16px',
                borderRadius: '12px',
                background: 'rgba(139, 0, 0, 0.1)',
                border: '1px solid var(--border-crimson)',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#fff',
                }}
              >
                <span>Total (INR)</span>
                <span style={{ color: 'var(--accent-silver)' }}>
                  ₹{cartTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-glass)',
                fontSize: '12px',
                color: 'var(--text-muted)',
                marginBottom: '16px',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: '#fff' }}>Order Process:</strong> Open the full bag page, take
              a screenshot of your items, and send it on{' '}
              <strong style={{ color: 'var(--accent-silver)' }}>@TainySells</strong>.
            </div>

            <div style={{ display: 'grid', gap: '10px' }}>
              <button
                type="button"
                className="btn-crimson"
                onClick={handleOpenCartPage}
                style={{ width: '100%' }}
              >
                <Camera size={15} />
                Open Full Bag &amp; Order Steps
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setIsCartOpen(false)}
                style={{ width: '100%' }}
              >
                <ShoppingBag size={14} />
                Continue Exploring
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={clearCart}
                style={{ width: '100%' }}
              >
                <Trash2 size={14} />
                Clear Bag
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default CartModal;
