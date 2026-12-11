import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  DEFAULT_SERVICE_CENTRES,
  DEFAULT_SERVICES,
  DEFAULT_MECHANICS,
  DEFAULT_REVIEWS,
  TIME_SLOTS,
  REPAIR_STAGES,
} from './constants';

const DEMO_DB_KEY = 'carcare_demo_db_v1';

function createInitialDemoDb() {
  return {
    profiles: [
      {
        id: 'demo-cust-1',
        full_name: 'Aarav Sharma',
        email: 'customer@carcare.in',
        phone: '+91 98765 43210',
        address: '42, 12th Main, Indiranagar, Bengaluru',
        preferred_language: 'en',
        role: 'customer',
      },
      {
        id: 'demo-admin-1',
        full_name: 'CarCare Admin',
        email: 'admin@carcare.in',
        phone: '+91 80 4123 4500',
        address: 'CarCare HQ, Bengaluru',
        preferred_language: 'en',
        role: 'admin',
      },
    ],
    credentials: {
      'customer@carcare.in': 'customer123',
      'admin@carcare.in': 'admin123',
    },
    vehicles: [
      {
        id: 'veh-1',
        customer_id: 'demo-cust-1',
        manufacturer: 'Maruti Suzuki',
        model: 'Swift',
        year: 2021,
        fuel_type: 'Petrol',
        registration_number: 'KA-03-MJ-4512',
      },
    ],
    service_centres: DEFAULT_SERVICE_CENTRES,
    services: DEFAULT_SERVICES,
    mechanics: DEFAULT_MECHANICS,
    slot_overrides: [],
    bookings: [
      {
        id: 'demo-b-1001',
        booking_code: 'CC-2026-1001',
        customer_id: 'demo-cust-1',
        customer_name: 'Aarav Sharma',
        customer_phone: '+91 98765 43210',
        vehicle_id: 'veh-1',
        vehicle_snapshot: {
          manufacturer: 'Maruti Suzuki',
          model: 'Swift',
          year: 2021,
          fuel_type: 'Petrol',
          registration_number: 'KA-03-MJ-4512',
        },
        service_centre_id: DEFAULT_SERVICE_CENTRES[0].id,
        service_centre_name: DEFAULT_SERVICE_CENTRES[0].name,
        mechanic_id: DEFAULT_MECHANICS[0].id,
        mechanic_name: DEFAULT_MECHANICS[0].full_name,
        booking_date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        time_slot: '10:00 AM - 11:00 AM',
        status: 'Confirmed',
        repair_stage: 'Inspection in Progress',
        problem_symptoms: ['strange_noise'],
        problem_description: 'Mild rattling noise near front right wheel on speed breakers.',
        is_drivable: true,
        address: '42, 12th Main, Indiranagar, Bengaluru',
        pickup_requested: true,
        media_urls: [],
        services: [
          { service_id: DEFAULT_SERVICES[0].id, service_name: 'General Car Service', price_snapshot: 2499 },
          { service_id: DEFAULT_SERVICES[2].id, service_name: 'Brake Repair', price_snapshot: 1299 },
        ],
        service_charge: 2499,
        parts_estimate: 2150,
        labour_charge: 1648,
        tax_amount: 684,
        total_estimated_cost: 4482,
        extra_inspection_cost: 650,
        extra_inspection_note: 'Front brake pads are 85% worn and need replacement for safe stopping.',
        extra_cost_status: 'pending_approval',
        final_approved_cost: 4482,
        payment_status: 'unpaid',
        payment_method: 'Pay at Service Centre',
        additional_requests: 'Please call before doorstep pickup.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        logs: [
          {
            stage: 'Booking Confirmed',
            note: 'Booking received and assigned to CarCare Hub – Indiranagar.',
            created_at: new Date(Date.now() - 7200000).toISOString(),
          },
          {
            stage: 'Vehicle Received',
            note: 'Vehicle picked up from doorstep by driver.',
            created_at: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            stage: 'Inspection in Progress',
            note: 'Mechanic Rajesh Kumar is inspecting front brake assembly.',
            created_at: new Date(Date.now() - 1800000).toISOString(),
          },
        ],
      },
    ],
    emergency_requests: [],
    reviews: DEFAULT_REVIEWS,
    support_tickets: [],
  };
}

function loadDemoDb() {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const initial = createInitialDemoDb();
  saveDemoDb(initial);
  return initial;
}

function saveDemoDb(db) {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

export function generateBookingCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  return `CC-${year}-${num}`;
}

export function calculateTransparentPricing(selectedServices) {
  const serviceCharge = selectedServices.reduce((sum, s) => sum + Number(s.base_price || 0), 0);
  const partsEstimate = selectedServices.reduce(
    (sum, s) => sum + Number(s.estimated_parts_cost || 0),
    0
  );
  const labourCharge = selectedServices.reduce(
    (sum, s) => sum + Number(s.estimated_labour_cost ?? s.base_price ?? 0),
    0
  );
  const subtotal = serviceCharge > 0 ? serviceCharge : partsEstimate + labourCharge;
  const taxAmount = Math.round(subtotal * 0.18);
  const totalEstimatedCost = subtotal + taxAmount;
  const requiresInspection = selectedServices.some((s) => s.requires_inspection);

  return {
    serviceCharge: subtotal,
    partsEstimate,
    labourCharge,
    taxAmount,
    totalEstimatedCost,
    requiresInspection,
  };
}

// ============================================================================
// CATALOG: SERVICES, CENTRES, MECHANICS, REVIEWS
// ============================================================================

export async function fetchServices(includeInactive = false) {
  if (isSupabaseConfigured) {
    let q = supabase.from('services').select('*').order('name');
    if (!includeInactive) q = q.eq('is_active', true);
    const { data, error } = await q;
    if (error) throw error;
    return data || [];
  }
  const db = loadDemoDb();
  return includeInactive ? db.services : db.services.filter((s) => s.is_active);
}

export async function upsertService(service) {
  if (isSupabaseConfigured) {
    const payload = {
      ...service,
      base_price: Number(service.base_price),
      estimated_parts_cost: Number(service.estimated_parts_cost || 0),
      estimated_labour_cost: Number(service.estimated_labour_cost || 0),
    };
    const { data, error } = await supabase.from('services').upsert(payload).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDemoDb();
  const idx = db.services.findIndex((s) => s.id === service.id);
  if (idx >= 0) {
    db.services[idx] = { ...db.services[idx], ...service };
  } else {
    db.services.push({
      ...service,
      id: 'svc-' + Date.now(),
      slug: service.slug || service.name.toLowerCase().replace(/\s+/g, '-'),
      is_active: true,
    });
  }
  saveDemoDb(db);
  return service;
}

export async function fetchServiceCentres() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('service_centres').select('*').order('name');
    if (error) throw error;
    return data || [];
  }
  return loadDemoDb().service_centres;
}

export async function saveServiceCentre(centre) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('service_centres').upsert(centre).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDemoDb();
  const idx = db.service_centres.findIndex((c) => c.id === centre.id);
  if (idx >= 0) db.service_centres[idx] = { ...db.service_centres[idx], ...centre };
  else db.service_centres.push({ ...centre, id: 'ctr-' + Date.now(), is_active: true });
  saveDemoDb(db);
  return centre;
}

export async function fetchMechanics() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('mechanics').select('*').order('full_name');
    if (error) throw error;
    return data || [];
  }
  return loadDemoDb().mechanics;
}

export async function addMechanic(mechanic) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('mechanics').insert(mechanic).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDemoDb();
  const created = { ...mechanic, id: 'mech-' + Date.now(), is_available: true };
  db.mechanics.push(created);
  saveDemoDb(db);
  return created;
}

export async function deleteMechanic(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('mechanics').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadDemoDb();
  db.mechanics = db.mechanics.filter((m) => m.id !== id);
  saveDemoDb(db);
}

// ============================================================================
// SLOT AVAILABILITY & DOUBLE-BOOKING PREVENTION
// ============================================================================

export async function getSlotAvailability(serviceCentreId, date) {
  if (!serviceCentreId || !date) return [];
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('get_slot_availability', {
      p_service_centre_id: serviceCentreId,
      p_date: date,
    });
    if (error) throw error;
    return data || [];
  }

  const db = loadDemoDb();
  const centre = db.service_centres.find((c) => c.id === serviceCentreId);
  const baseCap = centre?.max_bookings_per_slot || 2;

  return TIME_SLOTS.map((slot) => {
    const override = db.slot_overrides.find(
      (o) => o.service_centre_id === serviceCentreId && o.slot_date === date && o.time_slot === slot
    );
    const bookedCount = db.bookings.filter(
      (b) =>
        b.service_centre_id === serviceCentreId &&
        b.booking_date === date &&
        b.time_slot === slot &&
        !['Cancelled', 'Rejected'].includes(b.status)
    ).length;
    const cap = override?.capacity_override ?? baseCap;
    const isBlocked = Boolean(override?.is_blocked);
    return {
      time_slot: slot,
      booked_count: bookedCount,
      capacity: cap,
      is_available: !isBlocked && bookedCount < cap,
    };
  });
}

export async function updateSlotOverride({ service_centre_id, slot_date, time_slot, is_blocked, capacity_override }) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('slot_overrides').upsert(
      {
        service_centre_id,
        slot_date,
        time_slot,
        is_blocked,
        capacity_override: capacity_override ? Number(capacity_override) : null,
      },
      { onConflict: 'service_centre_id,slot_date,time_slot' }
    );
    if (error) throw error;
    return;
  }
  const db = loadDemoDb();
  const idx = db.slot_overrides.findIndex(
    (o) => o.service_centre_id === service_centre_id && o.slot_date === slot_date && o.time_slot === time_slot
  );
  const entry = { service_centre_id, slot_date, time_slot, is_blocked, capacity_override };
  if (idx >= 0) db.slot_overrides[idx] = entry;
  else db.slot_overrides.push(entry);
  saveDemoDb(db);
}

// ============================================================================
// VEHICLES & MEDIA STORAGE
// ============================================================================

export async function fetchCustomerVehicles(customerId) {
  if (!customerId) return [];
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return loadDemoDb().vehicles.filter((v) => v.customer_id === customerId);
}

export async function addCustomerVehicle(vehicle) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('vehicles').insert(vehicle).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDemoDb();
  const created = { ...vehicle, id: 'veh-' + Date.now(), created_at: new Date().toISOString() };
  db.vehicles.unshift(created);
  saveDemoDb(db);
  return created;
}

export async function uploadVehicleMedia(files, customerId) {
  if (!files || files.length === 0) return [];
  const uploadedUrls = [];

  if (isSupabaseConfigured) {
    for (const file of files) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${customerId || 'guest'}/${Date.now()}_${safeName}`;
      const { error } = await supabase.storage.from('vehicle-media').upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from('vehicle-media').getPublicUrl(path);
      if (data?.publicUrl) uploadedUrls.push(data.publicUrl);
    }
    return uploadedUrls;
  }

  // Demo mode: convert small images to previewable data URLs or file labels
  for (const file of files) {
    if (file.type.startsWith('image/') && file.size < 800000) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(`demo://uploaded/${file.name}`);
        reader.readAsDataURL(file);
      });
      uploadedUrls.push(dataUrl);
    } else {
      uploadedUrls.push(`demo://uploaded/${file.name}`);
    }
  }
  return uploadedUrls;
}

// ============================================================================
// BOOKINGS, TRACKING & EXTRA COST APPROVAL
// ============================================================================

export async function createBooking(payload) {
  const {
    customer_id,
    customer_name,
    customer_phone,
    vehicle,
    selectedServices,
    problem_symptoms,
    problem_description,
    is_drivable,
    address,
    customer_lat,
    customer_lng,
    service_centre_id,
    pickup_requested,
    booking_date,
    time_slot,
    additional_requests,
    media_urls,
  } = payload;

  const pricing = calculateTransparentPricing(selectedServices);
  const booking_code = generateBookingCode();

  if (isSupabaseConfigured) {
    // 1. Check slot availability first
    const slots = await getSlotAvailability(service_centre_id, booking_date);
    const chosen = slots.find((s) => s.time_slot === time_slot);
    if (!chosen || !chosen.is_available) {
      throw new Error('Selected time slot is no longer available. Please pick another slot.');
    }

    // 2. Save vehicle if not already saved
    let vehicleId = vehicle.id || null;
    if (!vehicleId && customer_id) {
      const { data: vehData } = await supabase
        .from('vehicles')
        .insert({
          customer_id,
          manufacturer: vehicle.manufacturer,
          model: vehicle.model,
          year: Number(vehicle.year),
          fuel_type: vehicle.fuel_type,
          registration_number: vehicle.registration_number || '',
        })
        .select()
        .single();
      vehicleId = vehData?.id || null;
    }

    // 3. Insert booking (PostgreSQL trigger also enforces double-booking protection)
    const { data: bookingRow, error: bookingErr } = await supabase
      .from('bookings')
      .insert({
        booking_code,
        customer_id,
        vehicle_id: vehicleId,
        vehicle_snapshot: vehicle,
        service_centre_id,
        booking_date,
        time_slot,
        status: 'Pending',
        repair_stage: 'Booking Confirmed',
        problem_symptoms: problem_symptoms || [],
        problem_description: problem_description || '',
        is_drivable: Boolean(is_drivable),
        address,
        customer_lat: customer_lat || null,
        customer_lng: customer_lng || null,
        pickup_requested: Boolean(pickup_requested),
        media_urls: media_urls || [],
        service_charge: pricing.serviceCharge,
        parts_estimate: pricing.partsEstimate,
        labour_charge: pricing.labourCharge,
        tax_amount: pricing.taxAmount,
        total_estimated_cost: pricing.totalEstimatedCost,
        final_approved_cost: pricing.totalEstimatedCost,
        additional_requests: additional_requests || '',
      })
      .select()
      .single();

    if (bookingErr) throw bookingErr;

    // 4. Insert booking_services
    const svcRows = selectedServices.map((s) => ({
      booking_id: bookingRow.id,
      service_id: s.id,
      service_name: s.name,
      price_snapshot: Number(s.base_price),
    }));
    await supabase.from('booking_services').insert(svcRows);

    // 5. Insert initial repair log
    await supabase.from('repair_status_logs').insert({
      booking_id: bookingRow.id,
      stage: 'Booking Confirmed',
      note: 'Booking created and queued for service centre confirmation.',
      updated_by: customer_id,
    });

    return { ...bookingRow, services: svcRows };
  }

  // Demo mode
  const db = loadDemoDb();
  const slots = await getSlotAvailability(service_centre_id, booking_date);
  const chosen = slots.find((s) => s.time_slot === time_slot);
  if (!chosen || !chosen.is_available) {
    throw new Error('Selected time slot is no longer available. Please pick another slot.');
  }

  const centre = db.service_centres.find((c) => c.id === service_centre_id);
  const mechanic = db.mechanics.find((m) => m.service_centre_id === service_centre_id) || db.mechanics[0];

  if (!vehicle.id && customer_id) {
    const exists = db.vehicles.some(
      (v) =>
        v.customer_id === customer_id &&
        v.manufacturer === vehicle.manufacturer &&
        v.model === vehicle.model &&
        String(v.registration_number) === String(vehicle.registration_number || '')
    );
    if (!exists) {
      db.vehicles.unshift({
        id: 'veh-' + Date.now(),
        customer_id,
        manufacturer: vehicle.manufacturer,
        model: vehicle.model,
        year: Number(vehicle.year),
        fuel_type: vehicle.fuel_type,
        registration_number: vehicle.registration_number || '',
      });
    }
  }

  const created = {
    id: 'bk-' + Date.now(),
    booking_code,
    customer_id,
    customer_name: customer_name || 'Customer',
    customer_phone: customer_phone || '',
    vehicle_snapshot: vehicle,
    service_centre_id,
    service_centre_name: centre?.name || 'CarCare Service Centre',
    mechanic_id: mechanic?.id || null,
    mechanic_name: mechanic?.full_name || 'Assigned on Arrival',
    booking_date,
    time_slot,
    status: 'Pending',
    repair_stage: 'Booking Confirmed',
    problem_symptoms: problem_symptoms || [],
    problem_description: problem_description || '',
    is_drivable: Boolean(is_drivable),
    address,
    pickup_requested: Boolean(pickup_requested),
    media_urls: media_urls || [],
    services: selectedServices.map((s) => ({
      service_id: s.id,
      service_name: s.name,
      price_snapshot: Number(s.base_price),
    })),
    service_charge: pricing.serviceCharge,
    parts_estimate: pricing.partsEstimate,
    labour_charge: pricing.labourCharge,
    tax_amount: pricing.taxAmount,
    total_estimated_cost: pricing.totalEstimatedCost,
    extra_inspection_cost: 0,
    extra_inspection_note: '',
    extra_cost_status: 'none',
    final_approved_cost: pricing.totalEstimatedCost,
    payment_status: 'unpaid',
    payment_method: 'Pay at Service Centre',
    additional_requests: additional_requests || '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    logs: [
      {
        stage: 'Booking Confirmed',
        note: `Booking confirmed for ${centre?.name || 'service centre'}.`,
        created_at: new Date().toISOString(),
      },
    ],
  };

  db.bookings.unshift(created);
  saveDemoDb(db);
  return created;
}

export async function fetchCustomerBookings(customerId) {
  if (!customerId) return [];
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .select(
        `*,
        service_centres(name, address, phone),
        mechanics(full_name),
        booking_services(service_id, service_name, price_snapshot),
        repair_status_logs(stage, note, created_at)`
      )
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map((b) => ({
      ...b,
      service_centre_name: b.service_centres?.name || '',
      mechanic_name: b.mechanics?.full_name || 'Assigned soon',
      services: b.booking_services || [],
      logs: b.repair_status_logs || [],
    }));
  }
  return loadDemoDb().bookings.filter((b) => b.customer_id === customerId);
}

export async function fetchAllBookingsAdmin() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bookings')
      .select(
        `*,
        profiles!bookings_customer_id_fkey(full_name, phone, email),
        service_centres(name),
        mechanics(full_name),
        booking_services(service_id, service_name, price_snapshot),
        repair_status_logs(stage, note, created_at)`
      )
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map((b) => ({
      ...b,
      customer_name: b.profiles?.full_name || b.profiles?.email || 'Customer',
      customer_phone: b.profiles?.phone || '',
      service_centre_name: b.service_centres?.name || '',
      mechanic_name: b.mechanics?.full_name || 'Unassigned',
      services: b.booking_services || [],
      logs: b.repair_status_logs || [],
    }));
  }
  return loadDemoDb().bookings;
}

export async function trackBookingByCode(bookingCode) {
  if (!bookingCode) return null;
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.rpc('track_booking_by_code', {
      p_booking_code: bookingCode,
    });
    if (error) throw error;
    return data;
  }
  const clean = bookingCode.trim().toUpperCase();
  const db = loadDemoDb();
  return db.bookings.find((b) => b.booking_code.toUpperCase() === clean) || null;
}

export async function rescheduleBooking(bookingId, newDate, newSlot, serviceCentreId) {
  const slots = await getSlotAvailability(serviceCentreId, newDate);
  const chosen = slots.find((s) => s.time_slot === newSlot);
  if (!chosen || !chosen.is_available) {
    throw new Error('That slot is already full. Please choose another time.');
  }

  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('bookings')
      .update({ booking_date: newDate, time_slot: newSlot, updated_at: new Date().toISOString() })
      .eq('id', bookingId);
    if (error) throw error;
    return;
  }

  const db = loadDemoDb();
  const idx = db.bookings.findIndex((b) => b.id === bookingId);
  if (idx >= 0) {
    db.bookings[idx].booking_date = newDate;
    db.bookings[idx].time_slot = newSlot;
    db.bookings[idx].updated_at = new Date().toISOString();
    db.bookings[idx].logs.push({
      stage: db.bookings[idx].repair_stage,
      note: `Rescheduled to ${newDate} (${newSlot}).`,
      created_at: new Date().toISOString(),
    });
    saveDemoDb(db);
  }
}

export async function cancelBooking(bookingId) {
  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'Cancelled', updated_at: new Date().toISOString() })
      .eq('id', bookingId);
    if (error) throw error;
    return;
  }
  const db = loadDemoDb();
  const idx = db.bookings.findIndex((b) => b.id === bookingId);
  if (idx >= 0) {
    db.bookings[idx].status = 'Cancelled';
    db.bookings[idx].updated_at = new Date().toISOString();
    saveDemoDb(db);
  }
}

export async function respondToExtraCost(bookingId, decision) {
  // decision: 'approved' | 'declined'
  if (isSupabaseConfigured) {
    const { data: cur } = await supabase.from('bookings').select('*').eq('id', bookingId).single();
    const newFinal =
      decision === 'approved'
        ? Number(cur.total_estimated_cost) + Number(cur.extra_inspection_cost || 0)
        : Number(cur.total_estimated_cost);
    const { error } = await supabase
      .from('bookings')
      .update({
        extra_cost_status: decision,
        final_approved_cost: newFinal,
        updated_at: new Date().toISOString(),
      })
      .eq('id', bookingId);
    if (error) throw error;
    return;
  }
  const db = loadDemoDb();
  const b = db.bookings.find((x) => x.id === bookingId);
  if (b) {
    b.extra_cost_status = decision;
    b.final_approved_cost =
      decision === 'approved'
        ? Number(b.total_estimated_cost) + Number(b.extra_inspection_cost || 0)
        : Number(b.total_estimated_cost);
    b.logs.push({
      stage: b.repair_stage,
      note:
        decision === 'approved'
          ? `Customer approved additional inspection cost of ₹${b.extra_inspection_cost}.`
          : 'Customer declined additional inspection work.',
      created_at: new Date().toISOString(),
    });
    saveDemoDb(db);
  }
}

export async function markBookingPaid(bookingId, method = 'UPI / Online') {
  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('bookings')
      .update({ payment_status: 'paid', payment_method: method })
      .eq('id', bookingId);
    if (error) throw error;
    return;
  }
  const db = loadDemoDb();
  const b = db.bookings.find((x) => x.id === bookingId);
  if (b) {
    b.payment_status = 'paid';
    b.payment_method = method;
    saveDemoDb(db);
  }
}

export async function adminUpdateBooking(bookingId, updates, adminUserId) {
  if (isSupabaseConfigured) {
    const payload = { ...updates, updated_at: new Date().toISOString() };
    if (updates.repair_stage === 'Completed') {
      payload.status = 'Completed';
    }
    const { error } = await supabase.from('bookings').update(payload).eq('id', bookingId);
    if (error) throw error;

    if (updates.repair_stage) {
      await supabase.from('repair_status_logs').insert({
        booking_id: bookingId,
        stage: updates.repair_stage,
        note: updates.status_note || `Status updated to ${updates.repair_stage}.`,
        updated_by: adminUserId || null,
      });
    }
    return;
  }

  const db = loadDemoDb();
  const b = db.bookings.find((x) => x.id === bookingId);
  if (b) {
    if (updates.status) b.status = updates.status;
    if (updates.mechanic_id) {
      b.mechanic_id = updates.mechanic_id;
      const mech = db.mechanics.find((m) => m.id === updates.mechanic_id);
      b.mechanic_name = mech?.full_name || b.mechanic_name;
    }
    if (updates.repair_stage && updates.repair_stage !== b.repair_stage) {
      b.repair_stage = updates.repair_stage;
      if (updates.repair_stage === 'Completed') b.status = 'Completed';
      b.logs.push({
        stage: updates.repair_stage,
        note: updates.status_note || `Stage updated to ${updates.repair_stage}.`,
        created_at: new Date().toISOString(),
      });
    }
    if (updates.extra_inspection_cost !== undefined) {
      b.extra_inspection_cost = Number(updates.extra_inspection_cost);
      b.extra_inspection_note = updates.extra_inspection_note || '';
      b.extra_cost_status = Number(updates.extra_inspection_cost) > 0 ? 'pending_approval' : 'none';
    }
    b.updated_at = new Date().toISOString();
    saveDemoDb(db);
  }
}

// ============================================================================
// EMERGENCY, REVIEWS, SUPPORT, STATS
// ============================================================================

export async function submitEmergencyRequest(req) {
  const request_code = `EMG-${Math.floor(1000 + Math.random() * 9000)}`;
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('emergency_requests')
      .insert({ ...req, request_code })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const db = loadDemoDb();
  const created = {
    ...req,
    id: 'emg-' + Date.now(),
    request_code,
    status: 'Pending',
    created_at: new Date().toISOString(),
  };
  db.emergency_requests.unshift(created);
  saveDemoDb(db);
  return created;
}

export async function fetchEmergencyRequests() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('emergency_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return loadDemoDb().emergency_requests;
}

export async function updateEmergencyStatus(id, status) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('emergency_requests').update({ status }).eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadDemoDb();
  const item = db.emergency_requests.find((e) => e.id === id);
  if (item) {
    item.status = status;
    saveDemoDb(db);
  }
}

export async function fetchPublishedReviews() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data && data.length > 0 ? data : DEFAULT_REVIEWS;
  }
  return loadDemoDb().reviews.filter((r) => r.is_published);
}

export async function fetchAllReviewsAdmin() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return loadDemoDb().reviews;
}

export async function submitReview(review) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('reviews').insert(review).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDemoDb();
  const created = {
    ...review,
    id: 'rev-' + Date.now(),
    is_published: true,
    created_at: new Date().toISOString(),
  };
  db.reviews.unshift(created);
  saveDemoDb(db);
  return created;
}

export async function submitSupportTicket(ticket) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('support_tickets').insert(ticket).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDemoDb();
  const created = { ...ticket, id: 'sup-' + Date.now(), status: 'Open', created_at: new Date().toISOString() };
  db.support_tickets.unshift(created);
  saveDemoDb(db);
  return created;
}

export async function fetchAdminStats() {
  if (isSupabaseConfigured) {
    const [{ data: bookings }, { count: customersCount }] = await Promise.all([
      supabase.from('bookings').select('status, final_approved_cost, total_estimated_cost'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
    ]);
    const list = bookings || [];
    return {
      totalBookings: list.length,
      pendingBookings: list.filter((b) => b.status === 'Pending').length,
      completedServices: list.filter((b) => b.status === 'Completed').length,
      cancelledBookings: list.filter((b) => b.status === 'Cancelled').length,
      totalCustomers: customersCount || 0,
      revenue: list
        .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
        .reduce((sum, b) => sum + Number(b.final_approved_cost || b.total_estimated_cost || 0), 0),
    };
  }
  const db = loadDemoDb();
  const list = db.bookings;
  return {
    totalBookings: list.length,
    pendingBookings: list.filter((b) => b.status === 'Pending').length,
    completedServices: list.filter((b) => b.status === 'Completed').length,
    cancelledBookings: list.filter((b) => b.status === 'Cancelled').length,
    totalCustomers: db.profiles.filter((p) => p.role === 'customer').length,
    revenue: list
      .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
      .reduce((sum, b) => sum + Number(b.final_approved_cost || b.total_estimated_cost || 0), 0),
  };
}

// ============================================================================
// DEMO AUTH HELPERS (Only used when .env is not configured)
// ============================================================================

export function demoSignIn(email, password) {
  const db = loadDemoDb();
  const cleanEmail = email.trim().toLowerCase();
  if (db.credentials[cleanEmail] && db.credentials[cleanEmail] === password) {
    const profile = db.profiles.find((p) => p.email.toLowerCase() === cleanEmail);
    return profile;
  }
  throw new Error('Invalid email or password.');
}

export function demoSignUp({ email, password, full_name, phone, role = 'customer' }) {
  const db = loadDemoDb();
  const cleanEmail = email.trim().toLowerCase();
  if (db.credentials[cleanEmail]) {
    throw new Error('An account with this email already exists.');
  }
  const profile = {
    id: 'demo-user-' + Date.now(),
    full_name,
    email: cleanEmail,
    phone,
    address: '',
    preferred_language: 'en',
    role: role === 'admin' ? 'admin' : 'customer',
  };
  db.credentials[cleanEmail] = password;
  db.profiles.push(profile);
  saveDemoDb(db);
  return profile;
}

export function demoUpdateProfile(profileId, updates) {
  const db = loadDemoDb();
  const idx = db.profiles.findIndex((p) => p.id === profileId);
  if (idx >= 0) {
    db.profiles[idx] = { ...db.profiles[idx], ...updates };
    saveDemoDb(db);
    return db.profiles[idx];
  }
  return null;
}

export { REPAIR_STAGES };
