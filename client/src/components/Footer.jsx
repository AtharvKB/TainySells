import { Link } from 'react-router-dom';
import { useLenis } from '@studio-freight/react-lenis';

const VAULT_CATEGORIES = [
  'Pendants',
  'Bracelets',
  'Rings',
  'Earrings',
  'Keychains',
  'Phone charms',
  'Pouch',
];

const Footer = () => {
  const lenis = useLenis();

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  };

  return (
    <footer className="big-footer">
      <div className="footer-top">
        <div className="footer-col">
          <h4>The Vault</h4>
          {VAULT_CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/collections?category=${encodeURIComponent(category)}`}
              onClick={scrollToTop}
            >
              {category}
            </Link>
          ))}
        </div>

        <div className="footer-col">
          <h4>Client Portal</h4>
          <Link to="/cart" onClick={scrollToTop}>
            My Bag &amp; Order Steps
          </Link>
          <Link to="/login" onClick={scrollToTop}>
            Account Sign In
          </Link>
          <Link to="/privacy" onClick={scrollToTop}>
            Your Privacy Rights
          </Link>
        </div>

        <div className="footer-col">
          <h4>Legal &amp; Compliance (India)</h4>
          <Link to="/terms" onClick={scrollToTop}>
            Terms &amp; Conditions
          </Link>
          <Link to="/privacy" onClick={scrollToTop}>
            Privacy Notice (DPDP Act)
          </Link>
          <Link to="/refunds" onClick={scrollToTop}>
            Return Policy
          </Link>
          <Link to="/contact" onClick={scrollToTop}>
            Support &amp; Contact
          </Link>
        </div>
      </div>

      <div className="footer-brand-title">TAINYSELLS</div>

      <div className="footer-meta-bar">
        <span>© {new Date().getFullYear()} TainySells. All rights reserved.</span>
        <span>DPDP Act, 2023 Compliant • India</span>
      </div>
    </footer>
  );
};

export default Footer;
