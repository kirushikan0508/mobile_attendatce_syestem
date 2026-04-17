/**
 * MongoDB Schema Documentation — Session Collection
 *
 * Collection: sessions
 * Represents a single class session with a time-limited QR code.
 */

const sessionSchema = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['course', 'teacher'],
    properties: {
      course: {
        bsonType: 'objectId',
        description: 'Reference to courses collection',
      },
      teacher: {
        bsonType: 'objectId',
        description: 'Reference to users collection (teacher)',
      },
      date: {
        bsonType: 'date',
        description: 'Date of the session',
      },
      qrCode: {
        bsonType: 'object',
        properties: {
          token: { bsonType: 'string', description: 'Random 32-byte hex token' },
          expiresAt: { bsonType: 'date', description: 'Token expiry timestamp' },
          hash: { bsonType: 'string', description: 'HMAC-SHA256 of the token' },
        },
      },
      status: {
        enum: ['active', 'completed', 'cancelled'],
        description: 'Session lifecycle status',
      },
      location: {
        bsonType: 'object',
        properties: {
          latitude: { bsonType: 'double' },
          longitude: { bsonType: 'double' },
          radius: { bsonType: 'double', description: 'Allowed radius in metres' },
        },
      },
      startTime: { bsonType: 'date' },
      endTime: { bsonType: 'date' },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
    },
  },
};

const sessionIndexes = [
  { key: { course: 1, date: -1 } },
  { key: { 'qrCode.token': 1 } },
  { key: { status: 1 } },
];

module.exports = { sessionSchema, sessionIndexes };
