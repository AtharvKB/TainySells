import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="page-wrapper" style={{ maxWidth: '620px', textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: '56px 28px', display: 'grid', gap: '16px' }}>
        <span className="section-label" style={{ marginBottom: 0 }}>
          ERROR 404
        </span>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 6vw, 54px)' }}>
          Lost in the Vault
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: 1.7 }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Return to TainySells
          to browse pendants, bracelets, rings, earrings, keychains, phone charms, and pouches.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '8px' }}>
          <Link to="/" className="btn-crimson">
            <ArrowLeft size={15} />
            Return Home
          </Link>
          <Link to="/collections" className="btn-ghost">
            <ShoppingBag size={15} />
            Browse Vault
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
