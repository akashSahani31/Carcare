import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Car,
  CreditCard,
  Download,
  User,
  XCircle,
  SearchCheck,
  Star,
  PhoneCall,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { CAR_BRANDS, FUEL_TYPES, SUPPORTED_LANGUAGES } from '../lib/constants';
import {
  fetchCustomerBookings,
  fetchCustomerVehicles,
  addCustomerVehicle,
  rescheduleBooking,
  cancelBooking,
  respondToExtraCost,
  markBookingPaid,
  submitReview,
  getSlotAvailability,
} from '../lib/dataService';
import ReviewModal from '../components/ReviewModal';

export default function CustomerDashboard({ onNavigate, onTrackBooking, onReviewSubmitted }) {
  const { user, profile, updateProfile } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [tab, setTab] = useState('upcoming');
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  // Reschedule modal
  const [reschedTarget, setReschedTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [availSlots, setAvailSlots] = useState([]);

  // Review modal
  const [reviewTarget, setReviewTarget] = useState(null);

  // Add vehicle state
  const [newVeh, setNewVeh] = useState({
    manufacturer: 'Maruti Suzuki',
    model: 'Swift',
    year: 2023,
    fuel_type: 'Petrol',
    registration_number: '',
  });

  // Profile form state
  const [profForm, setProfForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    preferred_language: language,
  });

  useEffect(() => {
    setProfForm({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      address: profile?.address || '',
      preferred_language: language,
    });
  }, [profile, language]);

  const loadData = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [bData, vData] = await Promise.all([
        fetchCustomerBookings(user.id),
        fetchCustomerVehicles(user.id),
      ]);
      setBookings(bData);
      setVehicles(vData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    if (reschedTarget && newDate) {
      getSlotAvailability(reschedTarget.service_centre_id, newDate).then(setAvailSlots);
    }
  }, [reschedTarget, newDate]);

  const upcoming = bookings.filter((b) => ['Pending', 'Confirmed'].includes(b.status));
  const previous = bookings.filter((b) => b.status === 'Completed');
  const cancelled = bookings.filter((b) => ['Cancelled', 'Rejected'].includes(b.status));

  const downloadInvoice = (b) => {
    const lines = [
      '=========================================',
      '          CARCARE SERVICE INVOICE        ',
      '=========================================',
      `Booking ID     : ${b.booking_code}`,
      `Customer       : ${profile?.full_name || user?.email}`,
      `Vehicle        : ${b.vehicle_snapshot?.manufacturer} ${b.vehicle_snapshot?.model} (${b.vehicle_snapshot?.year})`,
      `Reg. Number    : ${b.vehicle_snapshot?.registration_number || 'N/A'}`,
      `Service Centre : ${b.service_centre_name}`,
      `Date & Slot    : ${b.booking_date} | ${b.time_slot}`,
      `Status         : ${b.status} (${b.repair_stage})`,
      '-----------------------------------------',
      'Services:',
      ...(b.services || []).map((s) => `  - ${s.service_name}: Rs. ${s.price_snapshot}`),
      '-----------------------------------------',
      `Service Charge : Rs. ${b.service_charge}`,
      `Spare Parts Est: Rs. ${b.parts_estimate}`,
      `Labour Charge  : Rs. ${b.labour_charge}`,
      `GST / Taxes    : Rs. ${b.tax_amount}`,
      `Extra Approved : Rs. ${b.extra_cost_status === 'approved' ? b.extra_inspection_cost : 0}`,
      `TOTAL AMOUNT   : Rs. ${b.final_approved_cost || b.total_estimated_cost}`,
      `Payment Status : ${(b.payment_status || 'unpaid').toUpperCase()}`,
      '=========================================',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CarCare-Invoice-${b.booking_code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveReschedule = async (e) => {
    e.preventDefault();
    if (!newDate || !newSlot) return;
    try {
      await rescheduleBooking(
        reschedTarget.id,
        newDate,
        newSlot,
        reschedTarget.service_centre_id
      );
      setReschedTarget(null);
      setNotice(`Appointment ${reschedTarget.booking_code} rescheduled successfully.`);
      await loadData();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleCancel = async (b) => {
    await cancelBooking(b.id);
    setNotice(`Booking ${b.booking_code} has been cancelled.`);
    await loadData();
  };

  const handleExtraDecision = async (b, decision) => {
    await respondToExtraCost(b.id, decision);
    setNotice(`Extra inspection cost ${decision}.`);
    await loadData();
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    await addCustomerVehicle({
      customer_id: user.id,
      ...newVeh,
      year: Number(newVeh.year),
    });
    setNewVeh({ ...newVeh, registration_number: '' });
    setNotice('Vehicle added to your garage.');
    await loadData();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile(profForm);
    setLanguage(profForm.preferred_language);
    setNotice('Profile saved successfully.');
  };

  const renderBookingList = (list) => {
    if (list.length === 0) {
      return (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No bookings found in this section.</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('book')}>
            {t('hero_btn_book')}
          </button>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {list.map((b) => (
          <div key={b.id} className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '0.75rem',
              }}
            >
              <div>
                <span className="badge badge-confirmed" style={{ marginRight: '0.5rem' }}>
                  {b.booking_code}
                </span>
                <span
                  className={`badge ${
                    b.status === 'Completed'
                      ? 'badge-completed'
                      : b.status === 'Cancelled' || b.status === 'Rejected'
                      ? 'badge-cancelled'
                      : 'badge-pending'
                  }`}
                >
                  {b.status} • {b.repair_stage}
                </span>
                <h3 style={{ marginTop: '0.5rem' }}>
                  {b.vehicle_snapshot?.manufacturer} {b.vehicle_snapshot?.model} (
                  {b.vehicle_snapshot?.year})
                </h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                  {b.booking_date} • {b.time_slot} • {b.service_centre_name}
                </p>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                  ₹{Number(b.final_approved_cost || b.total_estimated_cost).toLocaleString('en-IN')}
                </div>
                <span className={`badge ${b.payment_status === 'paid' ? 'badge-completed' : 'badge-pending'}`}>
                  {b.payment_status === 'paid' ? 'PAID' : 'UNPAID'}
                </span>
              </div>
            </div>

            <div style={{ fontSize: '0.94rem', marginBottom: '0.85rem' }}>
              <strong>{t('s6_services')}:</strong>{' '}
              {(b.services || []).map((s) => s.service_name).join(', ')}
            </div>

            {b.extra_cost_status === 'pending_approval' && b.extra_inspection_cost > 0 && (
              <div className="alert alert-warning" style={{ flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  <AlertTriangle size={18} /> {t('approval_banner_title')} (+₹
                  {Number(b.extra_inspection_cost).toLocaleString('en-IN')})
                </div>
                <p style={{ margin: 0 }}>{b.extra_inspection_note}</p>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleExtraDecision(b, 'approved')}
                  >
                    <ThumbsUp size={15} /> {t('approval_approve')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleExtraDecision(b, 'declined')}
                  >
                    <ThumbsDown size={15} /> {t('approval_decline')}
                  </button>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onTrackBooking(b.booking_code)}
              >
                <SearchCheck size={16} /> {t('nav_track')}
              </button>

              {['Pending', 'Confirmed'].includes(b.status) && (
                <>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setReschedTarget(b);
                      setNewDate(b.booking_date);
                      setNewSlot('');
                    }}
                  >
                    <Calendar size={16} /> {t('btn_reschedule')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleCancel(b)}
                  >
                    <XCircle size={16} /> {t('btn_cancel_booking')}
                  </button>
                </>
              )}

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => downloadInvoice(b)}
              >
                <Download size={16} /> {t('btn_download_invoice')}
              </button>

              {b.status === 'Completed' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setReviewTarget(b)}
                >
                  <Star size={16} /> {t('btn_rate_service')}
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onNavigate('support')}
              >
                <PhoneCall size={16} /> {t('nav_contact')}
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="container section">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ marginBottom: '0.2rem' }}>{t('cust_title')}</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Welcome, <strong>{profile?.full_name || user?.email}</strong>
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('book')}>
          <Plus size={18} /> {t('hero_btn_book')}
        </button>
      </div>

      {notice && <div className="alert alert-info">{notice}</div>}

      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn ${tab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setTab('upcoming')}
        >
          <Calendar size={17} /> {t('cust_tab_upcoming')} ({upcoming.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'previous' ? 'active' : ''}`}
          onClick={() => setTab('previous')}
        >
          {t('cust_tab_previous')} ({previous.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'cancelled' ? 'active' : ''}`}
          onClick={() => setTab('cancelled')}
        >
          {t('cust_tab_cancelled')} ({cancelled.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'vehicles' ? 'active' : ''}`}
          onClick={() => setTab('vehicles')}
        >
          <Car size={17} /> {t('cust_tab_vehicles')} ({vehicles.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'payments' ? 'active' : ''}`}
          onClick={() => setTab('payments')}
        >
          <CreditCard size={17} /> {t('cust_tab_payments')}
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'profile' ? 'active' : ''}`}
          onClick={() => setTab('profile')}
        >
          <User size={17} /> {t('cust_tab_profile')}
        </button>
      </div>

      {loading ? (
        <div className="card">{t('loading')}</div>
      ) : (
        <>
          {tab === 'upcoming' && renderBookingList(upcoming)}
          {tab === 'previous' && renderBookingList(previous)}
          {tab === 'cancelled' && renderBookingList(cancelled)}

          {tab === 'vehicles' && (
            <div className="grid-2">
              <div className="card">
                <h3>{t('cust_tab_vehicles')}</h3>
                {vehicles.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No saved vehicles yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {vehicles.map((v) => (
                      <div key={v.id} style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: 8 }}>
                        <strong>
                          {v.manufacturer} {v.model} ({v.year})
                        </strong>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                          {v.fuel_type} {v.registration_number ? `• ${v.registration_number}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form className="card" onSubmit={handleAddVehicle}>
                <h3>Add New Vehicle</h3>
                <div className="form-group">
                  <label className="form-label">{t('s1_brand')}</label>
                  <select
                    className="form-select"
                    value={newVeh.manufacturer}
                    onChange={(e) =>
                      setNewVeh({
                        ...newVeh,
                        manufacturer: e.target.value,
                        model: CAR_BRANDS[e.target.value][0],
                      })
                    }
                  >
                    {Object.keys(CAR_BRANDS).map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('s1_model')}</label>
                  <select
                    className="form-select"
                    value={newVeh.model}
                    onChange={(e) => setNewVeh({ ...newVeh, model: e.target.value })}
                  >
                    {(CAR_BRANDS[newVeh.manufacturer] || ['Other']).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">{t('s1_year')}</label>
                    <input
                      type="number"
                      className="form-input"
                      value={newVeh.year}
                      onChange={(e) => setNewVeh({ ...newVeh, year: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('s1_fuel')}</label>
                    <select
                      className="form-select"
                      value={newVeh.fuel_type}
                      onChange={(e) => setNewVeh({ ...newVeh, fuel_type: e.target.value })}
                    >
                      {FUEL_TYPES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('s1_reg')}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newVeh.registration_number}
                    onChange={(e) =>
                      setNewVeh({ ...newVeh, registration_number: e.target.value.toUpperCase() })
                    }
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <Plus size={17} /> Add Vehicle
                </button>
              </form>
            </div>
          )}

          {tab === 'payments' && (
            <div className="card table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.booking_code}</strong></td>
                      <td>{b.booking_date}</td>
                      <td>₹{Number(b.final_approved_cost || b.total_estimated_cost).toLocaleString('en-IN')}</td>
                      <td>
                        <span className={`badge ${b.payment_status === 'paid' ? 'badge-completed' : 'badge-pending'}`}>
                          {b.payment_status === 'paid' ? 'PAID' : 'UNPAID'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {b.payment_status !== 'paid' && b.status !== 'Cancelled' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={async () => {
                                await markBookingPaid(b.id, 'UPI / Online');
                                await loadData();
                              }}
                            >
                              {t('btn_pay_now')}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => downloadInvoice(b)}
                          >
                            <Download size={14} /> Invoice
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'profile' && (
            <form className="card" style={{ maxWidth: 560 }} onSubmit={handleSaveProfile}>
              <h3>{t('cust_tab_profile')}</h3>
              <div className="form-group">
                <label className="form-label">{t('auth_name')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={profForm.full_name}
                  onChange={(e) => setProfForm({ ...profForm, full_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('auth_phone')}</label>
                <input
                  type="tel"
                  className="form-input"
                  value={profForm.phone}
                  onChange={(e) => setProfForm({ ...profForm, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('s4_address_label')}</label>
                <input
                  type="text"
                  className="form-input"
                  value={profForm.address}
                  onChange={(e) => setProfForm({ ...profForm, address: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Language</label>
                <select
                  className="form-select"
                  value={profForm.preferred_language}
                  onChange={(e) => setProfForm({ ...profForm, preferred_language: e.target.value })}
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native} ({l.label})
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary">
                {t('save_changes')}
              </button>
            </form>
          )}
        </>
      )}

      {/* Reschedule Modal */}
      {reschedTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card" onSubmit={handleSaveReschedule}>
            <h2>
              {t('btn_reschedule')} ({reschedTarget.booking_code})
            </h2>
            <div className="form-group">
              <label className="form-label">{t('s5_date_label')}</label>
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                className="form-input"
                value={newDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  setNewSlot('');
                }}
              />
            </div>
            <div className="form-group">
              <span className="form-label">{t('s5_slot_label')}</span>
              <div className="slot-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                {availSlots.map((s) => (
                  <button
                    key={s.time_slot}
                    type="button"
                    disabled={!s.is_available}
                    className={`slot-btn ${newSlot === s.time_slot ? 'selected' : ''}`}
                    onClick={() => setNewSlot(s.time_slot)}
                  >
                    <strong>{s.time_slot}</strong>
                    <span style={{ fontSize: '0.82rem' }}>
                      {s.is_available ? `${s.capacity - s.booked_count} ${t('s5_slot_avail')}` : t('s5_slot_full')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary" disabled={!newSlot}>
                {t('save_changes')}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setReschedTarget(null)}>
                {t('close')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <ReviewModal
          booking={reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSubmit={async (rev) => {
            await submitReview({
              ...rev,
              customer_id: user.id,
              customer_name: profile?.full_name || user.email,
            });
            setNotice('Thank you! Your review has been published.');
            onReviewSubmitted?.();
          }}
        />
      )}
    </div>
  );
}
