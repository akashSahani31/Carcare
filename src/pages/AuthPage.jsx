import React, { useState } from 'react';
import { LogIn, UserPlus, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { isSupabaseConfigured } from '../lib/supabaseClient';

export default function AuthPage({ onNavigate }) {
  const { signIn, signUp } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('customer');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await signIn(email, password);
        const loggedRole = res?.role || res?.user?.user_metadata?.role;
        onNavigate(loggedRole === 'admin' ? 'admin' : 'dashboard');
      } else {
        await signUp({ email, password, full_name: fullName, phone, role });
        onNavigate(role === 'admin' ? 'admin' : 'dashboard');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section">
      <div className="card" style={{ maxWidth: 500, margin: '0 auto', padding: '2rem' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '0.4rem' }}>
          {mode === 'login' ? t('auth_title_login') : t('auth_title_signup')}
        </h1>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
          {t('brand_tagline')}
        </p>

        {!isSupabaseConfigured && (
          <div className="alert alert-info" style={{ flexDirection: 'column', gap: '0.5rem' }}>
            <strong>Quick Demo Logins:</strong>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setMode('login');
                  setEmail('customer@carcare.in');
                  setPassword('customer123');
                }}
              >
                <User size={14} /> Fill Customer Demo
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setMode('login');
                  setEmail('admin@carcare.in');
                  setPassword('admin123');
                }}
              >
                <ShieldCheck size={14} /> Fill Admin Demo
              </button>
            </div>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="auth-name">
                  {t('auth_name')} *
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="auth-phone">
                  {t('auth_phone')} *
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  required
                  className="form-input"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="auth-role">
                  Account Role
                </label>
                <select
                  id="auth-role"
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="customer">{t('auth_role_customer')}</option>
                  <option value="admin">{t('auth_role_admin')}</option>
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              {t('auth_email')} *
            </label>
            <input
              id="auth-email"
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-pass">
              {t('auth_password')} *
            </label>
            <input
              id="auth-pass"
              type="password"
              required
              minLength={6}
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={busy}>
            {mode === 'login' ? <LogIn size={19} /> : <UserPlus size={19} />}
            {busy ? t('loading') : mode === 'login' ? t('auth_btn_login') : t('auth_btn_signup')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setError('');
              setMode(mode === 'login' ? 'signup' : 'login');
            }}
          >
            {mode === 'login' ? t('auth_switch_signup') : t('auth_switch_login')}
          </button>
        </div>
      </div>
    </div>
  );
}
