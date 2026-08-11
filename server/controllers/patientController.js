const db = require('../config/database');

async function getPatientDashboard(req, res) {
  try {
    const patientId = parseInt(req.params.id);

    const appointments = await db.query('SELECT * FROM appointments WHERE patient_id = ?', [patientId]);
    const notifications = await db.query('SELECT * FROM notifications WHERE user_id = (SELECT user_id FROM patients WHERE id = ?)', [patientId]);
    const reviews = await db.query('SELECT * FROM reviews WHERE patient_id = ?', [patientId]);

    const upcoming = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending');
    const completed = appointments.filter(a => a.status === 'completed');
    const cancelled = appointments.filter(a => a.status === 'cancelled' || a.status === 'rejected');

    res.json({
      success: true,
      stats: {
        total: appointments.length,
        upcomingCount: upcoming.length,
        completedCount: completed.length,
        cancelledCount: cancelled.length
      },
      upcomingAppointments: upcoming,
      completedAppointments: completed,
      cancelledAppointments: cancelled,
      notifications,
      reviews
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve patient dashboard statistics.' });
  }
}

module.exports = {
  getPatientDashboard
};
