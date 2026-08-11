const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/:id/dashboard', authMiddleware, patientController.getPatientDashboard);

module.exports = router;
