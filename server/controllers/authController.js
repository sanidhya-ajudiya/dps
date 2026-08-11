const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { generateToken } = require('../config/jwt');

// Register Patient or Doctor
async function register(req, res) {
  try {
    const { name, email, phone, password, role = 'patient', qualification, specialization_id, experience, license_number, hospital, address, bio } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ success: false, message: 'Name, email, phone, and password are required.' });
    }

    // Check existing user
    const existingUsers = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers && existingUsers.length > 0) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    const userRole = role === 'doctor' ? 'doctor' : 'patient';
    const userStatus = userRole === 'doctor' ? 'pending' : 'active';

    if (db.isFallback()) {
      const store = db.memoryStore;
      const newUserId = store.users.length + 1;
      const newUser = {
        id: newUserId,
        name,
        email,
        phone,
        password: hashedPassword,
        role: userRole,
        profile_image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300',
        status: userStatus,
        created_at: new Date()
      };
      store.users.push(newUser);

      if (userRole === 'doctor') {
        const newDoctorId = store.doctors.length + 1;
        store.doctors.push({
          id: newDoctorId,
          user_id: newUserId,
          specialization_id: parseInt(specialization_id || 1),
          qualification: qualification || 'MD',
          experience: parseInt(experience || 1),
          license_number: license_number || `LIC-${Date.now()}`,
          consultation_fee: 100.00,
          hospital: hospital || 'MediCare Hospital',
          address: address || '123 Health Ave',
          bio: bio || 'General practitioner committed to excellence.',
          rating: 5.0,
          status: 'pending',
          created_at: new Date()
        });
      } else {
        const newPatientId = store.patients.length + 1;
        store.patients.push({
          id: newPatientId,
          user_id: newUserId,
          date_of_birth: '1995-01-01',
          gender: 'male',
          address: address || '',
          blood_group: 'O+',
          emergency_contact: phone
        });
      }

      const token = generateToken({ id: newUserId, name, email, role: userRole });
      return res.status(201).json({
        success: true,
        message: userRole === 'doctor' ? 'Doctor registration submitted for Admin approval.' : 'Registration successful.',
        token,
        user: { id: newUserId, name, email, role: userRole, status: userStatus }
      });
    }

    // MySQL Insert
    const userResult = await db.query(
      'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone, hashedPassword, userRole, userStatus]
    );

    const newUserId = userResult.insertId;

    if (userRole === 'doctor') {
      await db.query(
        'INSERT INTO doctors (user_id, specialization_id, qualification, experience, license_number, hospital, address, bio, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [newUserId, specialization_id || 1, qualification || 'MD', experience || 1, license_number || `LIC-${Date.now()}`, hospital || 'MediCare Center', address || 'Health St', bio || '', 'pending']
      );
    } else {
      await db.query(
        'INSERT INTO patients (user_id, emergency_contact) VALUES (?, ?)',
        [newUserId, phone]
      );
    }

    const token = generateToken({ id: newUserId, name, email, role: userRole });
    return res.status(201).json({
      success: true,
      message: userRole === 'doctor' ? 'Doctor registration submitted for approval.' : 'Registration successful.',
      token,
      user: { id: newUserId, name, email, role: userRole, status: userStatus }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: 'Failed to complete registration.' });
  }
}

// Login
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const users = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!users || users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = users[0];
    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.status === 'suspended' || user.status === 'inactive') {
      return res.status(403).json({ success: false, message: 'Your account is deactivated. Please contact support.' });
    }

    // Get doctor or patient record id if applicable
    let profileDetails = {};
    if (user.role === 'doctor') {
      const docs = await db.query('SELECT * FROM doctors WHERE user_id = ?', [user.id]);
      if (docs && docs.length > 0) {
        profileDetails.doctor_id = docs[0].id;
        profileDetails.approval_status = docs[0].status;
      }
    } else if (user.role === 'patient') {
      const patients = await db.query('SELECT * FROM patients WHERE user_id = ?', [user.id]);
      if (patients && patients.length > 0) {
        profileDetails.patient_id = patients[0].id;
      }
    }

    const token = generateToken({ id: user.id, name: user.name, email: user.email, role: user.role });

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profile_image: user.profile_image,
        status: user.status,
        ...profileDetails
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during authentication.' });
  }
}

// Get Profile
async function getProfile(req, res) {
  try {
    const userId = req.user.id;
    const users = await db.query('SELECT id, name, email, phone, role, profile_image, status, created_at FROM users WHERE id = ?', [userId]);

    if (!users || users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const user = users[0];
    let extraData = {};

    if (user.role === 'doctor') {
      const docs = await db.query('SELECT * FROM doctors WHERE user_id = ?', [userId]);
      if (docs.length > 0) extraData.doctor = docs[0];
    } else if (user.role === 'patient') {
      const patients = await db.query('SELECT * FROM patients WHERE user_id = ?', [userId]);
      if (patients.length > 0) extraData.patient = patients[0];
    }

    res.json({ success: true, user: { ...user, ...extraData } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch user profile.' });
  }
}

// Forgot Password Mock Handler
async function forgotPassword(req, res) {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });

  res.json({
    success: true,
    message: 'If the email exists, a password reset link has been dispatched.'
  });
}

// Reset Password Mock Handler
async function resetPassword(req, res) {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ success: false, message: 'Token and new password required.' });

  res.json({
    success: true,
    message: 'Your password has been successfully updated.'
  });
}

module.exports = {
  register,
  login,
  getProfile,
  forgotPassword,
  resetPassword
};
