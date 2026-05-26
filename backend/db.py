"""
FlowAI — Database Connection
MongoDB via PyMongo with graceful fallback when DB is not available.
"""

import os
from dotenv import load_dotenv
from pathlib import Path

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(env_path)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "flowai")

db = None

try:
    from pymongo import MongoClient
    from pymongo.errors import ServerSelectionTimeoutError

    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
    client.server_info()   # Raises if can't connect
    db = client[DB_NAME]
    print(f"✅ MongoDB connected: {MONGO_URI}/{DB_NAME}")
except Exception as e:
    print(f"⚠️  MongoDB not available — running without persistence. ({e})")
    db = None