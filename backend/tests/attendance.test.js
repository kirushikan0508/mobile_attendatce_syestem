const request = require('supertest');
const app = require('../server');
const QRSession = require('../models/QRSession');
const Attendance = require('../models/Attendance');
const axios = require('axios');
const haversine = require('../utils/haversine'); // Target dependency

jest.mock('../models/QRSession');
jest.mock('../models/Attendance');
jest.mock('axios');
jest.mock('../utils/haversine');

// Target the student routing authorization safely
jest.mock('../middleware/verifyToken', () => ({
  verifyToken: (req, res, next) => {
    req.user = { id: 'mockedStudentId', role: 'student' };
    next();
  },
  authorizeRoles: (...roles) => (req, res, next) => next(),
}));

describe('Attendance Module Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/attendance/mark', () => {
    it('Should block attendance if location is out of bounds', async () => {
      // 1. Mock the QR Session structurally correct
      QRSession.findOne.mockResolvedValue({
        _id: 'sessionDocId',
        session_id: 'SESS-1',
        is_active: true,
        qr_code: 'mock-token-xyz',
        expiry_time: new Date(Date.now() + 60000), // Valid time
        allowed_location: { latitude: 10, longitude: 10, radius: 100 }
      });

      // 2. Mock Haversine to force an out-of-bounds failure
      haversine.haversineDistance.mockReturnValue(150); // 150m is > 100m radius

      const res = await request(app).post('/api/attendance/mark').send({
        session_id: 'SESS-1',
        qr_token: 'mock-token-xyz',
        face_image: 'base64str',
        latitude: 10.001,
        longitude: 10.001
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Location verification failed');
    });

    it('Should block attendance if Python face verification rejects identity', async () => {
      // Valid Session
      QRSession.findOne.mockResolvedValue({
        _id: 'sessionDocId',
        session_id: 'SESS-1',
        is_active: true,
        qr_code: 'mock-token-xyz',
        expiry_time: new Date(Date.now() + 60000),
        allowed_location: { latitude: 10, longitude: 10, radius: 100 }
      });

      // Valid Location
      haversine.haversineDistance.mockReturnValue(50); // 50m <= 100m radius

      // Unsuccessful Face Identity Match
      axios.post.mockResolvedValue({
        data: { match: false, message: 'Distance > 0.45', confidence: 0.55 }
      });

      const res = await request(app).post('/api/attendance/mark').send({
        session_id: 'SESS-1',
        qr_token: 'mock-token-xyz',
        face_image: 'base64str',
        latitude: 10.001,
        longitude: 10.001
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Face identity verification failed');
    });

    it('Should grant attendance if ALL checks pass securely', async () => {
      // Valid Session
      QRSession.findOne.mockResolvedValue({
        _id: 'sessionDocId',
        session_id: 'SESS-1',
        is_active: true,
        qr_code: 'mock-token-xyz',
        expiry_time: new Date(Date.now() + 60000),
        allowed_location: { latitude: 10, longitude: 10, radius: 100 }
      });

      // Valid Location
      haversine.haversineDistance.mockReturnValue(50); // 50m

      // Successful Face
      axios.post.mockResolvedValue({
         data: { match: true, confidence: 0.3 }
      });

      // No duplicate attendance logic
      Attendance.findOne.mockResolvedValue(null);

      // Create success
      Attendance.create.mockResolvedValue({
        attendance_id: 'ATT-1234',
        date: new Date(),
        status: 'present'
      });

      const res = await request(app).post('/api/attendance/mark').send({
        session_id: 'SESS-1',
        qr_token: 'mock-token-xyz',
        face_image: 'base64str',
        latitude: 10.001,
        longitude: 10.001
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.attendance.status).toBe('present');
      expect(res.body.verification_details.face_confidence).toBe(0.3);
      expect(res.body.verification_details.location_distance_metres).toBe(50);
    });
  });
});
