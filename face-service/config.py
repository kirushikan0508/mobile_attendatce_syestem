"""
Database connection helper — pymongo (synchronous).
"""

from pymongo import MongoClient
import os

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "attendance_system")

client = MongoClient(MONGO_URI)
db = client[MONGO_DB]

# Collections
face_data_collection = db["facedatas"]
