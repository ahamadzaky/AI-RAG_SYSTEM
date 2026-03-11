/**
 * Chunking Service
 * Splits transcript into smaller chunks with optional overlap
 */

/**
 * Split text into chunks
 * @param {string} text - Full text to chunk
 * @param {number} chunkSize - Characters per chunk
 * @param {number} overlap - Characters to overlap between chunks
 * @returns {Array<string>} - Array of chunks
 */
exports.chunkText = (text, chunkSize = 500, overlap = 100) => {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = start + chunkSize;

    // Don't cut in the middle of a sentence if possible
    if (end < text.length) {
      const lastPeriod = text.lastIndexOf(".", end);
      const lastSpace = text.lastIndexOf(" ", end);

      if (lastPeriod > start + chunkSize * 0.7) {
        end = lastPeriod + 1;
      } else if (lastSpace > start) {
        end = lastSpace;
      }
    }

    chunks.push(text.substring(start, end).trim());

    // Move start position for next chunk
    start = end - overlap;
  }

  return chunks;
};

/**
 * Split by sentences (alternative chunking strategy)
 * @param {string} text - Full text to chunk
 * @param {number} sentencesPerChunk - Number of sentences per chunk
 * @returns {Array<string>} - Array of chunks
 */
exports.chunkBySentences = (text, sentencesPerChunk = 5) => {
  // Simple sentence splitting (could be improved with better NLP)
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks = [];

  for (let i = 0; i < sentences.length; i += sentencesPerChunk) {
    const chunk = sentences.slice(i, i + sentencesPerChunk).join(" ");
    chunks.push(chunk.trim());
  }

  return chunks;
};

/**
 * Validate chunk content
 * @param {string} chunk - Chunk text
 * @returns {boolean} - Whether chunk is valid
 */
exports.isValidChunk = (chunk) => {
  return chunk && chunk.trim().length > 10; // Minimum 10 characters
};
