"""
FlowAI — FastAPI Backend
FlowZint AI Hackathon 2026
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="FlowAI Backend",
    description="Intelligent Business Assistant API — FlowZint AI Hackathon 2026",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # In production, replace with your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from .routes import chat, analytics
app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])


@app.get("/")
def root():
    return {
        "message": "FlowAI Backend Running 🚀",
        "version": "1.0.0",
        "endpoints": {
            "chat": "/chat/",
            "analytics": "/analytics/",
            "docs": "/docs"
        }
    }


@app.get("/health")
def health():
    return {"status": "ok"}