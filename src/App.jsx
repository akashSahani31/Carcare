import React, { useEffect, useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import {
  fetchServices,
  fetchServiceCentres,
  fetchPublishedReviews,
} from './lib/dataService';
import { DEFAULT_SERVICES, DEFAULT_SERVICE_CENTRES, DEFAULT_REVIEWS } from './lib/constants';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import BookServicePage from './pages/BookServicePage';
import TrackRepairPage from './pages/TrackRepairPage';
import EmergencyPage from './pages/EmergencyPage';
import SupportPage from './pages/SupportPage';
import AuthPage from './pages/AuthPage';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AppShell() {
  const [page, setPage] = useState('home');
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [centres, setCentres] = useState(DEFAULT_SERVICE_CENTRES);
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS);
  const [bookingDraft, setBookingDraft] = useState(null);
  const [trackCode, setTrackCode] = useState('');

  const loadCatalog = async () => {
    try {
      const [sList, cList, rList] = await Promise.all([
        fetchServices(),
        fetchServiceCentres(),
        fetchPublishedReviews(),
      ]);
      if (sList.length > 0) setServices(sList);
      if (cList.length > 0) setCentres(cList);
      if (rList.length > 0) setReviews(rList);
    } catch {
      // Keep defaults if catalog query fails
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const navigate = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickStart = ({ carBrand, serviceId, date, timeSlot, location }) => {
    setBookingDraft({
      carBrand,
      serviceIds: serviceId ? [serviceId] : [],
      date,
      timeSlot,
      location,
      jumpToStep: location ? 5 : 4,
    });
    navigate('book');
  };

  const handleSelectServiceToBook = (svc) => {
    setBookingDraft({
      serviceIds: [svc.id],
      jumpToStep: 1,
    });
    navigate('book');
  };

  const handleTrackBooking = (code) => {
    setTrackCode(code);
    navigate('track');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar currentPage={page} onNavigate={navigate} />

      <main style={{ flex: 1 }}>
        {page === 'home' && (
          <HomePage
            services={services}
            reviews={reviews}
            onNavigate={navigate}
            onQuickStart={handleQuickStart}
            onSelectServiceToBook={handleSelectServiceToBook}
          />
        )}

        {page === 'services' && (
          <ServicesPage
            services={services}
            onSelectServiceToBook={handleSelectServiceToBook}
          />
        )}

        {page === 'book' && (
          <BookServicePage
            services={services}
            centres={centres}
            initialDraft={bookingDraft}
            onNavigate={navigate}
            onTrackBooking={handleTrackBooking}
          />
        )}

        {page === 'track' && <TrackRepairPage initialBookingCode={trackCode} />}

        {page === 'emergency' && <EmergencyPage />}

        {page === 'support' && <SupportPage services={services} />}

        {page === 'auth' && <AuthPage onNavigate={navigate} />}

        {page === 'dashboard' && (
          <ProtectedRoute onNavigate={navigate}>
            <CustomerDashboard
              onNavigate={navigate}
              onTrackBooking={handleTrackBooking}
              onReviewSubmitted={loadCatalog}
            />
          </ProtectedRoute>
        )}

        {page === 'admin' && (
          <ProtectedRoute requireAdmin onNavigate={navigate}>
            <AdminDashboard onCatalogChanged={loadCatalog} />
          </ProtectedRoute>
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </LanguageProvider>
  );
}
