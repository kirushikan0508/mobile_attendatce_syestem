/**
 * MongoDB Schema Documentation — Course Collection
 *
 * Collection: courses
 */

const courseSchema = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['name', 'code', 'teacher'],
    properties: {
      name: {
        bsonType: 'string',
        description: 'Course name',
      },
      code: {
        bsonType: 'string',
        description: 'Unique course code (e.g. CS101)',
      },
      description: {
        bsonType: 'string',
      },
      teacher: {
        bsonType: 'objectId',
        description: 'Reference to users collection (teacher)',
      },
      students: {
        bsonType: 'array',
        description: 'Array of enrolled student ObjectIds',
        items: { bsonType: 'objectId' },
      },
      schedule: {
        bsonType: 'object',
        properties: {
          day: {
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          },
          startTime: { bsonType: 'string' },
          endTime: { bsonType: 'string' },
          room: { bsonType: 'string' },
        },
      },
      semester: { bsonType: 'string' },
      isActive: { bsonType: 'bool' },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
    },
  },
};

const courseIndexes = [
  { key: { code: 1 }, unique: true },
  { key: { teacher: 1 } },
  { key: { students: 1 } },
];

module.exports = { courseSchema, courseIndexes };
