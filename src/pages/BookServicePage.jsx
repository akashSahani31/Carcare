import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, SearchCheck, CalendarCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  createBooking,
  fetchCustomerVehicles,
  uploadVehicleMedia,
} from '../lib/dataService';
import Step1Vehicle from '../components/booking/Step1Vehicle';
import Step2Services from '../components/booking/Step2Services';
import Step3Problem from '../components/booking/Step3Problem';
import Step4Location from '../components/booking/Step4Location';
import Step5DateTime from '../components/booking/Step5DateTime';
import Step6Summary from '../components/booking/Step6Summary';

export default function BookServicePage({
  services,
  centres,
  initialDraft,
  onNavigate,
  onTrackBooking,
}) {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const today = new Date().toISOString().slice(0, 10);

  const [step, setStep] = useState(1);
  const [savedVehicles, setSavedVehicles] = useState([]);
  const [vehicle, setVehicle] = useState({
    id: null,
    manufacturer: initialDraft?.carBrand || 'Maruti Suzuki',
    model: 'Swift',
    year: 2022,
    fuel_type: 'Petrol',
    registration_number: '',
  });
  const [selectedServiceIds, setSelectedServiceIds] = useState(
    initialDraft?.serviceIds || (services[0]?.id ? [services[0].id] : [])
  );
  const [symptoms, setSymptoms] = useState([]);
  const [description, setDescription] = useState('');
  const [isDrivable, setIsDrivable] = useState(true);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [address, setAddress] = useState(initialDraft?.location || '');
  const [coords, setCoords] = useState(null);
  const [centreId, setCentreId] = useState(centres[0]?.id || '');
  const [pickupRequested, setPickupRequested] = useState(true);
  const [bookingDate, setBookingDate] = useState(initialDraft?.date || today);
  const [timeSlot, setTimeSlot] = useState(initialDraft?.timeSlot || '');
  const [additionalRequests, setAdditionalRequests] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (!centreId && centres.length > 0) {
      setCentreId(centres[0].id);
    }
  }, [centres, centreId]);

  useEffect(() => {
    if (initialDraft?.serviceIds?.length) {
      setSelectedServiceIds(initialDraft.serviceIds);
    }
    if (initialDraft?.carBrand) {
      setVehicle((v) => ({ ...v, manufacturer: initialDraft.carBrand }));
    }
    if (initialDraft?.location) {
      setAddress(initialDraft.location);
    }
    if (initialDraft?.date) {
      setBookingDate(initialDraft.date);
    }
    if (initialDraft?.timeSlot) {
      setTimeSlot(initialDraft.timeSlot);
    }
    if (initialDraft?.jumpToStep) {
      setStep(initialDraft.jumpToStep);
    }
  }, [initialDraft]);

  useEffect(() => {
    if (user?.id) {
      fetchCustomerVehicles(user.id).then(setSavedVehicles).catch(() => {});
    }
  }, [user]);

  const selectedServices = services.filter((s) => selectedServiceIds.includes(s.id));
  const chosenCentre = centres.find((c) => c.id === centreId) || centres[0];

  const toggleService = (id) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSymptom = (id) => {
    setSymptoms((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const validateAndNext = () => {
    setError('');
    if (step === 1) {
      if (!vehicle.manufacturer || !vehicle.model.trim()) {
        setError(t('err_required_fields'));
        return;
      }
    } else if (step === 2) {
      if (selectedServiceIds.length === 0) {
        setError(t('err_select_service'));
        return;
      }
    } else if (step === 4) {
      if (!address.trim() || !centreId) {
        setError(t('err_required_fields'));
        return;
      }
    } else if (step === 5) {
      if (!bookingDate || !timeSlot) {
        setError(t('err_select_slot'));
        return;
      }
    }
    setStep((s) => Math.min(6, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirm = async () => {
    if (!user) return;
    setError('');
    setSubmitting(true);
    try {
      const media_urls = await uploadVehicleMedia(mediaFiles, user.id);
      const created = await createBooking({
        customer_id: user.id,
        customer_name: profile?.full_name || user.email,
        customer_phone: profile?.phone || '',
        vehicle,
        selectedServices,
        problem_symptoms: symptoms,
        problem_description: description,
        is_drivable: isDrivable,
        address,
        customer_lat: coords?.lat,
        customer_lng: coords?.lng,
        service_centre_id: centreId,
        pickup_requested: pickupRequested,
        booking_date: bookingDate,
        time_slot: timeSlot,
        additional_requests: additionalRequests,
        media_urls,
      });
      setConfirmedBooking(created);
    } catch (err) {
      setError(err.message || 'Unable to confirm booking. Please try another slot.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="container section">
        <div className="card" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center', padding: '2.2rem' }}>
          <CheckCircle2 size={58} color="#15803D" style={{ margin: '0 auto 0.9rem auto' }} />
          <h1>{t('s6_success_title')}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{t('s6_success_msg')}</p>

          <div
            style={{
              background: 'var(--navy-900)',
              color: '#fff',
              borderRadius: 'var(--radius-md)',
              padding: '1.15rem',
              margin: '1.25rem 0',
            }}
          >
            <div style={{ fontSize: '0.9rem', color: '#CBD5E1' }}>{t('s6_booking_id')}</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '0.05em', color: '#FB923C' }}>
              {confirmedBooking.booking_code}
            </div>
          </div>

          <div style={{ textAlign: 'left', marginBottom: '1.5rem', background: '#f8fafc', padding: '1rem', borderRadius: 8 }}>
            <p style={{ marginBottom: '0.35rem' }}>
              <strong>{t('s6_vehicle')}:</strong> {confirmedBooking.vehicle_snapshot.manufacturer}{' '}
              {confirmedBooking.vehicle_snapshot.model} ({confirmedBooking.vehicle_snapshot.year})
            </p>
            <p style={{ marginBottom: '0.35rem' }}>
              <strong>{t('s6_schedule')}:</strong> {confirmedBooking.booking_date} • {confirmedBooking.time_slot}
            </p>
            <p style={{ marginBottom: '0.35rem' }}>
              <strong>{t('s6_location')}:</strong> {confirmedBooking.address}
            </p>
            <p style={{ marginBottom: 0 }}>
              <strong>{t('price_total')}:</strong> ₹
              {Number(confirmedBooking.total_estimated_cost).toLocaleString('en-IN')}
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onTrackBooking(confirmedBooking.booking_code)}
            >
              <SearchCheck size={18} /> {t('nav_track')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate('dashboard')}>
              <CalendarCheck size={18} /> {t('nav_my_bookings')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stepLabels = [
    t('step_1'),
    t('step_2'),
    t('step_3'),
    t('step_4'),
    t('step_5'),
    t('step_6'),
  ];

  return (
    <div className="container section">
      <div className="section-header" style={{ marginBottom: '1.5rem' }}>
        <h1>{t('book_page_title')}</h1>
        <p>{t('book_page_sub')}</p>
      </div>

      {/* Stepper */}
      <div className="wizard-steps" role="tablist" aria-label="Booking steps">
        {stepLabels.map((label, idx) => {
          const num = idx + 1;
          const stateClass = step === num ? 'active' : step > num ? 'done' : '';
          return (
            <button
              key={label}
              type="button"
              className={`wizard-step-item ${stateClass}`}
              onClick={() => {
                if (num < step) setStep(num);
              }}
            >
              <span className="wizard-step-circle">{num}</span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: '1.75rem' }}>
        {step === 1 && (
          <Step1Vehicle
            vehicle={vehicle}
            onChange={setVehicle}
            savedVehicles={savedVehicles}
          />
        )}
        {step === 2 && (
          <Step2Services
            services={services}
            selectedIds={selectedServiceIds}
            onToggle={toggleService}
          />
        )}
        {step === 3 && (
          <Step3Problem
            symptoms={symptoms}
            onToggleSymptom={toggleSymptom}
            description={description}
            onDescriptionChange={setDescription}
            isDrivable={isDrivable}
            onDrivableChange={setIsDrivable}
            files={mediaFiles}
            onFilesChange={setMediaFiles}
          />
        )}
        {step === 4 && (
          <Step4Location
            address={address}
            onAddressChange={setAddress}
            coords={coords}
            onCoordsChange={setCoords}
            centres={centres}
            centreId={centreId}
            onCentreChange={setCentreId}
            pickupRequested={pickupRequested}
            onPickupChange={setPickupRequested}
          />
        )}
        {step === 5 && (
          <Step5DateTime
            centreId={centreId}
            bookingDate={bookingDate}
            onDateChange={setBookingDate}
            timeSlot={timeSlot}
            onTimeSlotChange={setTimeSlot}
            additionalRequests={additionalRequests}
            onRequestsChange={setAdditionalRequests}
          />
        )}
        {step === 6 && (
          <Step6Summary
            vehicle={vehicle}
            selectedServices={selectedServices}
            centre={chosenCentre}
            bookingDate={bookingDate}
            timeSlot={timeSlot}
            address={address}
            pickupRequested={pickupRequested}
            additionalRequests={additionalRequests}
            onConfirm={handleConfirm}
            submitting={submitting}
          />
        )}

        {/* Navigation Buttons */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '1.75rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-color)',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="btn btn-outline"
            disabled={step === 1}
            onClick={() => {
              setError('');
              setStep((s) => Math.max(1, s - 1));
            }}
          >
            <ArrowLeft size={18} /> {t('btn_prev')}
          </button>

          {step < 6 && (
            <button type="button" className="btn btn-primary btn-lg" onClick={validateAndNext}>
              {t('btn_next')} <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
