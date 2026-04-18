"""
Database connection helper — pymongo (synchronous).
"""

from pymongo import MongoClient
from dotenv import load_dotenv
import os

# CRITICAL: Load .env file so MONGO_URI points to Atlas, not localhost
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "attendance_system")

print(f"[FaceService Config] Connecting to MongoDB: {MONGO_URI[:40]}... / DB: {MONGO_DB}")

client = MongoClient(MONGO_URI)
db = client[MONGO_DB]

# Collections
face_data_collection = db["facedatas"]

# Quick connectivity check
try:
    count = face_data_collection.count_documents({})
    print(f"[FaceService Config] ✅ Connected! facedatas collection has {count} documents.")
except Exception as e:
    print(f"[FaceService Config] ❌ MongoDB connection error: {e}")
