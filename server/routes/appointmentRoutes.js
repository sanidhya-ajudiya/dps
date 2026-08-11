const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, appointmentController.createAppointment);
router.get('/', authMiddleware, appointmentController.getAppointments);
router.put('/:id/status', authMiddleware, appointmentController.updateStatus);
router.put('/:id/reschedule', authMiddleware, appointmentController.reschedule);

module.exports = router;
