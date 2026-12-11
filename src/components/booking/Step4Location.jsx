import React, { useState } from 'react';
import { MapPin, Navigation, Building2, Truck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function Step4Location({
  address,
  onAddressChange,
  coords,
  onCoordsChange,
  centres,
  centreId,
  onCentreChange,
  pickupRequested,
  onPickupChange,
}) {
  const { t } = useLanguage();
  const [gpsMsg, setGpsMsg] = useState('');
  const [gpsError, setGpsError] = useState('');

  const detectGPS = () => {
    setGpsMsg('');
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError(t('s4_gps_error'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        onCoordsChange({ lat, lng });
        setGpsMsg(`${t('s4_gps_success')}: ${lat}, ${lng}`);
        if (!address.trim()) {
          onAddressChange(`GPS Coordinates: ${lat}, ${lng}`);
        }
      },
      () => {
        setGpsError(t('s4_gps_error'));
      }
    );
  };

  return (
    <div>
      <h2 style={{ marginBottom: '1rem' }}>
        <MapPin size={24} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
        {t('s4_title')}
      </h2>

      <div className="form-group">
        <label className="form-label" htmlFor="loc-addr">
          {t('s4_address_label')} *
        </label>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            id="loc-addr"
            type="text"
            className="form-input"
            style={{ flex: '1 1 280px' }}
            placeholder={t('s4_address_ph')}
            value={address}
            onChange={(e) => onAddressChange(e.target.value)}
          />
          <button type="button" className="btn btn-secondary" onClick={detectGPS}>
            <Navigation size={18} /> {t('s4_gps_btn')}
          </button>
        </div>
        {gpsMsg && <span className="form-hint" style={{ color: 'var(--success)' }}>{gpsMsg}</span>}
        {gpsError && <span className="form-hint" style={{ color: 'var(--danger)' }}>{gpsError}</span>}
        {coords && !gpsMsg && (
          <span className="form-hint">
            GPS: {coords.lat}, {coords.lng}
          </span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="loc-centre">
          <Building2 size={18} /> {t('s4_centre_label')} *
        </label>
        <div className="grid-2">
          {centres.map((c) => {
            const selected = centreId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                className={`slot-btn ${selected ? 'selected' : ''}`}
                onClick={() => onCentreChange(c.id)}
              >
                <strong style={{ color: 'var(--navy-900)', fontSize: '1.02rem' }}>{c.name}</strong>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{c.address}</span>
                <span style={{ fontSize: '0.86rem', color: 'var(--orange-600)', fontWeight: 700 }}>
                  {c.phone}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '1rem',
          background: 'var(--navy-100)',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          fontWeight: 700,
        }}
      >
        <input
          type="checkbox"
          checked={pickupRequested}
          onChange={(e) => onPickupChange(e.target.checked)}
          style={{ width: 22, height: 22 }}
        />
        <Truck size={20} color="#F97316" />
        <span>{t('s4_pickup_label')}</span>
      </label>
    </div>
  );
}
