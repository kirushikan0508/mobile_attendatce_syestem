const express = require('express');
const router = express.Router();
const { verifyLocation } = require('../controllers/locationController');
const { verifyToken, authorizeRoles } = require('../middleware/verifyToken');

// POST /api/location/verify — Student submits GPS for proximity check
router.post('/verify', verifyToken, authorizeRoles('student'), verifyLocation);

module.exports = router;
