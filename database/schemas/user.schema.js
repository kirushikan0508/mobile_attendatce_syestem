/**
 * MongoDB Schema Documentation — User Collection
 *
 * Collection: users
 * Used by: backend (Mongoose) + face-service (Motor)
 */

const userSchema = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['name', 'email', 'password', 'role'],
    properties: {
      name: {
        bsonType: 'string',
        description: 'Full name of the user',
        maxLength: 100,
      },
      email: {
        bsonType: 'string',
        description: 'Unique email address',
        pattern: '^\\S+@\\S+\\.\\S+$',
      },
      password: {
        bsonType: 'string',
        description: 'Bcrypt-hashed password',
        minLength: 60,
      },
      role: {
        enum: ['student', 'teacher', 'admin', 'lecturer'],
        description: 'User role within the system',
      },
      studentId: {
        bsonType: 'string',
        description: 'University student ID (students only)',
      },
      department: {
        bsonType: 'string',
        description: 'Department or faculty',
      },
      faceEncoding: {
        bsonType: 'array',
        description: '128-dimensional face encoding vector from dlib',
        items: { bsonType: 'double' },
      },
      faceImagePath: {
        bsonType: ['string', 'null'],
        description: 'Server-side path to stored face image',
      },
      isActive: {
        bsonType: 'bool',
        description: 'Whether the account is active',
      },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
    },
  },
};

// Indexes
const userIndexes = [
  { key: { email: 1 }, unique: true },
  { key: { studentId: 1 }, unique: true, sparse: true },
  { key: { role: 1 } },
];

module.exports = { userSchema, userIndexes };
