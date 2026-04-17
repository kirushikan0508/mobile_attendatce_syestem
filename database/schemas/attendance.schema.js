/**
 * MongoDB Schema Documentation — Attendance Collection
 *
 * Collection: attendances
 * Each document is one student's check-in for one session.
 */

const attendanceSchema = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['session', 'student', 'course'],
    properties: {
      session: {
        bsonType: 'objectId',
        description: 'Reference to sessions collection',
      },
      student: {
        bsonType: 'objectId',
        description: 'Reference to users collection (student)',
      },
      course: {
        bsonType: 'objectId',
        description: 'Reference to courses collection',
      },
      status: {
        enum: ['present', 'absent', 'late', 'excused'],
      },
      verificationMethod: {
        enum: ['qr', 'face', 'manual', 'qr+face'],
        description: 'How attendance was verified',
      },
      qrVerified: { bsonType: 'bool' },
      faceVerified: { bsonType: 'bool' },
      faceConfidence: {
        bsonType: 'double',
        minimum: 0,
        maximum: 1,
        description: 'Face match confidence score (0-1)',
      },
      location: {
        bsonType: 'object',
        properties: {
          latitude: { bsonType: 'double' },
          longitude: { bsonType: 'double' },
        },
      },
      checkInTime: { bsonType: 'date' },
      deviceInfo: { bsonType: 'string' },
      ipAddress: { bsonType: 'string' },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
    },
  },
};

const attendanceIndexes = [
  { key: { session: 1, student: 1 }, unique: true },
  { key: { course: 1, student: 1 } },
  { key: { student: 1, checkInTime: -1 } },
];

module.exports = { attendanceSchema, attendanceIndexes };
