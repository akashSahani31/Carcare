import React, { useState } from 'react';
import { AlertTriangle, Navigation, PhoneCall, CheckCircle2, Truck } from 'lucide-react';
import { EMERGENCY_ISSUES } from '../lib/constants';
import { submitEmergencyRequest } from '../lib/dataService';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function EmergencyPage() {
  const { t } = useLanguage();
  const { user, profile } = useAuth();

  const [customerName, setCustomerName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [issueType, setIssueType] = useState('breakdown');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleGPS = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setCoords({ lat, lng });
        if (!address.trim()) {
          setAddress(`GPS: ${lat}, ${lng}`);
        }
      },
      () => {
        setError(t('s4_gps_error'));
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !phone.trim() || !vehicleInfo.trim() || !address.trim()) {
      setError(t('err_required_fields'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitEmergencyRequest({
        customer_id: user?.id || null,
        customer_name: customerName,
        phone,
        issue_type: issueType,
        vehicle_info: vehicleInfo,
        address,
        latitude: coords?.lat || null,
        longitude: coords?.lng || null,
        notes,
      });
      setSubmitted(res);
    } catch (err) {
      setError(err.message || 'Failed to submit emergency request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section">
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #7F1D1D 0%, #991B1B 60%, #0F1E36 100%)',
          color: '#FFFFFF',
          marginBottom: '2rem',
          padding: '2rem',
        }}
      >
        <span
          className="badge"
          style={{ background: '#F97316', color: '#fff', marginBottom: '0.8rem' }}
        >
          <AlertTriangle size={15} /> {t('emg_badge')}
        </span>
        <h1 style={{ color: '#fff' }}>{t('emg_title')}</h1>
        <p style={{ color: '#FEE2E2', fontSize: '1.1rem', marginBottom: '1rem' }}>
          {t('emg_subtitle')}
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <a href="tel:18001202273" className="btn btn-primary">
            <PhoneCall size={18} /> 24/7 Emergency Helpline: 1800-120-2273
          </a>
        </div>
      </div>

      {submitted ? (
        <div className="card" style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center', padding: '2rem' }}>
          <CheckCircle2 size={54} color="#15803D" style={{ margin: '0 auto 0.8rem auto' }} />
          <h2>{t('emg_success')}</h2>
          <p style={{ fontSize: '1.1rem' }}>
            Request ID: <strong style={{ color: 'var(--orange-600)' }}>{submitted.request_code}</strong>
          </p>
          <p style={{ color: 'var(--text-muted)' }}>
            {submitted.vehicle_info} • {submitted.address}
          </p>
          <button type="button" className="btn btn-secondary" onClick={() => setSubmitted(null)}>
            Submit Another Request
          </button>
        </div>
      ) : (
        <form className="card" style={{ maxWidth: 760, margin: '0 auto' }} onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <span className="form-label">Select Emergency Type *</span>
            <div className="chip-group">
              {EMERGENCY_ISSUES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`chip-btn ${issueType === item.id ? 'selected' : ''}`}
                  onClick={() => setIssueType(item.id)}
                >
                  <Truck size={16} /> {t(item.key)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="emg-name">
                {t('auth_name')} *
              </label>
              <input
                id="emg-name"
                type="text"
                className="form-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="emg-phone">
                {t('auth_phone')} *
              </label>
              <input
                id="emg-phone"
                type="tel"
                className="form-input"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="emg-car">
              Car Brand, Model &amp; Color *
            </label>
            <input
              id="emg-car"
              type="text"
              className="form-input"
              placeholder="e.g., White Hyundai i20, KA-05-MN-9988"
              value={vehicleInfo}
              onChange={(e) => setVehicleInfo(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="emg-addr">
              Current Location / Landmark *
            </label>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input
                id="emg-addr"
                type="text"
                className="form-input"
                style={{ flex: '1 1 260px' }}
                placeholder="Near Silk Board Flyover, Bengaluru"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <button type="button" className="btn btn-secondary" onClick={handleGPS}>
                <Navigation size={18} /> {t('s4_gps_btn')}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="emg-notes">
              Additional Details
            </label>
            <textarea
              id="emg-notes"
              className="form-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any landmark or safety notes..."
            />
          </div>

          <button type="submit" className="btn btn-danger btn-lg" style={{ width: '100%' }} disabled={submitting}>
            <AlertTriangle size={20} /> {submitting ? t('loading') : t('emg_submit')}
          </button>
        </form>
      )}
    </div>
  );
}
