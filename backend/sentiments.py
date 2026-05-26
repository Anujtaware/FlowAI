"""
FlowAI — Sentiment Analysis Service
Uses TextBlob for polarity-based sentiment detection.
"""

from textblob import TextBlob


def analyze_sentiment(text: str) -> str:
    """
    Analyzes the sentiment of a given text using TextBlob polarity.

    Returns:
        "Positive 🙂" if polarity > 0.05
        "Negative 😡" if polarity < -0.05
        "Neutral 😐"  otherwise
    """
    if not text or not text.strip():
        return "Neutral 😐"

    polarity = TextBlob(text).sentiment.polarity

    if polarity > 0.05:
        return "Positive 🙂"
    elif polarity < -0.05:
        return "Negative 😡"
    else:
        return "Neutral 😐"


def analyze_sentiment_detailed(text: str) -> dict:
    """Returns detailed sentiment scores."""
    if not text or not text.strip():
        return {"label": "Neutral 😐", "polarity": 0.0, "subjectivity": 0.0}

    blob = TextBlob(text)
    polarity = blob.sentiment.polarity
    subjectivity = blob.sentiment.subjectivity

    if polarity > 0.05:
        label = "Positive 🙂"
    elif polarity < -0.05:
        label = "Negative 😡"
    else:
        label = "Neutral 😐"

    return {
        "label": label,
        "polarity": round(polarity, 3),
        "subjectivity": round(subjectivity, 3)
    }