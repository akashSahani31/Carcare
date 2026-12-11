import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function ReviewModal({ booking, onClose, onSubmit }) {
  const { t } = useLanguage();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reportedIssue, setReportedIssue] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setBusy(true);
    try {
      await onSubmit({
        booking_id: booking.id,
        mechanic_name: booking.mechanic_name || '',
        rating,
        comment,
        reported_issue: reportedIssue,
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>{t('review_modal_title')}</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose} aria-label={t('close')}>
            <X size={18} />
          </button>
        </div>

        <p style={{ color: 'var(--text-muted)' }}>
          Booking <strong>{booking.booking_code}</strong> • Mechanic:{' '}
          <strong>{booking.mechanic_name || 'CarCare Team'}</strong>
        </p>

        <form onSubmit={handleSend}>
          <div className="form-group">
            <span className="form-label">Rating (1 to 5 Stars)</span>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0.2rem',
                  }}
                  aria-label={`${num} stars`}
                >
                  <Star
                    size={32}
                    fill={num <= rating ? '#F97316' : 'none'}
                    color={num <= rating ? '#F97316' : '#CBD5E1'}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="rev-comment">
              Your Review &amp; Mechanic Feedback *
            </label>
            <textarea
              id="rev-comment"
              required
              className="form-textarea"
              placeholder="How was the service quality, punctuality, and mechanic behaviour?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="rev-issue">
              Report Any Problem (Optional)
            </label>
            <input
              id="rev-issue"
              type="text"
              className="form-input"
              placeholder="Mention any unresolved issue if applicable"
              value={reportedIssue}
              onChange={(e) => setReportedIssue(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            {busy ? t('loading') : t('review_submit')}
          </button>
        </form>
      </div>
    </div>
  );
}
