import React from 'react';
import {
  CalendarPlus,
  Wrench,
  ShieldCheck,
  Truck,
  Activity,
  Star,
  Clock,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import QuickBookingBar from '../components/QuickBookingBar';
import ServiceIcon from '../components/ServiceIcon';

export default function HomePage({ services, reviews, onNavigate, onQuickStart, onSelectServiceToBook }) {
  const { t } = useLanguage();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-badge">
              <ShieldCheck size={17} /> {t('hero_badge')}
            </div>
            <h1>{t('hero_title')}</h1>
            <p className="hero-subtitle">{t('hero_subtitle')}</p>

            <div className="hero-cta">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => onNavigate('book')}>
                <CalendarPlus size={20} /> {t('hero_btn_book')}
              </button>
              <button
                type="button"
                className="btn btn-outline-light btn-lg"
                onClick={() => onNavigate('services')}
              >
                <Wrench size={20} /> {t('hero_btn_explore')}
              </button>
            </div>

            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={17} color="#FB923C" /> {t('hero_trust_1')}
              </span>
              <span className="hero-trust-item">
                <Truck size={17} color="#FB923C" /> {t('hero_trust_2')}
              </span>
              <span className="hero-trust-item">
                <Activity size={17} color="#FB923C" /> {t('hero_trust_3')}
              </span>
            </div>
          </div>

          {/* Automotive SVG Illustration Card */}
          <div className="hero-visual-card" aria-hidden="true">
            <svg viewBox="0 0 420 250" width="100%" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="185" width="400" height="8" rx="4" fill="#334155" />
              <path
                d="M55 162 L78 112 C86 96 102 88 122 88 L255 88 C275 88 292 98 304 114 L348 126 C365 130 375 142 375 158 L375 168 C375 174 370 178 364 178 L58 178 C51 178 48 171 55 162 Z"
                fill="#F97316"
              />
              <path
                d="M115 100 L248 100 C264 100 278 108 286 120 L102 120 Z"
                fill="#E2E8F0"
              />
              <line x1="185" y1="100" x2="185" y2="176" stroke="#0F1E36" strokeWidth="3" />
              <circle cx="118" cy="176" r="28" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
              <circle cx="118" cy="176" r="12" fill="#94A3B8" />
              <circle cx="308" cy="176" r="28" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
              <circle cx="308" cy="176" r="12" fill="#94A3B8" />
              <rect x="352" y="140" width="18" height="10" rx="4" fill="#FEF08A" />
              <g transform="translate(24, 24)">
                <rect width="165" height="44" rx="10" fill="rgba(15,30,54,0.9)" stroke="#FB923C" />
                <text x="14" y="27" fill="#FFFFFF" fontSize="14" fontWeight="700">
                  40-Point Checkup ✓
                </text>
              </g>
              <g transform="translate(230, 24)">
                <rect width="168" height="44" rx="10" fill="rgba(15,30,54,0.9)" stroke="#22C55E" />
                <text x="14" y="27" fill="#FFFFFF" fontSize="14" fontWeight="700">
                  Live Status Updates ●
                </text>
              </g>
            </svg>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '0.75rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid rgba(255,255,255,0.18)',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.94rem', color: '#E2E8F0' }}>
                {t('emg_breakdown')}?
              </span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onNavigate('emergency')}
              >
                <AlertTriangle size={16} /> {t('nav_emergency')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Booking Section */}
      <QuickBookingBar services={services} onQuickStart={onQuickStart} />

      {/* Popular Services Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{t('services_title')}</h2>
            <p>{t('services_subtitle')}</p>
          </div>

          <div className="grid-3">
            {services.slice(0, 6).map((svc) => (
              <div key={svc.id} className="card service-card">
                <div>
                  <div className="service-icon-box">
                    <ServiceIcon name={svc.icon_name} />
                  </div>
                  <h3>{t(`svc_names.${svc.slug}`, svc.name)}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem' }}>
                    {t(`svc_descs.${svc.slug}`, svc.description)}
                  </p>
                  <div className="service-plain-note">
                    {t(`svc_plain.${svc.slug}`, svc.plain_explanation)}
                  </div>
                </div>

                <div>
                  <div className="service-meta">
                    <div>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block' }}>
                        {t('starting_from')}
                      </span>
                      <span className="service-price">₹{Number(svc.base_price).toLocaleString('en-IN')}</span>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)' }}>
                      <Clock size={15} /> {svc.duration_text}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '0.85rem' }}
                    onClick={() => onSelectServiceToBook(svc)}
                  >
                    {t('book_now')}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => onNavigate('services')}>
              {t('hero_btn_explore')} ({services.length})
            </button>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2>{t('hiw_title')}</h2>
            <p>{t('hiw_subtitle')}</p>
          </div>

          <div className="grid-4">
            <div className="card how-step-card">
              <div className="how-step-num">1</div>
              <h3>{t('hiw_1_title')}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>{t('hiw_1_desc')}</p>
            </div>
            <div className="card how-step-card">
              <div className="how-step-num">2</div>
              <h3>{t('hiw_2_title')}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>{t('hiw_2_desc')}</p>
            </div>
            <div className="card how-step-card">
              <div className="how-step-num">3</div>
              <h3>{t('hiw_3_title')}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>{t('hiw_3_desc')}</p>
            </div>
            <div className="card how-step-card">
              <div className="how-step-num">4</div>
              <h3>{t('hiw_4_title')}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>{t('hiw_4_desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{t('reviews_title')}</h2>
            <p>{t('reviews_subtitle')}</p>
          </div>

          <div className="grid-3">
            {reviews.slice(0, 6).map((rev) => (
              <div key={rev.id} className="card">
                <div style={{ display: 'flex', gap: '0.2rem', marginBottom: '0.6rem' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      fill={i < rev.rating ? '#F97316' : 'none'}
                      color={i < rev.rating ? '#F97316' : '#CBD5E1'}
                    />
                  ))}
                </div>
                <p style={{ fontStyle: 'italic' }}>"{rev.comment}"</p>
                <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--navy-900)' }}>{rev.customer_name}</strong>
                  {rev.mechanic_name ? ` • Mechanic: ${rev.mechanic_name}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
