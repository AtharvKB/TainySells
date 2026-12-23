import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, Camera, Send, Copy, Check, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';

const CartPage = () => {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    deliveryCharge,
    grandTotal,
    amountForFreeDelivery,
    itemCount,
  } = useCart();
  const [copied, setCopied] = useState(false);

  const handleCopySummary = async () => {
    if (!items.length) return;
    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.title} x${item.quantity} — ₹${(
          item.price * item.quantity
        ).toLocaleString('en-IN')}`
    );
    const deliveryLine = deliveryCharge === 0 ? 'Delivery: Free' : `Delivery: ₹${deliveryCharge}`;
    const text = `TainySells Order Summary\n${lines.join('\n')}\nSubtotal: ₹${cartTotal.toLocaleString('en-IN')}\n${deliveryLine}\nTotal: ₹${grandTotal.toLocaleString('en-IN')}\nSend to @TainySells`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom: '32px' }}>
        <span className="section-label">TAINYSELLS CART</span>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 50px)' }}>
          Your Acquisition Bag ({itemCount})
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>
          All items added to your bag are listed below for easy review and screenshot ordering.
        </p>
      </div>

      {items.length === 0 ? (
        <div
          className="glass-panel"
          style={{ textAlign: 'center', padding: '56px 24px', color: 'var(--text-muted)' }}
        >
          <ShoppingBag size={34} color="#c0c0c0" style={{ marginBottom: '12px' }} />
          <p style={{ fontSize: '16px', marginBottom: '20px' }}>
            Your bag is currently empty. Add pieces from the collection to view them here.
          </p>
          <Link to="/collections" className="btn-crimson">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="form-row-2" style={{ gap: '28px', alignItems: 'start' }}>
          {/* ALL CART ITEMS */}
          <div className="glass-panel" style={{ display: 'grid', gap: '14px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px' }}>
              Selected Items
            </h2>

            {items.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '76px 1fr auto',
                  gap: '14px',
                  alignItems: 'center',
                  padding: '14px',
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
                    width: '76px',
                    height: '76px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                  }}
                />

                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {item.weightInGrams}g • ₹{Number(item.price).toLocaleString('en-IN')} each
                  </div>
                  <div
                    style={{
                      color: 'var(--accent-silver)',
                      fontWeight: 700,
                      fontSize: '15px',
                      marginTop: '6px',
                    }}
                  >
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: '10px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => removeFromCart(item._id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                    }}
                    title="Remove item"
                    aria-label="Remove item"
                  >
                    <Trash2 size={15} />
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      className="glass-icon-btn"
                      style={{ padding: '5px 8px' }}
                      onClick={() => updateQuantity(item._id, -1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: '13px', minWidth: '20px', textAlign: 'center' }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="glass-icon-btn"
                      style={{ padding: '5px 8px' }}
                      onClick={() => updateQuantity(item._id, 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ORDER PROCESS & SUMMARY */}
          <div style={{ display: 'grid', gap: '20px' }}>
            <div className="glass-panel" style={{ display: 'grid', gap: '16px' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px' }}>
                Order Summary
              </h2>

              <div
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: 'rgba(139, 0, 0, 0.12)',
                  border: '1px solid var(--border-crimson)',
                  display: 'grid',
                  gap: '8px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Total Items</span>
                  <span>{itemCount}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Items Subtotal</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Delivery Charges</span>
                  <span style={{ color: deliveryCharge === 0 ? '#6ee7b7' : '#fff' }}>
                    {deliveryCharge === 0 ? 'Free' : `₹${deliveryCharge}`}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {amountForFreeDelivery > 0
                    ? `Add ₹${amountForFreeDelivery.toLocaleString('en-IN')} more for free delivery (₹500+)`
                    : 'Free delivery applied on orders ₹500+'}
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '20px',
                    fontWeight: 700,
                    color: '#fff',
                    paddingTop: '8px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <span>Total (INR)</span>
                  <span style={{ color: 'var(--accent-silver)' }}>
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div
                style={{
                  padding: '18px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-glass)',
                  display: 'grid',
                  gap: '12px',
                }}
              >
                <span className="section-label" style={{ marginBottom: 0 }}>
                  ORDER PROCESS
                </span>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px' }}>
                  <Camera size={16} color="#c0c0c0" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>
                    <strong>Step 1:</strong> Review your items and quantities on the left, then{' '}
                    <strong>take a screenshot</strong> of this page.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px' }}>
                  <Send size={16} color="#c0c0c0" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>
                    <strong>Step 2:</strong> Send the screenshot on{' '}
                    <strong style={{ color: 'var(--accent-silver)' }}>@TainySells</strong> to
                    confirm and complete your order.
                  </span>
                </div>
              </div>

              <button type="button" className="btn-crimson" onClick={handleCopySummary}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Order Summary Copied!' : 'Copy Order Summary Text'}
              </button>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <Link to="/collections" className="btn-ghost" style={{ flex: 1 }}>
                  Add More Items
                </Link>
                <button type="button" className="btn-ghost" onClick={clearCart} style={{ flex: 1 }}>
                  <Trash2 size={14} />
                  Clear Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
