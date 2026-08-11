const db = require('../config/database');

async function processPayment(req, res) {
  try {
    const { appointment_id, patient_id, amount, payment_method = 'card' } = req.body;

    if (!appointment_id || !patient_id || !amount) {
      return res.status(400).json({ success: false, message: 'Appointment ID, Patient ID, and amount are required.' });
    }

    const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    if (db.isFallback()) {
      const newPayment = {
        id: db.memoryStore.payments.length + 1,
        appointment_id: parseInt(appointment_id),
        patient_id: parseInt(patient_id),
        amount: parseFloat(amount),
        payment_method,
        transaction_id: transactionId,
        status: 'completed',
        created_at: new Date()
      };
      db.memoryStore.payments.push(newPayment);

      // Confirm appointment status automatically upon payment
      const apt = db.memoryStore.appointments.find(a => a.id === parseInt(appointment_id));
      if (apt) apt.status = 'confirmed';

      return res.status(201).json({
        success: true,
        message: 'Payment processed successfully.',
        payment: newPayment
      });
    }

    await db.query(
      `INSERT INTO payments (appointment_id, patient_id, amount, payment_method, transaction_id, status)
       VALUES (?, ?, ?, ?, ?, 'completed')`,
      [appointment_id, patient_id, amount, payment_method, transactionId]
    );

    await db.query('UPDATE appointments SET status = "confirmed" WHERE id = ?', [appointment_id]);

    res.status(201).json({
      success: true,
      message: 'Payment processed successfully.',
      transactionId
    });
  } catch (error) {
    console.error('processPayment Error:', error);
    res.status(500).json({ success: false, message: 'Payment processing failed.' });
  }
}

module.exports = {
  processPayment
};
