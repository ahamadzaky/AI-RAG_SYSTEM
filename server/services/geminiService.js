/**
 * Gemini Service
 * Integrates with Google Gemini API for AI responses
 */

const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent";

/**
 * Send prompt to Gemini API
 * @param {string} prompt - The prompt to send
 * @returns {Promise<string>} - AI response
 */
exports.askGemini = async (prompt) => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable not set");
    }

    console.log("🤖 Sending prompt to Gemini API...");

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      }
    );

    // Extract text from response
    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("Invalid response from Gemini API");
    }

    return text;
  } catch (error) {
    console.error("Gemini API error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Build RAG prompt with context
 * @param {string} question - User question
 * @param {Array<string>} contextChunks - Retrieved context chunks
 * @returns {string} - Formatted prompt
 */
exports.buildRAGPrompt = (question, contextChunks) => {
  const contextText = contextChunks
    .map((chunk, i) => `[Context ${i + 1}]\n${chunk}`)
    .join("\n\n");

  const prompt = `You are a mental health assistant. You have access to therapy session transcripts.

Use the following context from therapy sessions to answer the user's question. Be empathetic, supportive, and professional.

CONTEXT FROM SESSIONS:
${contextText}

USER QUESTION:
${question}

ANSWER:`;

  return prompt;
};

/**
 * Complete AI response pipeline
 * @param {string} question - User question
 * @param {Array<string>} contextChunks - Retrieved chunks
 * @returns {Promise<string>} - AI answer
 */
exports.getAIResponse = async (question, contextChunks) => {
  try {
    const prompt = exports.buildRAGPrompt(question, contextChunks);
    const answer = await exports.askGemini(prompt);
    return answer;
  } catch (error) {
    console.error("Error getting AI response:", error);
    throw error;
  }
};
