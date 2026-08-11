const db = require('../config/database');

// Get All Doctors with Search & Sidebar Filtering
async function getDoctors(req, res) {
  try {
    const { search, specialization, gender, minRating, maxFee, minExperience, location } = req.query;

    let doctors = await db.query('SELECT * FROM doctors');

    // Filter in JS logic for maximum flexibility across MySQL & Fallback
    let result = doctors;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(d =>
        (d.name && d.name.toLowerCase().includes(q)) ||
        (d.hospital && d.hospital.toLowerCase().includes(q)) ||
        (d.specialization_name && d.specialization_name.toLowerCase().includes(q)) ||
        (d.address && d.address.toLowerCase().includes(q))
      );
    }

    if (specialization && specialization !== 'all') {
      result = result.filter(d =>
        d.specialization_id === parseInt(specialization) ||
        (d.specialization_name && d.specialization_name.toLowerCase() === specialization.toLowerCase())
      );
    }

    if (minRating) {
      result = result.filter(d => parseFloat(d.rating) >= parseFloat(minRating));
    }

    if (maxFee) {
      result = result.filter(d => parseFloat(d.consultation_fee) <= parseFloat(maxFee));
    }

    if (minExperience) {
      result = result.filter(d => parseInt(d.experience) >= parseInt(minExperience));
    }

    if (location) {
      const loc = location.toLowerCase();
      result = result.filter(d => d.address && d.address.toLowerCase().includes(loc));
    }

    res.json({ success: true, count: result.length, doctors: result });
  } catch (error) {
    console.error('getDoctors Error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve doctors.' });
  }
}

// Get Single Doctor Detail by ID
async function getDoctorById(req, res) {
  try {
    const doctorId = parseInt(req.params.id);
    const docs = await db.query('SELECT * FROM doctors WHERE id = ?', [doctorId]);

    if (!docs || docs.length === 0) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    const doctor = docs[0];

    // Fetch availability schedule & slots
    const availability = await db.query('SELECT * FROM doctor_availability WHERE doctor_id = ?', [doctorId]);
    const slots = await db.query('SELECT * FROM appointment_slots WHERE doctor_id = ?', [doctorId]);
    const reviews = await db.query('SELECT * FROM reviews WHERE doctor_id = ?', [doctorId]);

    res.json({
      success: true,
      doctor: {
        ...doctor,
        languages: ['English', 'Spanish', 'French'],
        education: [
          `Doctor of Medicine (MD) - ${doctor.qualification || 'Harvard'}`,
          'Residency in Internal Medicine & Specialist Fellowship',
          'Board Certified Medical Specialist'
        ],
        services: [
          'In-clinic Comprehensive Consultation',
          'Preventative Health Screening & Diagnosis',
          'Follow-up & Digital Health Monitoring',
          'Prescription & Lab Test Requisition'
        ],
        availability,
        slots,
        reviews
      }
    });
  } catch (error) {
    console.error('getDoctorById Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch doctor profile.' });
  }
}

// Get All Specializations
async function getSpecializations(req, res) {
  try {
    const specs = await db.query('SELECT * FROM specializations');
    res.json({ success: true, specializations: specs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch specializations.' });
  }
}

// Get Doctor Working Availability Schedule
async function getDoctorAvailability(req, res) {
  try {
    const doctorId = parseInt(req.params.id);
    const availability = await db.query('SELECT * FROM doctor_availability WHERE doctor_id = ?', [doctorId]);
    const slots = await db.query('SELECT * FROM appointment_slots WHERE doctor_id = ?', [doctorId]);

    res.json({ success: true, availability, slots });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch availability schedule.' });
  }
}

// Doctor Generator for Time Slots
async function generateSlots(req, res) {
  try {
    const doctorId = parseInt(req.params.id);
    const { date, startTime = '09:00', endTime = '17:00', slotDuration = 30 } = req.body;

    const newSlots = [];
    let startMinutes = parseTimeToMinutes(startTime);
    const endMinutes = parseTimeToMinutes(endTime);

    let slotIdCounter = Date.now();

    while (startMinutes + slotDuration <= endMinutes) {
      const sTime = formatMinutesToTime(startMinutes);
      const eTime = formatMinutesToTime(startMinutes + slotDuration);

      const slotObj = {
        id: slotIdCounter++,
        doctor_id: doctorId,
        appointment_date: date || new Date().toISOString().split('T')[0],
        start_time: sTime,
        end_time: eTime,
        status: 'available'
      };

      newSlots.push(slotObj);

      if (db.isFallback()) {
        db.memoryStore.appointment_slots.push(slotObj);
      } else {
        await db.query(
          'INSERT INTO appointment_slots (doctor_id, appointment_date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?)',
          [doctorId, slotObj.appointment_date, sTime, eTime, 'available']
        );
      }

      startMinutes += slotDuration;
    }

    res.json({
      success: true,
      message: `Generated ${newSlots.length} available slots successfully.`,
      slots: newSlots
    });
  } catch (error) {
    console.error('generateSlots Error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate appointment slots.' });
  }
}

function parseTimeToMinutes(t) {
  const parts = t.split(':');
  return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

function formatMinutesToTime(m) {
  const hrs = Math.floor(m / 60).toString().padStart(2, '0');
  const mins = (m % 60).toString().padStart(2, '0');
  return `${hrs}:${mins}:00`;
}

module.exports = {
  getDoctors,
  getDoctorById,
  getSpecializations,
  getDoctorAvailability,
  generateSlots
};
