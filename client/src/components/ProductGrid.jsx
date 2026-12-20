import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShoppingBag, Eye, Search, X } from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { optimizeImage } from '../utils/cloudinary';
import ProductModal from './ProductModal';

const CATEGORIES = [
  'All',
  'Pendants',
  'Bracelets',
  'Rings',
  'Earrings',
  'Keychains',
  'Phone charms',
  'Pouch',
];

const ProductGrid = ({ title = 'The Vault', subtitle = 'OUR COLLECTION' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const urlCategory = searchParams.get('category');
  const initialCategory = CATEGORIES.includes(urlCategory) ? urlCategory : 'All';
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setActiveCategory(paramCat);
    } else if (!paramCat) {
      setActiveCategory('All');
    }
  }, [searchParams]);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    if (category === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category }, { replace: true });
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    api
      .get('/api/products')
      .then((res) => {
        if (active) {
          setProducts(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch(() => {
        if (active) {
          setProducts([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const visibleCategories = CATEGORIES.filter(
    (category) =>
      category === 'All' ||
      category === activeCategory ||
      products.some((p) => p.category === category)
  );

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filtered = products
    .filter((p) => (activeCategory === 'All' ? true : p.category === activeCategory))
    .filter((p) => {
      if (!normalizedSearch) return true;
      return (
        String(p.title || '').toLowerCase().includes(normalizedSearch) ||
        String(p.description || '').toLowerCase().includes(normalizedSearch) ||
        String(p.category || '').toLowerCase().includes(normalizedSearch)
      );
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
      if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
      return 0;
    });

  return (
    <section id="products" className="products-section">
      <div className="container">
        <div className="section-header">
          <span className="section-label">{subtitle}</span>
          <h2 className="section-headline">{title}</h2>
          <p className="section-description">
            Hand-curated gothic pendants, bracelets, rings, earrings, keychains, phone charms, and
            pouches crafted for bold everyday wear.
          </p>
        </div>

        <div className="filter-bar">
          {visibleCategories.map((category) => (
            <button
              key={category}
              className={`filter-pill ${activeCategory === category ? 'active' : ''}`}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: '36px',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '420px' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="field-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search pendants, rings, keychains..."
              aria-label="Search products"
              style={{ paddingLeft: '38px', paddingRight: searchTerm ? '36px' : '14px' }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="field-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products by"
            style={{ width: 'auto', minWidth: '190px' }}
          >
            <option value="newest">Sort: Featured / Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '48px 0' }}>
            Summoning pieces from the vault...
          </div>
        ) : loadError ? (
          <div
            className="glass-panel"
            style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}
          >
            <p style={{ marginBottom: '16px', fontSize: '15px' }}>
              Unable to reach the vault right now. Please try again in a moment.
            </p>
            <button
              type="button"
              className="btn-crimson"
              onClick={() => setReloadTick((prev) => prev + 1)}
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="glass-panel"
            style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}
          >
            <p style={{ marginBottom: '16px', fontSize: '15px' }}>
              No pieces matched{' '}
              {searchTerm ? (
                <>
                  &ldquo;<strong style={{ color: '#fff' }}>{searchTerm}</strong>&rdquo; in{' '}
                </>
              ) : null}
              <strong style={{ color: '#fff' }}>{activeCategory}</strong>.
            </p>
            <button
              type="button"
              className="btn-crimson"
              onClick={() => {
                setSearchTerm('');
                handleCategoryChange('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {filtered.map((product) => (
              <div key={product._id} className="product-card">
                <div
                  className="product-card__media"
                  onClick={() => setSelectedProduct(product)}
                >
                  <img
                    src={optimizeImage(product.images?.[0], 600)}
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                  />
                  {product.badge && (
                    <span className="product-card__badge">{product.badge}</span>
                  )}
                </div>

                <div className="product-card__body">
                  <div className="product-card__meta">
                    <span>{product.category}</span>
                    <span>{product.weightInGrams}g</span>
                  </div>

                  <h3
                    className="product-card__title"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.title}
                  </h3>

                  <p className="product-card__desc">{product.description}</p>

                  <div className="product-card__footer">
                    <span className="product-card__price">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </span>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="btn-ghost"
                        style={{ padding: '9px 12px' }}
                        onClick={() => setSelectedProduct(product)}
                        title="Inspect Specs"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        className="btn-crimson"
                        style={{ padding: '9px 14px', fontSize: '11px' }}
                        disabled={product.stockCount < 1}
                        onClick={() => addToCart(product)}
                      >
                        <ShoppingBag size={14} />
                        {product.stockCount < 1 ? 'Sold Out' : 'Acquire'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
};

export default ProductGrid;
