import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, UserPlus, LogIn, KeyRound, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [favoriteColor, setFavoriteColor] = useState('');
  const [favoriteAnimal, setFavoriteAnimal] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [dpdpConsent, setDpdpConsent] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setError('');
    setNotice('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setMode(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!dpdpConsent) {
        setError('Please confirm your consent under the DPDP Act, 2023 Privacy Notice.');
        return;
      }
    }

    if (mode === 'reset' && newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login' || mode === 'register') {
        const user =
          mode === 'login'
            ? await login(email, password)
            : await register(name, email, password, favoriteColor, favoriteAnimal, dpdpConsent);

        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else if (mode === 'reset') {
        const { data } = await api.post('/api/auth/reset-password', {
          email,
          favoriteColor,
          favoriteAnimal,
          newPassword,
        });
        setNotice(data.message);
        setFavoriteColor('');
        setFavoriteAnimal('');
        setNewPassword('');
        setConfirmNewPassword('');
        setMode('login');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const heading =
    mode === 'login'
      ? 'Enter the Vault'
      : mode === 'register'
      ? 'Create Collector Account'
      : 'Reset Password';

  return (
    <div className="page-wrapper" style={{ maxWidth: '520px' }}>
      <div className="glass-panel">
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <span className="section-label">CLIENT &amp; ADMIN ACCESS</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px' }}>{heading}</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {mode === 'reset'
              ? 'Enter your email and recovery answers (favorite color & animal) to set a new password.'
              : 'Sign in or create an account to save your profile with TainySells.'}
          </p>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '22px' }}>
            <button
              type="button"
              className={`filter-pill ${mode === 'login' ? 'active' : ''}`}
              style={{ flex: 1 }}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`filter-pill ${mode === 'register' ? 'active' : ''}`}
              style={{ flex: 1 }}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '12px',
              borderRadius: '8px',
              background: 'rgba(139, 0, 0, 0.25)',
              border: '1px solid var(--border-crimson)',
              color: '#fecaca',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            style={{
              padding: '12px',
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              color: '#d1fae5',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          {mode === 'register' && (
            <div>
              <label className="field-label">Full Name</label>
              <input
                className="field-input"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vikramaditya Rao"
              />
            </div>
          )}

          <div>
            <label className="field-label">Email Address</label>
            <input
              className="field-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.in"
            />
          </div>

          {(mode === 'login' || mode === 'register') && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <label className="field-label">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      marginBottom: '6px',
                      fontSize: '12px',
                      color: 'var(--accent-silver)',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  className="field-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ paddingRight: '42px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <label className="field-label">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="field-input"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{ paddingRight: '42px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0,
                    }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="field-label">Favorite Color (Recovery)</label>
                  <input
                    className="field-input"
                    required
                    value={favoriteColor}
                    onChange={(e) => setFavoriteColor(e.target.value)}
                    placeholder="Crimson"
                  />
                </div>
                <div>
                  <label className="field-label">Favorite Animal (Recovery)</label>
                  <input
                    className="field-input"
                    required
                    value={favoriteAnimal}
                    onChange={(e) => setFavoriteAnimal(e.target.value)}
                    placeholder="Raven"
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'reset' && (
            <>
              <div className="form-row-2">
                <div>
                  <label className="field-label">Favorite Color</label>
                  <input
                    className="field-input"
                    required
                    value={favoriteColor}
                    onChange={(e) => setFavoriteColor(e.target.value)}
                    placeholder="Your saved favorite color"
                  />
                </div>
                <div>
                  <label className="field-label">Favorite Animal</label>
                  <input
                    className="field-input"
                    required
                    value={favoriteAnimal}
                    onChange={(e) => setFavoriteAnimal(e.target.value)}
                    placeholder="Your saved favorite animal"
                  />
                </div>
              </div>
              <div>
                <label className="field-label">New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="field-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    style={{ paddingRight: '42px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0,
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="field-label">Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="field-input"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    style={{ paddingRight: '42px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0,
                    }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          )}

          {mode === 'register' && (
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                fontSize: '12px',
                color: 'var(--text-muted)',
                lineHeight: 1.5,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={dpdpConsent}
                onChange={(e) => setDpdpConsent(e.target.checked)}
                style={{ marginTop: '3px' }}
              />
              <span>
                I give explicit consent to TainySells to process my name, email, and recovery answers
                solely for account authentication and password recovery, in accordance with the{' '}
                <Link
                  to="/privacy"
                  style={{ color: 'var(--accent-silver)', textDecoration: 'underline' }}
                >
                  DPDP Act, 2023 Privacy Notice
                </Link>
                . I may withdraw consent or delete my account at any time.
              </span>
            </label>
          )}

          <button type="submit" className="btn-crimson" disabled={submitting}>
            {mode === 'login' ? (
              <LogIn size={16} />
            ) : mode === 'register' ? (
              <UserPlus size={16} />
            ) : (
              <KeyRound size={16} />
            )}
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Register Account'
              : 'Reset Password'}
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '8px 12px', fontSize: '12px' }}
              onClick={() => switchMode('login')}
            >
              <ArrowLeft size={14} />
              Back to Sign In
            </button>
          )}
        </form>

        <div
          style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-glass)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            color: 'var(--text-muted)',
          }}
        >
          <Shield size={14} color="#c0c0c0" />
          <span>Protected by JWT &amp; bcrypt cryptographic hashing.</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
