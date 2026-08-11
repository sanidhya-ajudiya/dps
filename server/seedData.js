const bcrypt = require('bcryptjs');

function populate(store) {
  const salt = bcrypt.genSaltSync(10);
  const adminPass = bcrypt.hashSync('Admin@123', salt);
  const docPass = bcrypt.hashSync('Doctor@123', salt);
  const patientPass = bcrypt.hashSync('Patient@123', salt);

  // 1. Users
  store.users = [
    {
      id: 1,
      name: 'System Admin',
      email: 'admin@medicare.com',
      phone: '+1 800-555-0199',
      password: adminPass,
      role: 'admin',
      profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
      status: 'active',
      created_at: new Date()
    },
    {
      id: 2,
      name: 'Dr. Sarah Jenkins',
      email: 'doctor.sarah@medicare.com',
      phone: '+1 555-0144',
      password: docPass,
      role: 'doctor',
      profile_image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300',
      status: 'active',
      created_at: new Date()
    },
    {
      id: 3,
      name: 'Dr. Marcus Vance',
      email: 'doctor.marcus@medicare.com',
      phone: '+1 555-0188',
      password: docPass,
      role: 'doctor',
      profile_image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300',
      status: 'active',
      created_at: new Date()
    },
    {
      id: 4,
      name: 'Dr. Elena Rostova',
      email: 'doctor.elena@medicare.com',
      phone: '+1 555-0177',
      password: docPass,
      role: 'doctor',
      profile_image: 'https://images.unsplash.com/photo-1594824813566-88855ce75907?w=300',
      status: 'active',
      created_at: new Date()
    },
    {
      id: 5,
      name: 'Dr. James Wilson',
      email: 'doctor.james@medicare.com',
      phone: '+1 555-0166',
      password: docPass,
      role: 'doctor',
      profile_image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300',
      status: 'active',
      created_at: new Date()
    },
    {
      id: 6,
      name: 'John Doe',
      email: 'patient.john@medicare.com',
      phone: '+1 555-0112',
      password: patientPass,
      role: 'patient',
      profile_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
      status: 'active',
      created_at: new Date()
    },
    {
      id: 7,
      name: 'Emily Watson',
      email: 'emily.w@example.com',
      phone: '+1 555-0123',
      password: patientPass,
      role: 'patient',
      profile_image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300',
      status: 'active',
      created_at: new Date()
    }
  ];

  // 2. Specializations
  store.specializations = [
    {
      id: 1,
      name: 'Cardiology',
      description: 'Comprehensive heart care, cardiovascular diagnosis, and hypertension management.',
      image: 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=400',
      icon: 'Heart'
    },
    {
      id: 2,
      name: 'Dermatology',
      description: 'Skin care, acne treatment, eczema, allergy diagnosis, and cosmetic dermatology.',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400',
      icon: 'Sparkles'
    },
    {
      id: 3,
      name: 'Neurology',
      description: 'Expert care for brain, nerve system, migraines, stroke prevention, and spine disorders.',
      image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400',
      icon: 'Brain'
    },
    {
      id: 4,
      name: 'Orthopedics',
      description: 'Joint replacement, fracture care, sports injury, and musculoskeletal rehabilitation.',
      image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=400',
      icon: 'Bone'
    },
    {
      id: 5,
      name: 'Pediatrics',
      description: 'Compassionate childcare, vaccinations, growth monitoring, and infant care.',
      image: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=400',
      icon: 'Baby'
    },
    {
      id: 6,
      name: 'General Medicine',
      description: 'Primary healthcare, routine wellness checkups, viral treatment, and preventative care.',
      image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400',
      icon: 'Stethoscope'
    }
  ];

  // 3. Doctors
  store.doctors = [
    {
      id: 1,
      user_id: 2,
      specialization_id: 1,
      qualification: 'MD, FACC - Harvard Medical School',
      experience: 12,
      license_number: 'MD-CARD-99201',
      consultation_fee: 120.00,
      hospital: 'Metro Heart Institute',
      address: '742 Evergreen Terrace, New York, NY',
      bio: 'Senior Cardiologist specializing in preventive cardiology, coronary interventions, and heart failure management with over 12 years of clinical excellence.',
      rating: 4.9,
      status: 'approved',
      created_at: new Date()
    },
    {
      id: 2,
      user_id: 3,
      specialization_id: 2,
      qualification: 'MD (Dermatology) - Johns Hopkins',
      experience: 8,
      license_number: 'MD-DERM-44102',
      consultation_fee: 90.00,
      hospital: 'ClearSkin Medical Center',
      address: '1088 Park Avenue, Boston, MA',
      bio: 'Board-certified Dermatologist offering advanced skin treatments, clinical dermatology, and lasers.',
      rating: 4.8,
      status: 'approved',
      created_at: new Date()
    },
    {
      id: 3,
      user_id: 4,
      specialization_id: 3,
      qualification: 'MD, DM (Neurology) - Stanford',
      experience: 15,
      license_number: 'MD-NEURO-88204',
      consultation_fee: 150.00,
      hospital: 'Stanford Health Care',
      address: '450 Serra Mall, Stanford, CA',
      bio: 'Renowned Neurologist specializing in neurodegenerative disorders, chronic migraine relief, and EEG analysis.',
      rating: 5.0,
      status: 'approved',
      created_at: new Date()
    },
    {
      id: 4,
      user_id: 5,
      specialization_id: 4,
      qualification: 'MS (Orthopedics), FRCS',
      experience: 10,
      license_number: 'MD-ORTHO-11934',
      consultation_fee: 110.00,
      hospital: 'St. Jude Orthopedic Clinic',
      address: '221B Baker Street, Chicago, IL',
      bio: 'Orthopedic specialist in joint preservation, minimally invasive arthroscopy, and fracture repair.',
      rating: 4.7,
      status: 'approved',
      created_at: new Date()
    }
  ];

  // 4. Patients
  store.patients = [
    {
      id: 1,
      user_id: 6,
      date_of_birth: '1992-06-15',
      gender: 'male',
      address: '123 Main St, Springfield, IL',
      blood_group: 'O+',
      emergency_contact: '+1 555-9988'
    },
    {
      id: 2,
      user_id: 7,
      date_of_birth: '1995-11-20',
      gender: 'female',
      address: '456 Oak Avenue, Austin, TX',
      blood_group: 'A+',
      emergency_contact: '+1 555-7766'
    }
  ];

  // 5. Doctor Availability
  store.doctor_availability = [
    { id: 1, doctor_id: 1, day_of_week: 'Monday', start_time: '09:00:00', end_time: '17:00:00', break_start: '13:00:00', break_end: '14:00:00' },
    { id: 2, doctor_id: 1, day_of_week: 'Wednesday', start_time: '09:00:00', end_time: '17:00:00', break_start: '13:00:00', break_end: '14:00:00' },
    { id: 3, doctor_id: 1, day_of_week: 'Friday', start_time: '09:00:00', end_time: '15:00:00', break_start: '12:00:00', break_end: '13:00:00' },
    { id: 4, doctor_id: 2, day_of_week: 'Tuesday', start_time: '10:00:00', end_time: '18:00:00', break_start: '13:30:00', break_end: '14:30:00' },
    { id: 5, doctor_id: 2, day_of_week: 'Thursday', start_time: '10:00:00', end_time: '18:00:00', break_start: '13:30:00', break_end: '14:30:00' }
  ];

  // 6. Slots
  const today = new Date().toISOString().split('T')[0];
  store.appointment_slots = [
    { id: 1, doctor_id: 1, appointment_date: today, start_time: '09:00:00', end_time: '09:30:00', status: 'available' },
    { id: 2, doctor_id: 1, appointment_date: today, start_time: '10:00:00', end_time: '10:30:00', status: 'booked' },
    { id: 3, doctor_id: 1, appointment_date: today, start_time: '11:00:00', end_time: '11:30:00', status: 'available' },
    { id: 4, doctor_id: 1, appointment_date: today, start_time: '14:00:00', end_time: '14:30:00', status: 'available' },
    { id: 5, doctor_id: 2, appointment_date: today, start_time: '10:00:00', end_time: '10:30:00', status: 'available' },
    { id: 6, doctor_id: 2, appointment_date: today, start_time: '11:30:00', end_time: '12:00:00', status: 'available' }
  ];

  // 7. Appointments
  store.appointments = [
    {
      id: 1,
      patient_id: 1,
      doctor_id: 1,
      slot_id: 2,
      appointment_date: today,
      appointment_time: '10:00 AM',
      symptoms: 'Mild chest tightness and routine cardiovascular follow-up.',
      status: 'confirmed',
      consultation_fee: 120.00,
      notes: 'Patient advised to refrain from heavy coffee before ECG.',
      created_at: new Date()
    },
    {
      id: 2,
      patient_id: 2,
      doctor_id: 2,
      slot_id: null,
      appointment_date: '2026-08-15',
      appointment_time: '11:30 AM',
      symptoms: 'Skin rash and allergic redness on arms.',
      status: 'pending',
      consultation_fee: 90.00,
      notes: 'First time consultation.',
      created_at: new Date()
    }
  ];

  // 8. Reviews
  store.reviews = [
    {
      id: 1,
      patient_id: 1,
      doctor_id: 1,
      appointment_id: 1,
      rating: 5,
      comment: 'Dr. Sarah was extremely patient, detailed, and reassuring during my heart screening!',
      created_at: new Date()
    }
  ];

  // 9. Notifications
  store.notifications = [
    {
      id: 1,
      user_id: 6,
      title: 'Appointment Confirmed',
      message: 'Your appointment with Dr. Sarah Jenkins is confirmed for Today at 10:00 AM.',
      type: 'success',
      is_read: false,
      created_at: new Date()
    },
    {
      id: 2,
      user_id: 2,
      title: 'New Appointment Booked',
      message: 'Patient John Doe booked a 10:00 AM consultation slot.',
      type: 'info',
      is_read: false,
      created_at: new Date()
    }
  ];

  // 10. Payments
  store.payments = [
    {
      id: 1,
      appointment_id: 1,
      patient_id: 1,
      amount: 120.00,
      payment_method: 'card',
      transaction_id: 'TXN-99882201',
      status: 'completed',
      created_at: new Date()
    }
  ];
}

async function runSeeder() {
  const mysql = require('mysql2/promise');
  const dotenv = require('dotenv');
  const path = require('path');
  const fs = require('fs');

  dotenv.config({ path: path.join(__dirname, '.env') });

  console.log('🌱 Starting MediCare Database Seeding Process...\n');

  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(process.env.DB_PORT || '3306'),
    multipleStatements: true
  };

  let connection;
  let mysqlSuccess = false;

  try {
    connection = await mysql.createConnection(config);
    const dbName = process.env.DB_NAME || 'medicare_db';

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.query(`USE \`${dbName}\`;`);
    console.log(`✅ MySQL Server connected. Database '${dbName}' ready.`);

    const schemaPath = path.join(__dirname, 'db', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await connection.query(schemaSql);
      console.log('✅ Tables created/verified from db/schema.sql');
    }

    const store = {
      users: [], specializations: [], doctors: [], patients: [],
      doctor_availability: [], appointment_slots: [], appointments: [],
      reviews: [], notifications: [], payments: []
    };
    populate(store);

    // 1. Users
    for (const u of store.users) {
      await connection.execute(
        `INSERT INTO users (id, name, email, phone, password, role, profile_image, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), phone=VALUES(phone), password=VALUES(password), role=VALUES(role), profile_image=VALUES(profile_image), status=VALUES(status)`,
        [u.id, u.name, u.email, u.phone, u.password, u.role, u.profile_image, u.status]
      );
    }
    console.log(`  ✓ Seeded ${store.users.length} Users`);

    // 2. Specializations
    for (const s of store.specializations) {
      await connection.execute(
        `INSERT INTO specializations (id, name, description, image, icon)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description), image=VALUES(image), icon=VALUES(icon)`,
        [s.id, s.name, s.description, s.image, s.icon]
      );
    }
    console.log(`  ✓ Seeded ${store.specializations.length} Specializations`);

    // 3. Doctors
    for (const d of store.doctors) {
      await connection.execute(
        `INSERT INTO doctors (id, user_id, specialization_id, qualification, experience, license_number, consultation_fee, hospital, address, bio, rating, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE specialization_id=VALUES(specialization_id), qualification=VALUES(qualification), experience=VALUES(experience), consultation_fee=VALUES(consultation_fee), hospital=VALUES(hospital), address=VALUES(address), bio=VALUES(bio), rating=VALUES(rating), status=VALUES(status)`,
        [d.id, d.user_id, d.specialization_id, d.qualification, d.experience, d.license_number, d.consultation_fee, d.hospital, d.address, d.bio, d.rating, d.status]
      );
    }
    console.log(`  ✓ Seeded ${store.doctors.length} Doctors`);

    // 4. Patients
    for (const p of store.patients) {
      await connection.execute(
        `INSERT INTO patients (id, user_id, date_of_birth, gender, address, blood_group, emergency_contact)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE date_of_birth=VALUES(date_of_birth), gender=VALUES(gender), address=VALUES(address), blood_group=VALUES(blood_group), emergency_contact=VALUES(emergency_contact)`,
        [p.id, p.user_id, p.date_of_birth, p.gender, p.address, p.blood_group, p.emergency_contact]
      );
    }
    console.log(`  ✓ Seeded ${store.patients.length} Patients`);

    // 5. Doctor Availability
    for (const da of store.doctor_availability) {
      await connection.execute(
        `INSERT INTO doctor_availability (id, doctor_id, day_of_week, start_time, end_time, break_start, break_end)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE day_of_week=VALUES(day_of_week), start_time=VALUES(start_time), end_time=VALUES(end_time), break_start=VALUES(break_start), break_end=VALUES(break_end)`,
        [da.id, da.doctor_id, da.day_of_week, da.start_time, da.end_time, da.break_start, da.break_end]
      );
    }
    console.log(`  ✓ Seeded ${store.doctor_availability.length} Availability schedules`);

    // 6. Appointment Slots
    for (const slot of store.appointment_slots) {
      await connection.execute(
        `INSERT INTO appointment_slots (id, doctor_id, appointment_date, start_time, end_time, status)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status=VALUES(status)`,
        [slot.id, slot.doctor_id, slot.appointment_date, slot.start_time, slot.end_time, slot.status]
      );
    }
    console.log(`  ✓ Seeded ${store.appointment_slots.length} Appointment slots`);

    // 7. Appointments
    for (const apt of store.appointments) {
      await connection.execute(
        `INSERT INTO appointments (id, patient_id, doctor_id, slot_id, appointment_date, appointment_time, symptoms, status, consultation_fee, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status=VALUES(status), symptoms=VALUES(symptoms), notes=VALUES(notes)`,
        [apt.id, apt.patient_id, apt.doctor_id, apt.slot_id, apt.appointment_date, apt.appointment_time === '10:00 AM' ? '10:00:00' : '11:30:00', apt.symptoms, apt.status, apt.consultation_fee, apt.notes]
      );
    }
    console.log(`  ✓ Seeded ${store.appointments.length} Appointments`);

    // 8. Reviews
    for (const r of store.reviews) {
      await connection.execute(
        `INSERT INTO reviews (id, patient_id, doctor_id, appointment_id, rating, comment)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE rating=VALUES(rating), comment=VALUES(comment)`,
        [r.id, r.patient_id, r.doctor_id, r.appointment_id, r.rating, r.comment]
      );
    }
    console.log(`  ✓ Seeded ${store.reviews.length} Reviews`);

    // 9. Notifications
    for (const n of store.notifications) {
      await connection.execute(
        `INSERT INTO notifications (id, user_id, title, message, type, is_read)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title=VALUES(title), message=VALUES(message)`,
        [n.id, n.user_id, n.title, n.message, n.type, n.is_read]
      );
    }
    console.log(`  ✓ Seeded ${store.notifications.length} Notifications`);

    // 10. Payments
    for (const pm of store.payments) {
      await connection.execute(
        `INSERT INTO payments (id, appointment_id, patient_id, amount, payment_method, transaction_id, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE amount=VALUES(amount), status=VALUES(status)`,
        [pm.id, pm.appointment_id, pm.patient_id, pm.amount, pm.payment_method, pm.transaction_id, pm.status]
      );
    }
    console.log(`  ✓ Seeded ${store.payments.length} Payments`);

    console.log('\n🎉 MySQL Database seeding completed successfully!');
    mysqlSuccess = true;
  } catch (err) {
    console.warn(`⚠️  MySQL database seeding notice: ${err.message}`);
  } finally {
    if (connection) {
      await connection.end();
    }
  }

  if (!mysqlSuccess) {
    const testStore = {
      users: [], specializations: [], doctors: [], patients: [],
      doctor_availability: [], appointment_slots: [], appointments: [],
      reviews: [], notifications: [], payments: []
    };
    populate(testStore);
    console.log('\n🌱 In-memory store successfully initialized with demo dataset:');
    console.log(`   - Users: ${testStore.users.length}`);
    console.log(`   - Doctors: ${testStore.doctors.length}`);
    console.log(`   - Patients: ${testStore.patients.length}`);
    console.log(`   - Specializations: ${testStore.specializations.length}`);
    console.log(`   - Appointments: ${testStore.appointments.length}`);
    console.log('\n💡 Note: The server automatically uses this in-memory dataset when MySQL is offline.');
  }
}

if (require.main === module) {
  runSeeder();
}

module.exports = { populate, runSeeder };

