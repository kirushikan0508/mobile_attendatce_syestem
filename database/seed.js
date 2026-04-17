/**
 * Database Seed Script
 *
 * Creates collections with JSON Schema validation and indexes,
 * then inserts sample data for development.
 *
 * Usage:
 *   node database/seed.js
 */

require('dotenv').config({ path: '../backend/.env' });
const { MongoClient } = require('mongodb');

const { userSchema, userIndexes } = require('./schemas/user.schema');
const { courseSchema, courseIndexes } = require('./schemas/course.schema');
const { sessionSchema, sessionIndexes } = require('./schemas/session.schema');
const { attendanceSchema, attendanceIndexes } = require('./schemas/attendance.schema');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system';

async function seed() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    const dbName = new URL(MONGO_URI).pathname.slice(1) || 'attendance_system';
    const db = client.db(dbName);

    console.log(`🌱  Seeding database: ${dbName}\n`);

    // ── Create validated collections ────────────────────────
    const collections = [
      { name: 'users', schema: userSchema, indexes: userIndexes },
      { name: 'courses', schema: courseSchema, indexes: courseIndexes },
      { name: 'sessions', schema: sessionSchema, indexes: sessionIndexes },
      { name: 'attendances', schema: attendanceSchema, indexes: attendanceIndexes },
    ];

    for (const { name, schema, indexes } of collections) {
      const existing = await db.listCollections({ name }).toArray();

      if (existing.length === 0) {
        await db.createCollection(name, { validator: schema });
        console.log(`  ✅  Created collection: ${name}`);
      } else {
        await db.command({ collMod: name, validator: schema });
        console.log(`  🔄  Updated validator on: ${name}`);
      }

      // Create indexes
      for (const idx of indexes) {
        const opts = { ...idx };
        const key = opts.key;
        delete opts.key;
        await db.collection(name).createIndex(key, opts);
      }
      console.log(`  📇  Indexes applied for: ${name}`);
    }

    console.log('\n✅  Database seeded successfully!');
  } catch (error) {
    console.error('❌  Seed error:', error.message);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();
