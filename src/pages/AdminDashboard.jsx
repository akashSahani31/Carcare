import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  Wrench,
  Building2,
  CalendarClock,
  AlertTriangle,
  Star,
  CheckCircle2,
  Trash2,
  Plus,
} from 'lucide-react';
import { REPAIR_STAGES, TIME_SLOTS } from '../lib/constants';
import {
  fetchAdminStats,
  fetchAllBookingsAdmin,
  fetchServices,
  upsertService,
  fetchMechanics,
  addMechanic,
  deleteMechanic,
  fetchServiceCentres,
  saveServiceCentre,
  updateSlotOverride,
  fetchEmergencyRequests,
  updateEmergencyStatus,
  fetchAllReviewsAdmin,
  adminUpdateBooking,
} from '../lib/dataService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AdminDashboard({ onCatalogChanged }) {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [tab, setTab] = useState('bookings');
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedServices: 0,
    cancelledBookings: 0,
    totalCustomers: 0,
    revenue: 0,
  });
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [centres, setCentres] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notice, setNotice] = useState('');

  // Forms
  const [newMech, setNewMech] = useState({
    full_name: '',
    specialization: '',
    phone: '',
    experience_years: 4,
    service_centre_id: '',
  });
  const [newCentre, setNewCentre] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    max_bookings_per_slot: 2,
  });
  const [slotForm, setSlotForm] = useState({
    service_centre_id: '',
    slot_date: new Date().toISOString().slice(0, 10),
    time_slot: TIME_SLOTS[0],
    is_blocked: true,
    capacity_override: 2,
  });
  const [extraModal, setExtraModal] = useState(null);
  const [extraCost, setExtraCost] = useState('');
  const [extraNote, setExtraNote] = useState('');

  const loadAll = async () => {
    const [st, bks, svcs, mechs, ctrs, emgs, revs] = await Promise.all([
      fetchAdminStats(),
      fetchAllBookingsAdmin(),
      fetchServices(true),
      fetchMechanics(),
      fetchServiceCentres(),
      fetchEmergencyRequests(),
      fetchAllReviewsAdmin(),
    ]);
    setStats(st);
    setBookings(bks);
    setServices(svcs);
    setMechanics(mechs);
    setCentres(ctrs);
    setEmergencies(emgs);
    setReviews(revs);
    if (ctrs[0]?.id) {
      setNewMech((m) => ({ ...m, service_centre_id: m.service_centre_id || ctrs[0].id }));
      setSlotForm((s) => ({ ...s, service_centre_id: s.service_centre_id || ctrs[0].id }));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBookingUpdate = async (bookingId, updates) => {
    await adminUpdateBooking(bookingId, updates, user?.id);
    setNotice('Booking updated successfully.');
    await loadAll();
  };

  const handlePriceEdit = async (svc, nextPrice) => {
    await upsertService({ ...svc, base_price: Number(nextPrice) });
    setNotice(`Updated price for ${svc.name}.`);
    await loadAll();
    onCatalogChanged?.();
  };

  return (
    <div className="container section">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
        <ShieldCheck size={30} color="#F97316" />
        <h1 style={{ margin: 0 }}>{t('admin_title')}</h1>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t('admin_stat_total')}</div>
            <div className="stat-value">{stats.totalBookings}</div>
          </div>
          <CalendarClock size={30} color="#0F1E36" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t('admin_stat_pending')}</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.pendingBookings}</div>
          </div>
          <AlertTriangle size={30} color="#B45309" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t('admin_stat_completed')}</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.completedServices}</div>
          </div>
          <CheckCircle2 size={30} color="#15803D" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t('admin_stat_cancelled')}</div>
            <div className="stat-value" style={{ color: 'var(--danger)' }}>{stats.cancelledBookings}</div>
          </div>
          <AlertTriangle size={30} color="#B91C1C" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t('admin_stat_customers')}</div>
            <div className="stat-value">{stats.totalCustomers}</div>
          </div>
          <Users size={30} color="#0F1E36" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t('admin_stat_revenue')}</div>
            <div className="stat-value" style={{ color: '#EA580C' }}>
              ₹{Number(stats.revenue).toLocaleString('en-IN')}
            </div>
          </div>
          <Wrench size={30} color="#F97316" />
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="tab-bar">
        <button type="button" className={`tab-btn ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
          {t('admin_tab_bookings')}
        </button>
        <button type="button" className={`tab-btn ${tab === 'services' ? 'active' : ''}`} onClick={() => setTab('services')}>
          {t('admin_tab_services')}
        </button>
        <button type="button" className={`tab-btn ${tab === 'mechanics' ? 'active' : ''}`} onClick={() => setTab('mechanics')}>
          {t('admin_tab_mechanics')}
        </button>
        <button type="button" className={`tab-btn ${tab === 'centres' ? 'active' : ''}`} onClick={() => setTab('centres')}>
          {t('admin_tab_centres')}
        </button>
        <button type="button" className={`tab-btn ${tab === 'slots' ? 'active' : ''}`} onClick={() => setTab('slots')}>
          {t('admin_tab_slots')}
        </button>
        <button type="button" className={`tab-btn ${tab === 'emergency' ? 'active' : ''}`} onClick={() => setTab('emergency')}>
          {t('admin_tab_emergency')} ({emergencies.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'reviews' ? 'active' : ''}`} onClick={() => setTab('reviews')}>
          {t('admin_tab_reviews')} ({reviews.length})
        </button>
      </div>

      {/* BOOKINGS MANAGEMENT */}
      {tab === 'bookings' && (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer &amp; Car</th>
                <th>Schedule &amp; Centre</th>
                <th>Status</th>
                <th>Repair Stage (Live Tracker)</th>
                <th>Mechanic</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>
                    <strong>{b.booking_code}</strong>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      ₹{Number(b.final_approved_cost || b.total_estimated_cost).toLocaleString('en-IN')}
                    </div>
                  </td>
                  <td>
                    <strong>{b.customer_name}</strong>
                    <div style={{ fontSize: '0.86rem' }}>
                      {b.vehicle_snapshot?.manufacturer} {b.vehicle_snapshot?.model}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {b.customer_phone}
                    </div>
                  </td>
                  <td>
                    {b.booking_date}
                    <div style={{ fontSize: '0.84rem' }}>{b.time_slot}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {b.service_centre_name}
                    </div>
                  </td>
                  <td>
                    <select
                      className="form-select"
                      style={{ minWidth: 130 }}
                      value={b.status}
                      onChange={(e) => handleBookingUpdate(b.id, { status: e.target.value })}
                    >
                      {['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="form-select"
                      style={{ minWidth: 175 }}
                      value={b.repair_stage}
                      onChange={(e) =>
                        handleBookingUpdate(b.id, {
                          repair_stage: e.target.value,
                          status_note: `Updated to ${e.target.value} by Admin.`,
                        })
                      }
                    >
                      {REPAIR_STAGES.map((stg) => (
                        <option key={stg} value={stg}>
                          {stg}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="form-select"
                      style={{ minWidth: 150 }}
                      value={b.mechanic_id || ''}
                      onChange={(e) => handleBookingUpdate(b.id, { mechanic_id: e.target.value })}
                    >
                      <option value="">Assign...</option>
                      {mechanics.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.full_name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setExtraModal(b);
                        setExtraCost(b.extra_inspection_cost || '');
                        setExtraNote(b.extra_inspection_note || '');
                      }}
                    >
                      + Extra Cost
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SERVICES & PRICING */}
      {tab === 'services' && (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Duration</th>
                <th>Starting Price (₹)</th>
                <th>Update Price</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.name}</strong>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{s.description}</div>
                  </td>
                  <td>{s.duration_text}</td>
                  <td>₹{Number(s.base_price).toLocaleString('en-IN')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="number"
                        defaultValue={s.base_price}
                        id={`price-${s.id}`}
                        className="form-input"
                        style={{ width: 120 }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          const val = document.getElementById(`price-${s.id}`).value;
                          handlePriceEdit(s, val);
                        }}
                      >
                        Save
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MECHANICS */}
      {tab === 'mechanics' && (
        <div className="grid-2">
          <div className="card">
            <h3>Active Mechanics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {mechanics.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.8rem',
                    background: '#f8fafc',
                    borderRadius: 8,
                  }}
                >
                  <div>
                    <strong>{m.full_name}</strong> ({m.experience_years} yrs)
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                      {m.specialization} • {m.phone}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={async () => {
                      await deleteMechanic(m.id);
                      await loadAll();
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            className="card"
            onSubmit={async (e) => {
              e.preventDefault();
              await addMechanic({ ...newMech, experience_years: Number(newMech.experience_years) });
              setNewMech({ ...newMech, full_name: '', specialization: '', phone: '' });
              setNotice('Mechanic added.');
              await loadAll();
            }}
          >
            <h3>Add Mechanic</h3>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                required
                className="form-input"
                value={newMech.full_name}
                onChange={(e) => setNewMech({ ...newMech, full_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Specialization *</label>
              <input
                required
                className="form-input"
                value={newMech.specialization}
                onChange={(e) => setNewMech({ ...newMech, specialization: e.target.value })}
              />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input
                  required
                  className="form-input"
                  value={newMech.phone}
                  onChange={(e) => setNewMech({ ...newMech, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Experience (Yrs)</label>
                <input
                  type="number"
                  className="form-input"
                  value={newMech.experience_years}
                  onChange={(e) => setNewMech({ ...newMech, experience_years: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Service Centre</label>
              <select
                className="form-select"
                value={newMech.service_centre_id}
                onChange={(e) => setNewMech({ ...newMech, service_centre_id: e.target.value })}
              >
                {centres.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={17} /> Add Mechanic
            </button>
          </form>
        </div>
      )}

      {/* SERVICE CENTRES */}
      {tab === 'centres' && (
        <div className="grid-2">
          <div className="card">
            <h3>Service Centres</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {centres.map((c) => (
                <div key={c.id} style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: 8 }}>
                  <strong>{c.name}</strong> ({c.city})
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    {c.address} • {c.phone} • Capacity/Slot: {c.max_bookings_per_slot}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            className="card"
            onSubmit={async (e) => {
              e.preventDefault();
              await saveServiceCentre({
                ...newCentre,
                max_bookings_per_slot: Number(newCentre.max_bookings_per_slot),
              });
              setNewCentre({ name: '', city: '', address: '', phone: '', max_bookings_per_slot: 2 });
              setNotice('Service centre saved.');
              await loadAll();
              onCatalogChanged?.();
            }}
          >
            <h3>Add Service Centre</h3>
            <div className="form-group">
              <label className="form-label">Centre Name *</label>
              <input
                required
                className="form-input"
                value={newCentre.name}
                onChange={(e) => setNewCentre({ ...newCentre, name: e.target.value })}
              />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">City *</label>
                <input
                  required
                  className="form-input"
                  value={newCentre.city}
                  onChange={(e) => setNewCentre({ ...newCentre, city: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input
                  required
                  className="form-input"
                  value={newCentre.phone}
                  onChange={(e) => setNewCentre({ ...newCentre, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address *</label>
              <input
                required
                className="form-input"
                value={newCentre.address}
                onChange={(e) => setNewCentre({ ...newCentre, address: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Max Bookings Per Slot</label>
              <input
                type="number"
                min={1}
                className="form-input"
                value={newCentre.max_bookings_per_slot}
                onChange={(e) => setNewCentre({ ...newCentre, max_bookings_per_slot: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Building2 size={17} /> Add Service Centre
            </button>
          </form>
        </div>
      )}

      {/* SLOT AVAILABILITY */}
      {tab === 'slots' && (
        <form
          className="card"
          style={{ maxWidth: 580 }}
          onSubmit={async (e) => {
            e.preventDefault();
            await updateSlotOverride(slotForm);
            setNotice('Slot availability updated.');
          }}
        >
          <h3>Update Appointment Slot Availability</h3>
          <div className="form-group">
            <label className="form-label">Service Centre</label>
            <select
              className="form-select"
              value={slotForm.service_centre_id}
              onChange={(e) => setSlotForm({ ...slotForm, service_centre_id: e.target.value })}
            >
              {centres.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-input"
                value={slotForm.slot_date}
                onChange={(e) => setSlotForm({ ...slotForm, slot_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Time Slot</label>
              <select
                className="form-select"
                value={slotForm.time_slot}
                onChange={(e) => setSlotForm({ ...slotForm, time_slot: e.target.value })}
              >
                {TIME_SLOTS.map((ts) => (
                  <option key={ts} value={ts}>
                    {ts}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Block Slot?</label>
              <select
                className="form-select"
                value={String(slotForm.is_blocked)}
                onChange={(e) => setSlotForm({ ...slotForm, is_blocked: e.target.value === 'true' })}
              >
                <option value="true">Blocked (Unavailable)</option>
                <option value="false">Open (Available)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Capacity Override</label>
              <input
                type="number"
                min={1}
                className="form-input"
                value={slotForm.capacity_override}
                onChange={(e) => setSlotForm({ ...slotForm, capacity_override: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            {t('save_changes')}
          </button>
        </form>
      )}

      {/* EMERGENCY REQUESTS */}
      {tab === 'emergency' && (
        <div className="card table-wrap">
          {emergencies.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No emergency requests at the moment.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer &amp; Phone</th>
                  <th>Issue &amp; Vehicle</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {emergencies.map((emg) => (
                  <tr key={emg.id}>
                    <td><strong>{emg.request_code}</strong></td>
                    <td>
                      {emg.customer_name}
                      <div>{emg.phone}</div>
                    </td>
                    <td>
                      <strong>{emg.issue_type}</strong>
                      <div>{emg.vehicle_info}</div>
                    </td>
                    <td>{emg.address}</td>
                    <td>
                      <select
                        className="form-select"
                        value={emg.status}
                        onChange={async (e) => {
                          await updateEmergencyStatus(emg.id, e.target.value);
                          await loadAll();
                        }}
                      >
                        {['Pending', 'Dispatched', 'Resolved'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* REVIEWS & FEEDBACK */}
      {tab === 'reviews' && (
        <div className="grid-2">
          {reviews.map((r) => (
            <div key={r.id} className="card">
              <div style={{ display: 'flex', gap: '0.2rem', marginBottom: '0.4rem' }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={17}
                    fill={i < r.rating ? '#F97316' : 'none'}
                    color={i < r.rating ? '#F97316' : '#CBD5E1'}
                  />
                ))}
              </div>
              <p>"{r.comment}"</p>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <strong>{r.customer_name}</strong> • Mechanic: {r.mechanic_name || 'N/A'}
              </div>
              {r.reported_issue && (
                <div className="alert alert-warning" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
                  Reported problem: {r.reported_issue}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* EXTRA INSPECTION COST APPROVAL MODAL */}
      {extraModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form
            className="modal-card"
            onSubmit={async (e) => {
              e.preventDefault();
              await handleBookingUpdate(extraModal.id, {
                extra_inspection_cost: Number(extraCost),
                extra_inspection_note: extraNote,
              });
              setExtraModal(null);
            }}
          >
            <h2>Request Customer Approval ({extraModal.booking_code})</h2>
            <p style={{ color: 'var(--text-muted)' }}>
              Enter additional repair findings discovered during physical inspection. Customer approval is required before adding this charge.
            </p>
            <div className="form-group">
              <label className="form-label">Additional Cost (₹) *</label>
              <input
                type="number"
                required
                min={0}
                className="form-input"
                value={extraCost}
                onChange={(e) => setExtraCost(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Inspection Finding Explanation *</label>
              <textarea
                required
                className="form-textarea"
                value={extraNote}
                onChange={(e) => setExtraNote(e.target.value)}
                placeholder="e.g., Front brake pads are worn out and need replacement."
              />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary">
                Send Approval Request
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setExtraModal(null)}>
                {t('close')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
