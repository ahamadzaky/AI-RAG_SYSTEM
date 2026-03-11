const Chunk = require("../models/Chunk");
const Session = require("../models/Session");
const vectorSearchService = require("../services/vectorSearchService");
const geminiService = require("../services/geminiService");

/**
 * Ask AI question with RAG
 */
exports.askQuestion = async (req, res) => {
  try {
    const { sessionId, question, topK = 3 } = req.body;

    if (!sessionId || !question) {
      return res
        .status(400)
        .json({ error: "sessionId and question are required" });
    }

    // Validate MongoDB ObjectId
    if (!sessionId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    // Check if session exists
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    if (!session.isTranscribed) {
      return res.status(400).json({ error: "Session has not been transcribed yet" });
    }

    if (!session.embeddingsGenerated) {
      return res.status(400).json({ error: "Embeddings not yet generated for this session" });
    }

    console.log(
      `🤖 Processing question: "${question}" for session ${sessionId}`
    );

    // Step 1: Search for similar chunks using RAG
    const relevantChunks = await vectorSearchService.searchSimilarChunks(
      question,
      sessionId,
      topK
    );

    if (relevantChunks.length === 0) {
      return res.status(400).json({
        error: "No relevant context found in session transcript",
      });
    }

    // Step 2: Extract chunk texts for context
    const contextChunks = relevantChunks.map((chunk) => chunk.chunkText);

    console.log(`✅ Found ${relevantChunks.length} relevant chunks`);

    // Step 3: Get AI response from Gemini using context
    const aiResponse = await geminiService.getAIResponse(question, contextChunks);

    res.json({
      sessionId,
      question,
      answer: aiResponse,
      relevantChunks: relevantChunks.map((chunk) => ({
        index: chunk.chunkIndex,
        text: chunk.chunkText,
        similarity: chunk.similarity.toFixed(3),
      })),
      context: contextChunks,
    });
  } catch (error) {
    console.error("Error in askQuestion:", error);
    res.status(500).json({ error: error.message || "Failed to process question" });
  }
};

/**
 * Get embedding status for a session
 */
exports.getEmbeddings = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const chunks = await Chunk.find({ sessionId }).select(
      "chunkIndex chunkText embeddingGenerated"
    );

    const session = await Session.findById(sessionId);

    res.json({
      sessionId,
      totalChunks: chunks.length,
      embeddingsGenerated: session.embeddingsGenerated,
      chunks: chunks.map((c) => ({
        index: c.chunkIndex,
        text: c.chunkText.substring(0, 50) + "...",
        hasEmbedding: c.embeddingGenerated,
      })),
    });
  } catch (error) {
    console.error("Error fetching embeddings:", error);
    res.status(500).json({ error: "Failed to fetch embeddings" });
  }
};
