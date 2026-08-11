const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/specializations', doctorController.getSpecializations);
router.get('/', doctorController.getDoctors);
router.get('/:id', doctorController.getDoctorById);
router.get('/:id/availability', doctorController.getDoctorAvailability);
router.post('/:id/slots', authMiddleware, roleMiddleware(['doctor', 'admin']), doctorController.generateSlots);

module.exports = router;
