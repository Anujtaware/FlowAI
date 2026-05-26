/**
 * FlowAI — React ChatBox Component
 * Production-ready chat interface with sentiment display and conversation history
 */

import React, { useState, useRef, useEffect } from "react";
import { sendMessage } from "../../services/api";

const QUICK_PROMPTS = [
  "What are the top AI trends for 2026?",
  "Help me write a product launch email",
  "Analyze SaaS vs self-hosted pros and cons",
  "Give me 5 startup ideas using AI",
];

function SentimentBadge({ sentiment }) {
  const map = {
    Positive: { emoji: "🙂", color: "#10b981" },
    Negative: { emoji: "😡", color: "#ef4444" },
    Neutral:  { emoji: "😐", color: "#9ca3af" },
  };

  const key = Object.keys(map).find(k => sentiment.includes(k)) || "Neutral";
  const { emoji, color } = map[key];

  return (
    <span
      style={{
        fontSize: "0.7rem",
        padding: "2px 8px",
        borderRadius: "100px",
        border: `1px solid ${color}44`,
        color,
        background: `${color}15`,
        fontFamily: "monospace",
        marginTop: "4px",
        display: "inline-block",
      }}
    >
      {emoji} {sentiment}
    </span>
  );
}

function ChatBox() {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "👋 Hello! I'm FlowAI, your intelligent business assistant. How can I help you today?",
      sentiment: "Positive 🙂",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text = input) => {
    const prompt = text.trim();
    if (!prompt || loading) return;

    // Add user message immediately
    setMessages(prev => [
      ...prev,
      { role: "user", text: prompt, sentiment: null },
    ]);
    setInput("");
    setLoading(true);

    // Build history for context
    const history = messages.map(m => ({
      role: m.role === "ai" ? "assistant" : "user",
      content: m.text,
    }));

    try {
      const data = await sendMessage(prompt, history);
      setMessages(prev => [
        ...prev,
        {
          role: "ai",
          text: data.response,
          sentiment: data.sentiment,
        },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: "ai",
          text: "⚠️ Could not reach FlowAI server. Please ensure the backend is running at http://localhost:8000",
          sentiment: null,
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.avatar}>⚡</div>
          <div>
            <div style={styles.aiName}>FlowAI Assistant</div>
            <div style={styles.aiStatus}>● Online — GPT-4 Powered</div>
          </div>
        </div>
        <div style={styles.liveBadge}>LIVE</div>
      </div>

      {/* Messages */}
      <div style={styles.messages}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.msgRow,
              flexDirection: msg.role === "user" ? "row-reverse" : "row",
            }}
          >
            <div
              style={{
                ...styles.msgAvatar,
                background:
                  msg.role === "ai"
                    ? "linear-gradient(135deg, #00d4ff, #7c3aed)"
                    : "rgba(124,58,237,0.2)",
                color: msg.role === "ai" ? "white" : "#7c3aed",
              }}
            >
              {msg.role === "ai" ? "AI" : "U"}
            </div>
            <div>
              <div
                style={{
                  ...styles.bubble,
                  background:
                    msg.role === "ai"
                      ? "rgba(0,212,255,0.07)"
                      : "rgba(124,58,237,0.15)",
                  border:
                    msg.role === "ai"
                      ? "1px solid rgba(0,212,255,0.15)"
                      : "1px solid rgba(124,58,237,0.25)",
                  borderTopLeftRadius: msg.role === "ai" ? "4px" : "12px",
                  borderTopRightRadius: msg.role === "user" ? "4px" : "12px",
                }}
              >
                {msg.text}
              </div>
              {msg.sentiment && <SentimentBadge sentiment={msg.sentiment} />}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ ...styles.msgRow, flexDirection: "row" }}>
            <div
              style={{
                ...styles.msgAvatar,
                background: "linear-gradient(135deg, #00d4ff, #7c3aed)",
                color: "white",
              }}
            >
              AI
            </div>
            <div style={{ ...styles.bubble, background: "rgba(0,212,255,0.07)", border: "1px solid rgba(0,212,255,0.15)" }}>
              <span style={styles.typingDot} />
              <span style={{ ...styles.typingDot, animationDelay: "0.2s" }} />
              <span style={{ ...styles.typingDot, animationDelay: "0.4s" }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts */}
      <div style={styles.quickRow}>
        {QUICK_PROMPTS.map((p, i) => (
          <button
            key={i}
            style={styles.quickBtn}
            onClick={() => handleSend(p)}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={styles.inputRow}>
        <textarea
          ref={inputRef}
          style={styles.input}
          placeholder="Ask FlowAI anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
        />
        <button
          style={{
            ...styles.sendBtn,
            opacity: loading ? 0.5 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          onClick={() => handleSend()}
          disabled={loading}
        >
          {loading ? "..." : "Send →"}
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: "700px",
    margin: "2rem auto",
    background: "rgba(11,22,40,0.9)",
    border: "1px solid rgba(0,212,255,0.12)",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
    fontFamily: "'Sora', 'Segoe UI', sans-serif",
    color: "#f0f6ff",
  },
  header: {
    padding: "16px 24px",
    borderBottom: "1px solid rgba(0,212,255,0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "rgba(0,212,255,0.04)",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  avatar: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #00d4ff, #7c3aed)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
  },
  aiName: {
    fontWeight: "600",
    fontSize: "0.9rem",
  },
  aiStatus: {
    fontSize: "0.75rem",
    color: "#10b981",
    fontFamily: "monospace",
  },
  liveBadge: {
    padding: "4px 12px",
    background: "rgba(16,185,129,0.1)",
    border: "1px solid rgba(16,185,129,0.2)",
    borderRadius: "100px",
    fontFamily: "monospace",
    fontSize: "0.65rem",
    color: "#10b981",
    letterSpacing: "0.1em",
  },
  messages: {
    height: "380px",
    overflowY: "auto",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  msgRow: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-start",
  },
  msgAvatar: {
    width: "30px",
    height: "30px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "11px",
    fontWeight: "600",
    flexShrink: 0,
    fontFamily: "monospace",
  },
  bubble: {
    maxWidth: "75%",
    padding: "10px 14px",
    borderRadius: "12px",
    fontSize: "0.875rem",
    lineHeight: "1.65",
  },
  typingDot: {
    display: "inline-block",
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#00d4ff",
    margin: "0 2px",
    animation: "bounce 1.4s infinite",
  },
  quickRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    padding: "0 20px 12px",
  },
  quickBtn: {
    padding: "6px 12px",
    background: "transparent",
    border: "1px solid rgba(0,212,255,0.15)",
    borderRadius: "100px",
    color: "#8fa3bf",
    fontFamily: "monospace",
    fontSize: "0.68rem",
    cursor: "pointer",
  },
  inputRow: {
    padding: "14px 20px",
    borderTop: "1px solid rgba(0,212,255,0.12)",
    display: "flex",
    gap: "10px",
    alignItems: "flex-end",
  },
  input: {
    flex: 1,
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(0,212,255,0.15)",
    borderRadius: "10px",
    padding: "12px 16px",
    color: "#f0f6ff",
    fontFamily: "inherit",
    fontSize: "0.875rem",
    outline: "none",
    resize: "none",
    lineHeight: "1.5",
  },
  sendBtn: {
    padding: "12px 20px",
    background: "#00d4ff",
    border: "none",
    borderRadius: "10px",
    color: "#050a14",
    fontFamily: "monospace",
    fontSize: "0.78rem",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },
};

export default ChatBox;