import React from 'react';
import { Car, PhoneCall, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ onNavigate }) {
  const { t } = useLanguage();

  return (
    <footer className="footer no-print">
      <div className="container">
        <div className="grid-4">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Car size={22} color="#F97316" />
              <strong style={{ color: '#fff', fontSize: '1.2rem' }}>{t('brand_name')}</strong>
            </div>
            <p style={{ fontSize: '0.94rem', color: '#cbd5e1' }}>
              {t('hero_subtitle')}
            </p>
          </div>

          <div>
            <h4>{t('nav_services')}</h4>
            <div className="footer-links">
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('book')}>
                {t('hero_btn_book')}
              </button>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('services')}>
                {t('hero_btn_explore')}
              </button>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('track')}>
                {t('nav_track')}
              </button>
            </div>
          </div>

          <div>
            <h4>{t('nav_contact')}</h4>
            <div className="footer-links">
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('support')}>
                <PhoneCall size={14} style={{ display: 'inline', marginRight: 6 }} />
                {t('support_title')}
              </button>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('emergency')}>
                <AlertTriangle size={14} style={{ display: 'inline', marginRight: 6 }} />
                {t('nav_emergency')}
              </button>
              <button type="button" className="footer-link-btn" onClick={() => onNavigate('dashboard')}>
                {t('nav_my_bookings')}
              </button>
            </div>
          </div>

          <div>
            <h4>24/7 Helpline</h4>
            <p style={{ marginBottom: '0.4rem', color: '#fff', fontWeight: 700 }}>
              1800-120-CARE (2273)
            </p>
            <p style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={16} color="#fb923c" />
              support@carcare.in
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CarCare – Smart Car Repair &amp; Service Booking System.</span>
          <span>Made accessible in English, ಕನ್ನಡ, हिन्दी, தமிழ், తెలుగు &amp; മലയാളം</span>
        </div>
      </div>
    </footer>
  );
}
