/**
 * FlowAI — API Service
 * Handles all communication with the FastAPI backend
 */

import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const API = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 second timeout for AI responses
});

/**
 * Send a chat message to the FlowAI backend.
 * @param {string} prompt - The user's message
 * @param {Array}  history - Previous messages [{role, content}]
 * @param {string} sessionId - Optional session identifier
 * @returns {Promise<{response: string, sentiment: string, model: string}>}
 */
export const sendMessage = async (prompt, history = [], sessionId = null) => {
  const res = await API.post("/chat/", {
    prompt,
    history,
    session_id: sessionId,
  });
  return res.data;
};

/**
 * Fetch overall conversation analytics.
 */
export const getAnalytics = async () => {
  const res = await API.get("/analytics/");
  return res.data;
};

/**
 * Fetch recent conversations.
 * @param {number} limit - Max results to return
 */
export const getRecentConversations = async (limit = 10) => {
  const res = await API.get(`/analytics/recent?limit=${limit}`);
  return res.data;
};

export default API;