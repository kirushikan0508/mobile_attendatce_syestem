const express = require('express');
const router = express.Router();
const { 
  getLecturerNotifications,
  markAsRead,
  markAllAsRead
} = require('../controllers/notificationController');
const { verifyToken, authorizeRoles } = require('../middleware/verifyToken');

// Require authentication for all standard alerts
router.use(verifyToken, authorizeRoles('lecturer'));

router.get('/lecturer/:id', getLecturerNotifications);
router.patch('/:id/read', markAsRead);
router.patch('/lecturer/:id/read-all', markAllAsRead);

module.exports = router;
