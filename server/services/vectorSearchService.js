/**
 * Vector Search Service
 * Performs similarity search on embeddings stored in MongoDB
 */

const Chunk = require("../models/Chunk");
const embeddingService = require("./embeddingService");

/**
 * Search for similar chunks using vector similarity
 * @param {string} query - User query text
 * @param {string} sessionId - Session ID to search within
 * @param {number} topK - Number of top results to return
 * @returns {Promise<Array>} - Similar chunks with scores
 */
exports.searchSimilarChunks = async (query, sessionId, topK = 3) => {
  try {
    console.log(`🔍 Searching for similar chunks in session ${sessionId}`);

    // Generate embedding for query
    const queryEmbedding = await embeddingService.generateEmbedding(query);

    // Get all chunks for this session
    const chunks = await Chunk.find({
      sessionId,
      embeddingGenerated: true,
    });

    if (chunks.length === 0) {
      throw new Error("No chunks with embeddings found for this session");
    }

    // Calculate similarity scores
    const results = chunks
      .map((chunk) => {
        const similarity = embeddingService.cosineSimilarity(
          queryEmbedding,
          chunk.embedding
        );

        return {
          chunkId: chunk._id,
          chunkIndex: chunk.chunkIndex,
          chunkText: chunk.chunkText,
          similarity,
        };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK);

    return results;
  } catch (error) {
    console.error("Vector search error:", error);
    throw error;
  }
};

/**
 * Search with filters
 * @param {string} query - Query text
 * @param {string} sessionId - Session ID
 * @param {number} topK - Number of results
 * @param {number} minSimilarity - Minimum similarity threshold
 * @returns {Promise<Array>} - Filtered results
 */
exports.searchWithThreshold = async (
  query,
  sessionId,
  topK = 5,
  minSimilarity = 0.3
) => {
  try {
    const results = await exports.searchSimilarChunks(query, sessionId, topK * 2);

    // Filter by minimum similarity
    const filtered = results.filter((r) => r.similarity >= minSimilarity);

    return filtered.slice(0, topK);
  } catch (error) {
    console.error("Threshold search error:", error);
    throw error;
  }
};

/**
 * Get all chunks for a session (no similarity search)
 * @param {string} sessionId - Session ID
 * @returns {Promise<Array>} - All chunks
 */
exports.getAllChunks = async (sessionId) => {
  try {
    const chunks = await Chunk.find({ sessionId }).sort({ chunkIndex: 1 });
    return chunks;
  } catch (error) {
    console.error("Error fetching all chunks:", error);
    throw error;
  }
};
