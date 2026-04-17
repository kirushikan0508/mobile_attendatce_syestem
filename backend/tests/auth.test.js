const request = require('supertest');
const app = require('../server');
const Student = require('../models/Student');
const Lecturer = require('../models/Lecturer');
const bcrypt = require('bcryptjs');

// Mock Mongoose Models
jest.mock('../models/Student');
jest.mock('../models/Lecturer');
jest.mock('bcryptjs');

describe('Auth Module Integration', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register/student', () => {
    it('Should return 400 if missing fields', async () => {
      const res = await request(app).post('/api/auth/register/student').send({
        name: 'Incomplete'
      });
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('Should successfully register a new student', async () => {
      Student.findOne.mockResolvedValue(null);
      Student.create.mockResolvedValue({
        _id: 'mockedObjectId',
        student_id: 'S001',
        name: 'Test Student',
        email: 'test@student.com',
        course: 'CS101'
      });

      const res = await request(app).post('/api/auth/register/student').send({
        student_id: 'S001',
        name: 'Test Student',
        email: 'test@student.com',
        password: 'password123',
        course: 'CS101'
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });
  });

  describe('POST /api/auth/login/student', () => {
    it('Should return 404 if student not found', async () => {
      Student.findOne.mockResolvedValue(null); // Explicitly say this student doesn't exist

      const res = await request(app).post('/api/auth/login/student').send({
        email: 'missing@student.com',
        password: 'password123'
      });

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('Should login and return JWT if credentials match', async () => {
      const mockStudent = {
        _id: 'mockedObjectId',
        student_id: 'S001',
        name: 'Test Student',
        email: 'test@student.com',
        course: 'CS101',
        password: 'hashedpassword',
        comparePassword: jest.fn().mockResolvedValue(true) // Native bcrypt simulation inside schema
      };

      Student.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockStudent) // Handle chained Mongoose outputs manually
      });

      const res = await request(app).post('/api/auth/login/student').send({
        email: 'test@student.com',
        password: 'password123'
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
    });
  });
});
