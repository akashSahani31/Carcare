import React, { useState } from 'react';
import { CheckCircle2, Lock, LogIn } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { calculateTransparentPricing } from '../../lib/dataService';
import PriceBreakdown from '../PriceBreakdown';

export default function Step6Summary({
  vehicle,
  selectedServices,
  centre,
  bookingDate,
  timeSlot,
  address,
  pickupRequested,
  additionalRequests,
  onConfirm,
  submitting,
}) {
  const { t } = useLanguage();
  const { user, profile, signIn, signUp } = useAuth();
  const pricing = calculateTransparentPricing(selectedServices);

  // Inline quick auth state for guests so they never lose their booking draft
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const handleQuickAuth = async (e) => {
    e.preventDefault();
    setAuthErr('');
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await signIn(email, password);
      } else {
        await signUp({ email, password, full_name: fullName, phone, role: 'customer' });
      }
    } catch (err) {
      setAuthErr(err.message || 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '1.1rem' }}>
        <CheckCircle2 size={24} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
        {t('s6_title')}
      </h2>

      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3>{t('s6_customer')}</h3>
            {user ? (
              <p style={{ marginBottom: 0 }}>
                <strong>{profile?.full_name || user.email}</strong>
                <br />
                {user.email}
                {profile?.phone ? ` • ${profile.phone}` : ''}
              </p>
            ) : (
              <p style={{ color: 'var(--warning)', fontWeight: 600, marginBottom: 0 }}>
                {t('s6_login_prompt')}
              </p>
            )}
          </div>

          <div className="card">
            <h3>{t('s6_vehicle')}</h3>
            <p style={{ marginBottom: 0 }}>
              <strong>
                {vehicle.manufacturer} {vehicle.model} ({vehicle.year})
              </strong>
              <br />
              {t('s1_fuel')}: {vehicle.fuel_type}
              {vehicle.registration_number ? ` • Reg: ${vehicle.registration_number}` : ''}
            </p>
          </div>

          <div className="card">
            <h3>{t('s6_services')}</h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
              {selectedServices.map((s) => (
                <li key={s.id} style={{ marginBottom: '0.35rem' }}>
                  <strong>{t(`svc_names.${s.slug}`, s.name)}</strong> — ₹
                  {Number(s.base_price).toLocaleString('en-IN')}
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3>{t('s6_schedule')}</h3>
            <p style={{ marginBottom: '0.4rem' }}>
              <strong>{centre?.name}</strong>
              <br />
              {bookingDate} • {timeSlot}
            </p>
            <p style={{ marginBottom: 0 }}>
              <strong>{t('s6_location')}:</strong> {address}
              {pickupRequested ? ` (${t('s4_pickup_label')})` : ''}
            </p>
            {additionalRequests && (
              <p style={{ marginTop: '0.4rem', marginBottom: 0, color: 'var(--text-muted)' }}>
                <strong>Note:</strong> {additionalRequests}
              </p>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <PriceBreakdown pricing={pricing} />

          {!user ? (
            <form className="card" onSubmit={handleQuickAuth} style={{ borderColor: 'var(--orange-500)', borderWidth: 2 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Lock size={19} color="#F97316" />
                {authMode === 'login' ? t('auth_title_login') : t('auth_title_signup')}
              </h3>
              {authErr && <div className="alert alert-error">{authErr}</div>}

              {authMode === 'signup' && (
                <>
                  <div className="form-group">
                    <label className="form-label">{t('auth_name')} *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('auth_phone')} *</label>
                    <input
                      type="tel"
                      required
                      className="form-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label">{t('auth_email')} *</label>
                <input
                  type="email"
                  required
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('auth_password')} *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-secondary" style={{ width: '100%' }} disabled={authBusy}>
                <LogIn size={18} /> {authMode === 'login' ? t('auth_btn_login') : t('auth_btn_signup')}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ width: '100%', marginTop: '0.6rem' }}
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              >
                {authMode === 'login' ? t('auth_switch_signup') : t('auth_switch_login')}
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={submitting}
              onClick={onConfirm}
            >
              <CheckCircle2 size={22} />
              {submitting ? t('loading') : t('s6_confirm_btn')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
