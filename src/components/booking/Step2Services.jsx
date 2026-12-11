import React from 'react';
import { Check, Clock, Wrench } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import ServiceIcon from '../ServiceIcon';

export default function Step2Services({ services, selectedIds, onToggle }) {
  const { t } = useLanguage();

  return (
    <div>
      <h2 style={{ marginBottom: '0.35rem' }}>
        <Wrench size={24} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
        {t('s2_title')}
      </h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>{t('multi_select_hint')}</p>

      <div className="grid-3">
        {services.map((svc) => {
          const isSelected = selectedIds.includes(svc.id);
          return (
            <div
              key={svc.id}
              className={`card service-card ${isSelected ? 'selected' : ''}`}
            >
              <div>
                <div className="service-icon-box">
                  <ServiceIcon name={svc.icon_name} />
                </div>
                <h3>{t(`svc_names.${svc.slug}`, svc.name)}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem' }}>
                  {t(`svc_descs.${svc.slug}`, svc.description)}
                </p>
                <div className="service-plain-note">
                  {t(`svc_plain.${svc.slug}`, svc.plain_explanation)}
                </div>
              </div>

              <div>
                <div className="service-meta">
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>
                      {t('starting_from')}
                    </span>
                    <span className="service-price">₹{Number(svc.base_price).toLocaleString('en-IN')}</span>
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    <Clock size={14} /> {svc.duration_text}
                  </span>
                </div>

                <button
                  type="button"
                  className={`btn ${isSelected ? 'btn-secondary' : 'btn-outline'}`}
                  style={{ width: '100%', marginTop: '0.75rem' }}
                  onClick={() => onToggle(svc.id)}
                >
                  {isSelected ? (
                    <>
                      <Check size={17} /> {t('selected_label')}
                    </>
                  ) : (
                    t('select_service')
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
