import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Info } from 'lucide-react';
import { getSlotAvailability } from '../../lib/dataService';
import { useLanguage } from '../../context/LanguageContext';

export default function Step5DateTime({
  centreId,
  bookingDate,
  onDateChange,
  timeSlot,
  onTimeSlotChange,
  additionalRequests,
  onRequestsChange,
}) {
  const { t } = useLanguage();
  const today = new Date().toISOString().slice(0, 10);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!centreId || !bookingDate) return;
      setLoadingSlots(true);
      try {
        const res = await getSlotAvailability(centreId, bookingDate);
        if (active) setSlots(res);
      } catch {
        if (active) setSlots([]);
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [centreId, bookingDate]);

  return (
    <div>
      <h2 style={{ marginBottom: '1rem' }}>
        <Calendar size={24} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
        {t('s5_title')}
      </h2>

      <div className="form-group" style={{ maxWidth: 320 }}>
        <label className="form-label" htmlFor="bk-date">
          {t('s5_date_label')} *
        </label>
        <input
          id="bk-date"
          type="date"
          min={today}
          className="form-input"
          value={bookingDate}
          onChange={(e) => {
            onDateChange(e.target.value);
            onTimeSlotChange('');
          }}
        />
      </div>

      <div className="form-group">
        <span className="form-label">
          <Clock size={18} /> {t('s5_slot_label')} *
        </span>
        <div className="alert alert-info" style={{ marginBottom: '0.85rem' }}>
          <Info size={18} />
          <span style={{ fontSize: '0.92rem' }}>{t('s5_slot_note')}</span>
        </div>

        {loadingSlots ? (
          <div className="card">{t('loading')}</div>
        ) : (
          <div className="slot-grid">
            {slots.map((s) => {
              const remaining = Math.max(0, s.capacity - s.booked_count);
              const selected = timeSlot === s.time_slot;
              return (
                <button
                  key={s.time_slot}
                  type="button"
                  disabled={!s.is_available}
                  className={`slot-btn ${selected ? 'selected' : ''}`}
                  onClick={() => onTimeSlotChange(s.time_slot)}
                >
                  <strong style={{ fontSize: '1rem' }}>{s.time_slot}</strong>
                  <span
                    style={{
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      color: s.is_available ? 'var(--success)' : 'var(--danger)',
                    }}
                  >
                    {s.is_available ? `${remaining} ${t('s5_slot_avail')}` : t('s5_slot_full')}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="form-group" style={{ marginTop: '1.25rem' }}>
        <label className="form-label" htmlFor="bk-notes">
          {t('s5_notes_label')}
        </label>
        <textarea
          id="bk-notes"
          className="form-textarea"
          placeholder={t('s5_notes_ph')}
          value={additionalRequests}
          onChange={(e) => onRequestsChange(e.target.value)}
        />
      </div>
    </div>
  );
}
