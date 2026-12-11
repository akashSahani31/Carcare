import React from 'react';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function ProtectedRoute({ requireAdmin = false, onNavigate, children }) {
  const { user, isAdmin, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="container section">
        <div className="card">{t('loading')}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container section">
        <div className="card" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <Lock size={40} color="#F97316" style={{ margin: '0 auto 0.75rem auto' }} />
          <h2>{t('auth_title_login')}</h2>
          <p style={{ color: 'var(--text-muted)' }}>{t('s6_login_prompt')}</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('auth')}>
            {t('nav_login')}
          </button>
        </div>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="container section">
        <div className="alert alert-error" style={{ maxWidth: 600, margin: '0 auto' }}>
          <Lock size={22} />
          <div>
            <strong>{t('admin_restricted')}</strong>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
