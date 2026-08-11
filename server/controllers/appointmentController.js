const db = require('../config/database');

// Create New Appointment
async function createAppointment(req, res) {
  try {
    const { doctor_id, patient_id, slot_id, appointment_date, appointment_time, symptoms, consultation_fee = 100 } = req.body;

    if (!doctor_id || !patient_id || !appointment_date || !appointment_time) {
      return res.status(400).json({ success: false, message: 'Doctor ID, Patient ID, date, and time are required.' });
    }

    if (db.isFallback()) {
      const store = db.memoryStore;
      const newAptId = store.appointments.length + 1;

      // Update slot status if provided
      if (slot_id) {
        const slot = store.appointment_slots.find(s => s.id === parseInt(slot_id));
        if (slot) slot.status = 'booked';
      }

      const newApt = {
        id: newAptId,
        patient_id: parseInt(patient_id),
        doctor_id: parseInt(doctor_id),
        slot_id: slot_id ? parseInt(slot_id) : null,
        appointment_date,
        appointment_time,
        symptoms: symptoms || 'General Checkup',
        status: 'pending',
        consultation_fee: parseFloat(consultation_fee),
        notes: 'Appointment registered successfully.',
        created_at: new Date()
      };

      store.appointments.push(newApt);

      // Create notification
      const patientObj = store.patients.find(p => p.id === parseInt(patient_id));
      if (patientObj) {
        store.notifications.push({
          id: store.notifications.length + 1,
          user_id: patientObj.user_id,
          title: 'Booking Submitted',
          message: `Your appointment request for ${appointment_date} at ${appointment_time} is pending confirmation.`,
          type: 'info',
          is_read: false,
          created_at: new Date()
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully.',
        appointment: newApt
      });
    }

    // MySQL Insert
    const aptResult = await db.query(
      `INSERT INTO appointments (patient_id, doctor_id, slot_id, appointment_date, appointment_time, symptoms, status, consultation_fee)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [patient_id, doctor_id, slot_id || null, appointment_date, appointment_time, symptoms || 'General Checkup', consultation_fee]
    );

    if (slot_id) {
      await db.query('UPDATE appointment_slots SET status = "booked" WHERE id = ?', [slot_id]);
    }

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointmentId: aptResult.insertId
    });
  } catch (error) {
    console.error('createAppointment Error:', error);
    res.status(500).json({ success: false, message: 'Failed to create appointment booking.' });
  }
}

// Get Appointments List (Filtered by role or query)
async function getAppointments(req, res) {
  try {
    const { patient_id, doctor_id, status } = req.query;

    let appointments = await db.query('SELECT * FROM appointments');

    if (patient_id) {
      appointments = appointments.filter(a => a.patient_id === parseInt(patient_id));
    }

    if (doctor_id) {
      appointments = appointments.filter(a => a.doctor_id === parseInt(doctor_id));
    }

    if (status && status !== 'all') {
      appointments = appointments.filter(a => a.status === status);
    }

    res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    console.error('getAppointments Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch appointments list.' });
  }
}

// Update Appointment Status (Doctor / Patient / Admin action)
async function updateStatus(req, res) {
  try {
    const appointmentId = parseInt(req.params.id);
    const { status, notes } = req.body;

    if (!['pending', 'confirmed', 'completed', 'cancelled', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status.' });
    }

    if (db.isFallback()) {
      const apt = db.memoryStore.appointments.find(a => a.id === appointmentId);
      if (!apt) return res.status(404).json({ success: false, message: 'Appointment not found.' });

      apt.status = status;
      if (notes) apt.notes = notes;

      // Also update slot status back if cancelled/rejected
      if ((status === 'cancelled' || status === 'rejected') && apt.slot_id) {
        const slot = db.memoryStore.appointment_slots.find(s => s.id === apt.slot_id);
        if (slot) slot.status = 'available';
      }

      return res.json({ success: true, message: `Appointment status updated to ${status}.`, appointment: apt });
    }

    await db.query('UPDATE appointments SET status = ?, notes = COALESCE(?, notes) WHERE id = ?', [status, notes || null, appointmentId]);

    res.json({ success: true, message: `Appointment status updated to ${status}.` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update appointment status.' });
  }
}

// Reschedule Appointment
async function reschedule(req, res) {
  try {
    const appointmentId = parseInt(req.params.id);
    const { appointment_date, appointment_time } = req.body;

    if (!appointment_date || !appointment_time) {
      return res.status(400).json({ success: false, message: 'New date and time required for rescheduling.' });
    }

    if (db.isFallback()) {
      const apt = db.memoryStore.appointments.find(a => a.id === appointmentId);
      if (!apt) return res.status(404).json({ success: false, message: 'Appointment not found.' });

      apt.appointment_date = appointment_date;
      apt.appointment_time = appointment_time;
      apt.status = 'pending';

      return res.json({ success: true, message: 'Appointment rescheduled successfully.', appointment: apt });
    }

    await db.query(
      'UPDATE appointments SET appointment_date = ?, appointment_time = ?, status = "pending" WHERE id = ?',
      [appointment_date, appointment_time, appointmentId]
    );

    res.json({ success: true, message: 'Appointment rescheduled successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reschedule appointment.' });
  }
}

module.exports = {
  createAppointment,
  getAppointments,
  updateStatus,
  reschedule
};
