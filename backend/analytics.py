"""
FlowAI — Analytics Route
Tracks conversation metrics and sentiment trends
"""

from fastapi import APIRouter
from ..database.db import db

router = APIRouter()


@router.get("/")
def get_analytics():
    """Returns high-level conversation analytics."""
    if db is None:
        return {
            "message": "Analytics endpoint active",
            "status": "DB not connected — using in-memory mode",
            "total_conversations": 0,
            "sentiment_breakdown": {
                "positive": 0,
                "negative": 0,
                "neutral": 0
            }
        }

    try:
        total = db["conversations"].count_documents({})
        positive = db["conversations"].count_documents({"sentiment": {"$regex": "Positive"}})
        negative = db["conversations"].count_documents({"sentiment": {"$regex": "Negative"}})
        neutral = db["conversations"].count_documents({"sentiment": {"$regex": "Neutral"}})

        return {
            "total_conversations": total,
            "sentiment_breakdown": {
                "positive": positive,
                "negative": negative,
                "neutral": neutral
            }
        }
    except Exception as e:
        return {"error": str(e)}


@router.get("/recent")
def get_recent(limit: int = 10):
    """Returns the most recent conversations."""
    if db is None:
        return {"conversations": [], "message": "DB not connected"}

    try:
        docs = list(
            db["conversations"]
            .find({}, {"_id": 0})
            .sort("_id", -1)
            .limit(limit)
        )
        return {"conversations": docs}
    except Exception as e:
        return {"error": str(e)}