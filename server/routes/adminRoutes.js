const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);
router.use(roleMiddleware('admin'));

router.get('/analytics', adminController.getAdminAnalytics);
router.put('/doctors/:id/approve', adminController.approveDoctor);
router.post('/specializations', adminController.createSpecialization);
router.delete('/specializations/:id', adminController.deleteSpecialization);
router.put('/users/:id/status', adminController.updateUserStatus);
router.delete('/users/:id', adminController.deleteUser);

module.exports = router;
