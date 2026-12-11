import React from 'react';
import { Clock, Info } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import ServiceIcon from '../components/ServiceIcon';

export default function ServicesPage({ services, onSelectServiceToBook }) {
  const { t } = useLanguage();

  return (
    <div className="container section">
      <div className="section-header">
        <h1>{t('services_title')}</h1>
        <p>{t('services_subtitle')}</p>
      </div>

      <div className="alert alert-info" style={{ marginBottom: '1.75rem' }}>
        <Info size={20} style={{ flexShrink: 0 }} />
        <span>{t('price_inspection_notice')}</span>
      </div>

      <div className="grid-3">
        {services.map((svc) => (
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
              {svc.requires_inspection && (
                <span className="badge badge-pending" style={{ marginTop: '0.4rem' }}>
                  {t('inspection_required_badge')}
                </span>
              )}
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
    </div>
  );
}
