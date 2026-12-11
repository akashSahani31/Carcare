import React, { useState } from 'react';
import {
  Car,
  Home,
  Wrench,
  HelpCircle,
  CalendarCheck,
  PhoneCall,
  Globe,
  LogIn,
  LogOut,
  ShieldCheck,
  AlertTriangle,
  SearchCheck,
  Menu,
  X,
  Database,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { SUPPORTED_LANGUAGES } from '../lib/constants';
import { isSupabaseConfigured } from '../lib/supabaseClient';

export default function Navbar({ currentPage, onNavigate }) {
  const { language, setLanguage, t } = useLanguage();
  const { user, profile, isAdmin, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (page) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <div className="no-print">
      {/* Top Language Welcome Bar (accessible before login) */}
      <div className="lang-welcome-bar">
        <div className="container lang-welcome-inner">
          <div className="lang-welcome-text">
            <Globe size={16} aria-hidden="true" />
            <span>{t('lang_welcome')}</span>
          </div>
          <div className="lang-pills" role="group" aria-label="Language selector">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={`lang-pill ${language === lang.code ? 'active' : ''}`}
                onClick={() => setLanguage(lang.code)}
              >
                {lang.native}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="navbar">
        <div className="container navbar-inner">
          <button
            type="button"
            className="brand-logo"
            onClick={() => go('home')}
            aria-label={t('brand_name')}
          >
            <span className="brand-icon">
              <Car size={24} aria-hidden="true" />
            </span>
            <span>
              <span className="brand-title">{t('brand_name')}</span>
              <span className="brand-sub">{t('brand_tagline')}</span>
            </span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
            <button
              type="button"
              className={`nav-link-btn ${currentPage === 'home' ? 'active' : ''}`}
              onClick={() => go('home')}
            >
              <Home size={17} /> {t('nav_home')}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${currentPage === 'services' ? 'active' : ''}`}
              onClick={() => go('services')}
            >
              <Wrench size={17} /> {t('nav_services')}
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => {
                go('home');
                setTimeout(() => {
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
            >
              <HelpCircle size={17} /> {t('nav_how_it_works')}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${currentPage === 'track' ? 'active' : ''}`}
              onClick={() => go('track')}
            >
              <SearchCheck size={17} /> {t('nav_track')}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={() => go('dashboard')}
            >
              <CalendarCheck size={17} /> {t('nav_my_bookings')}
            </button>
            <button
              type="button"
              className={`nav-link-btn emergency-link ${currentPage === 'emergency' ? 'active' : ''}`}
              onClick={() => go('emergency')}
            >
              <AlertTriangle size={17} /> {t('nav_emergency')}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${currentPage === 'support' ? 'active' : ''}`}
              onClick={() => go('support')}
            >
              <PhoneCall size={17} /> {t('nav_contact')}
            </button>

            {isAdmin && (
              <button
                type="button"
                className={`nav-link-btn ${currentPage === 'admin' ? 'active' : ''}`}
                onClick={() => go('admin')}
              >
                <ShieldCheck size={17} /> {t('nav_admin')}
              </button>
            )}
          </nav>

          <div className="nav-actions">
            <select
              className="lang-select-nav"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Language"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.native} ({lang.label})
                </option>
              ))}
            </select>

            {user ? (
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={async () => {
                  await signOut();
                  go('home');
                }}
                title={profile?.email || ''}
              >
                <LogOut size={16} /> {t('nav_logout')}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => go('auth')}
              >
                <LogIn size={16} /> {t('nav_login')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Environment Status Banner */}
      {!isSupabaseConfigured && (
        <div className="mode-banner">
          <div className="container mode-banner-inner">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Database size={16} aria-hidden="true" />
              {t('demo_mode_banner')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
