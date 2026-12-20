import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const DpdpNoticeBanner = () => {
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('tainysells_dpdp_ack') === 'true'
  );

  if (dismissed) return null;

  const handleAcknowledge = () => {
    localStorage.setItem('tainysells_dpdp_ack', 'true');
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label="DPDP Act Privacy Notice"
      style={{
        position: 'fixed',
        bottom: '18px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 90,
        width: 'min(92vw, 720px)',
        padding: '14px 18px',
        borderRadius: '14px',
        background: 'rgba(12, 12, 12, 0.92)',
        backdropFilter: 'blur(18px)',
        border: '1px solid rgba(192, 192, 192, 0.22)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        fontSize: '12px',
        color: 'var(--text-muted)',
        boxShadow: '0 14px 40px rgba(0, 0, 0, 0.55)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 320px' }}>
        <ShieldCheck size={16} color="#c0c0c0" style={{ flexShrink: 0 }} />
        <span>
          <strong style={{ color: '#fff' }}>DPDP Act, 2023 Notice:</strong> TainySells uses essential
          browser storage only for your bag and session—zero ad trackers. Read our{' '}
          <Link to="/privacy" style={{ color: 'var(--accent-silver)', textDecoration: 'underline' }}>
            Privacy Notice
          </Link>
          .
        </span>
      </div>
      <button
        type="button"
        className="btn-crimson"
        style={{ padding: '7px 14px', fontSize: '11px' }}
        onClick={handleAcknowledge}
      >
        Acknowledge
      </button>
    </div>
  );
};

export default DpdpNoticeBanner;
