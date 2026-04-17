const request = require('supertest');
const app = require('../server');
const QRSession = require('../models/QRSession');
const jwt = require('jsonwebtoken');

jest.mock('../models/QRSession');

// Create a fast middleware bypass strictly to test route isolation without decoding full authentications
jest.mock('../middleware/verifyToken', () => ({
  verifyToken: (req, res, next) => {
    req.user = { id: 'lecturerIdMock', role: 'lecturer' };
    next();
  },
  authorizeRoles: (...roles) => (req, res, next) => next(),
}));

describe('QR Module Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/qr/generate', () => {
    it('Should return 400 if course_id is missing', async () => {
      const res = await request(app).post('/api/qr/generate').send({
        latitude: 12.34,
        longitude: 56.78
      });
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('course_id');
    });

    it('Should generate a QR struct when correctly invoked', async () => {
      QRSession.create.mockResolvedValue({
        _id: 'mockSessionId',
        session_id: 'SESSION-XYZ',
        course_id: 'CS101',
        is_active: true,
        expiry_time: new Date(Date.now() + 15 * 60000)
      });

      const res = await request(app).post('/api/qr/generate').send({
        course_id: 'CS101',
        latitude: 12.34,
        longitude: 56.78
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.qr_code).toBeDefined(); 
      expect(res.body.session).toBeDefined();
    });
  });

  describe('POST /api/qr/validate', () => {
     it('Should return 400 if token is structurally expired', async () => {
         // Generate an expired jwt purely mathematically
         const expiredToken = Object.assign({}, { session_id: 'SESSION-OLD', exp: Math.floor(Date.now() / 1000) - 1000 });

         const res = await request(app).post('/api/qr/validate').send({
             scanned_data: JSON.stringify(expiredToken)
         });

         expect(res.statusCode).toBe(400);
         expect(res.body.error).toContain('expired');
     });
  });
});
