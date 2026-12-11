import React, { useEffect, useState } from 'react';
import {
  SearchCheck,
  CheckCircle2,
  Clock,
  Wrench,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { REPAIR_STAGES } from '../lib/constants';
import { trackBookingByCode, respondToExtraCost } from '../lib/dataService';
import { useLanguage } from '../context/LanguageContext';

export default function TrackRepairPage({ initialBookingCode = '' }) {
  const { t } = useLanguage();
  const [code, setCode] = useState(initialBookingCode || 'CC-2026-1001');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const stageLabels = [
    t('track_stage_1'),
    t('track_stage_2'),
    t('track_stage_3'),
    t('track_stage_4'),
    t('track_stage_5'),
    t('track_stage_6'),
    t('track_stage_7'),
  ];

  const lookup = async (targetCode) => {
    const query = (targetCode || code).trim();
    if (!query) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await trackBookingByCode(query);
      setResult(data);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialBookingCode) {
      setCode(initialBookingCode);
      lookup(initialBookingCode);
    }
  }, [initialBookingCode]);

  const handleDecision = async (decision) => {
    if (!result?.id) return;
    await respondToExtraCost(result.id, decision);
    await lookup(result.booking_code);
  };

  const currentStageIdx = result ? REPAIR_STAGES.indexOf(result.repair_stage) : -1;

  return (
    <div className="container section">
      <div className="section-header">
        <h1>{t('track_title')}</h1>
        <p>{t('track_subtitle')}</p>
      </div>

      <form
        className="card"
        style={{ maxWidth: 680, margin: '0 auto 2rem auto' }}
        onSubmit={(e) => {
          e.preventDefault();
          lookup();
        }}
      >
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: '1 1 260px' }}
            placeholder={t('track_input_ph')}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <SearchCheck size={19} /> {t('track_btn')}
          </button>
        </div>
        <span className="form-hint" style={{ display: 'block', marginTop: '0.5rem' }}>
          Sample ID to try: <strong>CC-2026-1001</strong>
        </span>
      </form>

      {loading && <div className="card">{t('loading')}</div>}

      {!loading && searched && !result && (
        <div className="alert alert-warning" style={{ maxWidth: 680, margin: '0 auto' }}>
          <AlertTriangle size={20} />
          <span>{t('track_not_found')}</span>
        </div>
      )}

      {!loading && result && (
        <div className="card" style={{ padding: '1.75rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              paddingBottom: '1rem',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <div>
              <span className="badge badge-confirmed" style={{ marginBottom: '0.4rem' }}>
                {result.booking_code}
              </span>
              <h2>
                {result.vehicle_snapshot?.manufacturer} {result.vehicle_snapshot?.model} (
                {result.vehicle_snapshot?.year})
              </h2>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                {result.service_centre_name} • {result.booking_date} ({result.time_slot})
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Mechanic</div>
              <strong>{result.mechanic_name || 'Assigned at Centre'}</strong>
              <div style={{ marginTop: '0.35rem' }}>
                <span className="badge badge-pending">{result.status}</span>
              </div>
            </div>
          </div>

          {/* Extra Cost Customer Approval Banner */}
          {result.extra_cost_status === 'pending_approval' && result.extra_inspection_cost > 0 && (
            <div className="alert alert-warning" style={{ marginTop: '1.25rem', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                <AlertTriangle size={20} /> {t('approval_banner_title')} (+₹
                {Number(result.extra_inspection_cost).toLocaleString('en-IN')})
              </div>
              <p style={{ margin: 0 }}>{result.extra_inspection_note}</p>
              {result.id && (
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleDecision('approved')}
                  >
                    <ThumbsUp size={16} /> {t('approval_approve')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleDecision('declined')}
                  >
                    <ThumbsDown size={16} /> {t('approval_decline')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 7-Stage Visual Tracker */}
          <div className="tracker-stages">
            {REPAIR_STAGES.map((stage, idx) => {
              const isDone = currentStageIdx > idx || result.repair_stage === 'Completed';
              const isCurrent = currentStageIdx === idx && result.repair_stage !== 'Completed';
              return (
                <div
                  key={stage}
                  className={`tracker-stage ${isDone ? 'done' : isCurrent ? 'current' : ''}`}
                >
                  {isDone ? (
                    <CheckCircle2 size={24} />
                  ) : isCurrent ? (
                    <Wrench size={24} />
                  ) : (
                    <Clock size={24} />
                  )}
                  <span>{stageLabels[idx] || stage}</span>
                </div>
              );
            })}
          </div>

          {/* Repair Timeline Logs */}
          <div>
            <h3>{t('track_timeline')}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {(result.logs || []).map((log, i) => (
                <div
                  key={i}
                  style={{
                    padding: '0.8rem 1rem',
                    background: '#f8fafc',
                    borderLeft: '4px solid var(--orange-500)',
                    borderRadius: 6,
                  }}
                >
                  <strong>{log.stage}</strong>
                  <p style={{ margin: '0.2rem 0', fontSize: '0.95rem' }}>{log.note}</p>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
