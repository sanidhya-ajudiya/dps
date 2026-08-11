const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

let pool = null;
let useFallback = false;

// In-Memory Data Store Fallback for when MySQL server is offline
const memoryStore = {
  users: [],
  specializations: [],
  doctors: [],
  patients: [],
  doctor_availability: [],
  appointment_slots: [],
  appointments: [],
  reviews: [],
  notifications: [],
  payments: []
};

// Database Initialization
async function initDatabase() {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'medicare_db',
      port: process.env.DB_PORT || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test connection
    const connection = await pool.getConnection();
    console.log('✅ Connected successfully to MySQL Database!');
    connection.release();
    useFallback = false;
  } catch (error) {
    console.warn('⚠️  MySQL connection failed or server not running. Falling back to local state engine.');
    console.warn(`Reason: ${error.message}`);
    useFallback = true;
    seedMemoryStore();
  }
}

// Memory Store Seeding Function
function seedMemoryStore() {
  let seedModule = null;
  try {
    seedModule = require('../seedData');
  } catch (e1) {
    try {
      seedModule = require('../db/seedData');
    } catch (e2) {
      console.warn('Could not locate seedData module.');
    }
  }

  if (seedModule && typeof seedModule.populate === 'function') {
    seedModule.populate(memoryStore);
    console.log('🌱 In-memory database engine seeded with demo doctors, patients, specs, and appointments!');
  }
}

// Unified Query Execution Wrapper
async function query(sql, params = []) {
  if (!useFallback && pool) {
    try {
      const [rows] = await pool.execute(sql, params);
      return rows;
    } catch (err) {
      console.error('MySQL Query Error:', err.message, 'Falling back to memory engine query handling.');
    }
  }

  // Memory engine query handler helper
  return handleMemoryQuery(sql, params);
}

function handleMemoryQuery(sql, params) {
  const cleanSql = sql.trim().replace(/\s+/g, ' ');
  const lowerSql = cleanSql.toLowerCase();

  if (lowerSql.startsWith('select')) {
    if (lowerSql.includes('from users')) {
      if (lowerSql.includes('where email =')) {
        const email = params[0];
        const user = memoryStore.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
        return user ? [user] : [];
      }
      if (lowerSql.includes('where id =')) {
        const id = parseInt(params[0]);
        const user = memoryStore.users.find(u => u.id === id);
        return user ? [user] : [];
      }
      return memoryStore.users;
    }

    if (lowerSql.includes('from specializations')) {
      return memoryStore.specializations;
    }

    if (lowerSql.includes('from doctors')) {
      let results = memoryStore.doctors.map(doc => {
        const user = memoryStore.users.find(u => u.id === doc.user_id) || {};
        const spec = memoryStore.specializations.find(s => s.id === doc.specialization_id) || {};
        return {
          ...doc,
          name: user.name,
          email: user.email,
          phone: user.phone,
          profile_image: user.profile_image,
          specialization_name: spec.name
        };
      });

      if (lowerSql.includes('where d.id =') || lowerSql.includes('where id =')) {
        const id = parseInt(params[0]);
        const doc = results.find(d => d.id === id);
        return doc ? [doc] : [];
      }

      if (lowerSql.includes('where user_id =')) {
        const userId = parseInt(params[0]);
        const doc = results.find(d => d.user_id === userId);
        return doc ? [doc] : [];
      }

      return results;
    }

    if (lowerSql.includes('from patients')) {
      let results = memoryStore.patients.map(p => {
        const user = memoryStore.users.find(u => u.id === p.user_id) || {};
        return {
          ...p,
          name: user.name,
          email: user.email,
          phone: user.phone,
          profile_image: user.profile_image
        };
      });

      if (lowerSql.includes('where user_id =')) {
        const userId = parseInt(params[0]);
        const patient = results.find(p => p.user_id === userId);
        return patient ? [patient] : [];
      }

      return results;
    }

    if (lowerSql.includes('from appointments')) {
      let results = memoryStore.appointments.map(apt => {
        const patient = memoryStore.patients.find(p => p.id === apt.patient_id) || {};
        const pUser = memoryStore.users.find(u => u.id === patient.user_id) || {};
        const doc = memoryStore.doctors.find(d => d.id === apt.doctor_id) || {};
        const dUser = memoryStore.users.find(u => u.id === doc.user_id) || {};
        const spec = memoryStore.specializations.find(s => s.id === doc.specialization_id) || {};

        return {
          ...apt,
          patient_name: pUser.name || 'Patient',
          patient_email: pUser.email,
          patient_phone: pUser.phone,
          doctor_name: dUser.name || 'Dr. Smith',
          doctor_image: dUser.profile_image,
          specialization_name: spec.name || 'General',
          hospital: doc.hospital || 'MediCare Hospital'
        };
      });

      if (lowerSql.includes('where patient_id =')) {
        const patientId = parseInt(params[0]);
        return results.filter(a => a.patient_id === patientId);
      }

      if (lowerSql.includes('where doctor_id =')) {
        const doctorId = parseInt(params[0]);
        return results.filter(a => a.doctor_id === doctorId);
      }

      return results;
    }

    if (lowerSql.includes('from appointment_slots')) {
      if (lowerSql.includes('where doctor_id =')) {
        const doctorId = parseInt(params[0]);
        return memoryStore.appointment_slots.filter(s => s.doctor_id === doctorId);
      }
      return memoryStore.appointment_slots;
    }

    if (lowerSql.includes('from notifications')) {
      if (lowerSql.includes('where user_id =')) {
        const userId = parseInt(params[0]);
        return memoryStore.notifications.filter(n => n.user_id === userId);
      }
      return memoryStore.notifications;
    }

    if (lowerSql.includes('from reviews')) {
      return memoryStore.reviews;
    }

    if (lowerSql.includes('from payments')) {
      return memoryStore.payments;
    }
  }

  // Fallback default response for unsupported memory queries
  return [];
}

// Initialise DB on import
initDatabase();

module.exports = {
  query,
  memoryStore,
  isFallback: () => useFallback
};
