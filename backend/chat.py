"""
FlowAI — Chat Route
Handles AI chat with GPT-4, conversation history, and sentiment analysis
"""

from fastapi import APIRouter, HTTPException
from openai import OpenAI
from dotenv import load_dotenv
from pydantic import BaseModel
from pathlib import Path
from typing import List, Optional
import os

from ..services.sentiment import analyze_sentiment
from ..database.db import db

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(env_path)

router = APIRouter()


class Message(BaseModel):
    role: str          # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    prompt: str
    history: Optional[List[Message]] = []   # Previous messages for context
    session_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    sentiment: str
    model: str
    session_id: Optional[str]


@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="OpenAI API key is not configured. Set OPENAI_API_KEY in .env"
        )

    client = OpenAI(api_key=api_key)

    # Build message history for context-aware conversation
    messages = [
        {
            "role": "system",
            "content": (
                "You are FlowAI, an intelligent business assistant. "
                "You help with market analysis, business strategy, content creation, "
                "customer insights, and AI-powered workflows. "
                "Be concise, professional, and actionable in your responses."
            )
        }
    ]

    # Add conversation history if provided
    for msg in (request.history or []):
        messages.append({"role": msg.role, "content": msg.content})

    # Add the current user message
    messages.append({"role": "user", "content": request.prompt})

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=messages,
            max_tokens=500,
            temperature=0.7
        )
        reply = response.choices[0].message.content

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OpenAI API error: {str(e)}")

    # Analyze sentiment of user's message
    sentiment = analyze_sentiment(request.prompt)

    # Optionally persist conversation to MongoDB
    try:
        if db is not None:
            db["conversations"].insert_one({
                "session_id": request.session_id,
                "user_message": request.prompt,
                "ai_response": reply,
                "sentiment": sentiment,
                "model": "gpt-4.1-mini"
            })
    except Exception:
        pass  # DB errors should not break the chat response

    return ChatResponse(
        response=reply,
        sentiment=sentiment,
        model="gpt-4.1-mini",
        session_id=request.session_id
    )
