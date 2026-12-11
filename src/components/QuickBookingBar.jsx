import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Car, Wrench, Search } from 'lucide-react';
import { CAR_BRANDS, TIME_SLOTS } from '../lib/constants';
import { useLanguage } from '../context/LanguageContext';

export default function QuickBookingBar({ services, onQuickStart }) {
  const { t } = useLanguage();
  const today = new Date().toISOString().slice(0, 10);

  const [carBrand, setCarBrand] = useState('Maruti Suzuki');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [location, setLocation] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onQuickStart({
      carBrand,
      serviceId: serviceId || services[0]?.id,
      date,
      timeSlot,
      location,
    });
  };

  return (
    <div className="container quick-booking-wrap">
      <form className="quick-booking-card" onSubmit={handleSubmit}>
        <div className="quick-booking-title">
          <Calendar size={22} color="#F97316" />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{t('qb_title')}</h2>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-muted)' }}>
              {t('qb_subtitle')}
            </p>
          </div>
        </div>

        <div className="quick-booking-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="qb-car">
              <Car size={16} /> {t('qb_car')}
            </label>
            <select
              id="qb-car"
              className="form-select"
              value={carBrand}
              onChange={(e) => setCarBrand(e.target.value)}
            >
              {Object.keys(CAR_BRANDS).map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="qb-service">
              <Wrench size={16} /> {t('qb_service')}
            </label>
            <select
              id="qb-service"
              className="form-select"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {t(`svc_names.${s.slug}`, s.name)} (₹{s.base_price})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="qb-date">
              <Calendar size={16} /> {t('qb_date')}
            </label>
            <input
              id="qb-date"
              type="date"
              min={today}
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="qb-time">
              <Clock size={16} /> {t('qb_time')}
            </label>
            <select
              id="qb-time"
              className="form-select"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="qb-location">
              <MapPin size={16} /> {t('qb_location')}
            </label>
            <input
              id="qb-location"
              type="text"
              className="form-input"
              placeholder={t('qb_location_ph')}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg">
            <Search size={18} /> {t('qb_btn')}
          </button>
        </div>
      </form>
    </div>
  );
}
