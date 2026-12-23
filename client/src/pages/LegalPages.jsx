import { useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const TermsPage = () => (
  <article className="legal-container">
    <h1>Terms &amp; Conditions</h1>
    <p className="legal-updated">Last Updated: December 2026 • Applicable across India</p>
    <p>
      Welcome to TainySells (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;). By accessing
      this website or browsing any jewelry piece, you agree to be bound by the following terms
      governed by the laws of India.
    </p>
    <h2>1. Product Specifications &amp; Craft</h2>
    <p>
      Handcrafted pieces may exhibit subtle artisan variations in finish and oxidation. Approximate
      gram weights are listed per product with a ±0.3g artisan tolerance.
    </p>
    <h2>2. Pricing, Taxes &amp; Delivery</h2>
    <p>
      All prices displayed in Indian Rupees (INR ₹) are inclusive of applicable taxes. Orders
      under ₹500 include a flat ₹80 delivery charge, while orders of ₹500 and above qualify for
      free delivery.
    </p>
    <h2>3. Catalog &amp; Jurisdiction</h2>
    <p>
      This storefront presents our catalog and acquisition bag for browsing without online payment
      collection. Any disputes shall fall under the exclusive jurisdiction of courts at our
      registered place of business in India.
    </p>
  </article>
);

export const PrivacyPage = () => {
  const { user, isAdmin, deleteAccount } = useAuth();
  const { clearCart } = useCart();
  const [status, setStatus] = useState('');
  const [erasing, setErasing] = useState(false);

  const handleEraseAccount = async () => {
    if (!window.confirm('Withdraw DPDP consent and permanently delete your account?')) return;
    setErasing(true);
    setStatus('');
    try {
      await deleteAccount();
      setStatus('Your consent has been withdrawn and your account data has been permanently erased.');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Unable to erase account data.');
    } finally {
      setErasing(false);
    }
  };

  const handleClearLocalData = () => {
    clearCart();
    localStorage.removeItem('tainysells_dpdp_ack');
    setStatus('Local browser bag and notice preferences cleared.');
  };

  return (
    <article className="legal-container">
      <h1>Privacy Notice (DPDP Act, 2023)</h1>
      <p className="legal-updated">
        Last Updated: December 2026 • Compliant with the Digital Personal Data Protection Act, 2023
        (India) &amp; IT Act, 2000
      </p>
      <p>
        TainySells acts as the <strong>Data Fiduciary</strong> for personal data processed on this
        website. We follow data minimization, strict purpose limitation, and transparent consent in
        compliance with India&apos;s Digital Personal Data Protection Act, 2023 (DPDP Act).
      </p>

      <h2>1. Itemized Notice: Data Collected &amp; Purpose (Section 5)</h2>
      <ul>
        <li>
          <strong>Account Data (only if you register/sign in):</strong> Name, email address, and
          password-recovery answers (favorite color and favorite animal), processed solely to
          authenticate your session and enable self-service password recovery. Passwords are stored
          exclusively as salted <code>bcrypt</code> cryptographic hashes.
        </li>
        <li>
          <strong>Essential Local Browser Storage:</strong> <code>tainysells_cart</code> (to keep
          items in your acquisition bag), <code>tainysells_token</code> /{' '}
          <code>tainysells_user</code> (only while signed in), and <code>tainysells_dpdp_ack</code>.
        </li>
        <li>
          <strong>What We Do Not Collect:</strong> We do not collect card/UPI/banking credentials,
          shipping addresses, behavioral advertising profiles, or third-party tracking cookies.
        </li>
      </ul>

      <h2>2. Consent &amp; Withdrawal (Section 6)</h2>
      <p>
        Personal data for user accounts is processed strictly upon your explicit, affirmative opt-in
        consent at registration. You may withdraw consent at any time using the self-service Data
        Principal controls below or by writing to <strong>tainysells@gmail.com</strong>.
      </p>

      <h2>3. Rights of the Data Principal (Sections 11–14)</h2>
      <ul>
        <li>
          <strong>Right to Access:</strong> View a summary of the personal data held for your
          account.
        </li>
        <li>
          <strong>Right to Correction &amp; Updating:</strong> Request correction or completion of
          inaccurate personal data.
        </li>
        <li>
          <strong>Right to Erasure:</strong> Permanently delete your account and associated personal
          data unless retention is required by law.
        </li>
        <li>
          <strong>Right of Grievance Redressal:</strong> Contact our Grievance Officer at{' '}
          <strong>tainysells@gmail.com</strong>. Unresolved grievances may be escalated to the Data
          Protection Board of India.
        </li>
      </ul>

      <h2>4. Children&apos;s Personal Data (Section 9)</h2>
      <p>
        This website is not intended for individuals under 18 years of age, and we do not knowingly
        process personal data of minors without verifiable parental or guardian consent.
      </p>

      <h2>5. Your DPDP Data Controls</h2>
      <div className="glass-panel" style={{ marginTop: '16px', display: 'grid', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-silver)' }}>
          <ShieldCheck size={16} />
          <strong>Data Principal Self-Service</strong>
        </div>

        {user ? (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Signed in as <strong>{user.name}</strong> ({user.email}) • Role: {user.role}
          </div>
        ) : (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            You are browsing without an active account. No personal account data is stored on our
            server for your session.
          </div>
        )}

        {status && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              color: '#fff',
            }}
          >
            {status}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {user && !isAdmin && (
            <button
              type="button"
              className="btn-crimson"
              onClick={handleEraseAccount}
              disabled={erasing}
            >
              <Trash2 size={14} />
              {erasing ? 'Erasing...' : 'Withdraw Consent & Erase Account'}
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={handleClearLocalData}>
            Clear Local Bag &amp; Preferences
          </button>
        </div>
      </div>
    </article>
  );
};

export const RefundsPage = () => (
  <article className="legal-container">
    <h1>Return Policy</h1>
    <p className="legal-updated">Last Updated: December 2026</p>
    <p>
      We truly care about customer satisfaction, but our return policy is strict.
    </p>
    <h2>Returns / Exchanges Only If:</h2>
    <ul>
      <li>The product received is damaged, broken, or wrong.</li>
      <li>
        You provide a clear unboxing video (from the start, showing outer package, all sides, and
        opening process without cuts/edits).
      </li>
      <li>Issue is reported within 24 hours of delivery.</li>
    </ul>
    <h2>&#10005; Returns Are NOT Accepted If:</h2>
    <ul>
      <li>You change your mind</li>
      <li>Wrong selection made by customer</li>
      <li>No unboxing video</li>
    </ul>
    <p style={{ marginTop: '20px' }}>
      We take care to pack products safely, so issues are rare. Please co-operate. For eligible
      claims within 24 hours of delivery, contact{' '}
      <a href="mailto:tainysells@gmail.com" style={{ color: 'var(--accent-silver)' }}>
        tainysells@gmail.com
      </a>{' '}
      or message <strong>@TainySells</strong>.
    </p>
  </article>
);

export const ContactPage = () => (
  <article className="legal-container">
    <h1>Support &amp; Contact</h1>
    <p className="legal-updated">TainySells Support &amp; DPDP Grievance Contact</p>
    <div className="glass-panel" style={{ marginTop: '24px' }}>
      <h2>TainySells</h2>
      <p>
        <strong>Brand Name / Data Fiduciary:</strong> TainySells
      </p>
      <p>
        <strong>Support &amp; DPDP Grievance Email:</strong>{' '}
        <a href="mailto:tainysells@gmail.com" style={{ color: 'var(--accent-silver)' }}>
          tainysells@gmail.com
        </a>
      </p>
      <p>
        <strong>Orders &amp; DM Handle:</strong> @TainySells
      </p>
      <p>
        <strong>Location:</strong> Mumbai, Maharashtra, India
      </p>
    </div>
  </article>
);
