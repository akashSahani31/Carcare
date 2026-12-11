import React from 'react';
import { AlertCircle, Camera, Check } from 'lucide-react';
import { COMMON_PROBLEMS } from '../../lib/constants';
import { useLanguage } from '../../context/LanguageContext';

export default function Step3Problem({
  symptoms,
  onToggleSymptom,
  description,
  onDescriptionChange,
  isDrivable,
  onDrivableChange,
  files,
  onFilesChange,
}) {
  const { t } = useLanguage();

  return (
    <div>
      <h2 style={{ marginBottom: '1rem' }}>
        <AlertCircle size={24} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
        {t('s3_title')}
      </h2>

      <div className="form-group">
        <span className="form-label">{t('s3_common_label')}</span>
        <div className="chip-group">
          {COMMON_PROBLEMS.map((p) => {
            const active = symptoms.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                className={`chip-btn ${active ? 'selected' : ''}`}
                onClick={() => onToggleSymptom(p.id)}
              >
                {active && <Check size={16} />}
                {t(p.key)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="p-desc">
          {t('s3_desc_label')}
        </label>
        <textarea
          id="p-desc"
          className="form-textarea"
          placeholder={t('s3_desc_ph')}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
        />
      </div>

      <div className="form-group">
        <span className="form-label">{t('s3_drivable_label')}</span>
        <div className="chip-group">
          <button
            type="button"
            className={`chip-btn ${isDrivable ? 'selected' : ''}`}
            onClick={() => onDrivableChange(true)}
          >
            {isDrivable && <Check size={16} />} {t('s3_drivable_yes')}
          </button>
          <button
            type="button"
            className={`chip-btn ${!isDrivable ? 'selected' : ''}`}
            onClick={() => onDrivableChange(false)}
          >
            {!isDrivable && <Check size={16} />} {t('s3_drivable_no')}
          </button>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="p-media">
          <Camera size={18} /> {t('s3_media_label')}
        </label>
        <input
          id="p-media"
          type="file"
          multiple
          accept="image/*,video/*"
          className="form-input"
          onChange={(e) => onFilesChange(Array.from(e.target.files || []))}
        />
        <span className="form-hint">{t('s3_media_hint')}</span>
        {files.length > 0 && (
          <div style={{ marginTop: '0.5rem', fontSize: '0.92rem', color: 'var(--success)' }}>
            {files.map((f) => f.name).join(', ')}
          </div>
        )}
      </div>
    </div>
  );
}
