/**
 * Embedding Service
 * Generates embeddings for text chunks using Sentence Transformers
 */

const { spawn } = require("child_process");
const path = require("path");

/**
 * Generate embedding for text using Python Sentence Transformers
 * @param {string} text - Text to generate embedding for
 * @returns {Promise<Array<number>>} - Embedding vector
 */
exports.generateEmbedding = async (text) => {
  return new Promise((resolve, reject) => {
    try {
      console.log(`📊 Generating embedding for text: ${text.substring(0, 30)}...`);

      const scriptPath = path.join(__dirname, "../scripts/generate_embeddings.py");
      const pythonProc = spawn("python", [scriptPath], { shell: true });

      let output = "";
      let errorOutput = "";

      const inputData = JSON.stringify({
        mode: "single",
        text: text,
      });

      pythonProc.stdin.write(inputData);
      pythonProc.stdin.end();

      pythonProc.stdout.on("data", (data) => {
        output += data.toString();
      });

      pythonProc.stderr.on("data", (data) => {
        errorOutput += data.toString();
      });

      pythonProc.on("close", (code) => {
        if (code === 0) {
          try {
            const result = JSON.parse(output);
            if (result.success) {
              resolve(result.embedding);
            } else {
              const errorMsg = result.error || "Unknown embedding error";
              console.error(`❌ Embedding error: ${errorMsg}`);
              reject(new Error(errorMsg));
            }
          } catch (error) {
            console.error("❌ JSON parse error:", error.message);
            reject(new Error(`Failed to parse embedding response: ${error.message}`));
          }
        } else {
          const errorMsg = errorOutput || "Python process failed";
          console.error(`❌ Python error (code ${code}):`, errorMsg);
          reject(new Error(`Embedding failed: ${errorMsg}`));
        }
      });

      pythonProc.on("error", (error) => {
        reject(error);
      });
    } catch (error) {
      console.error("Embedding generation error:", error);
      reject(error);
    }
  });
};

/**
 * Batch generate embeddings for multiple texts
 * @param {Array<string>} texts - Array of texts
 * @returns {Promise<Array<Array<number>>>} - Array of embeddings
 */
exports.generateEmbeddingsBatch = async (texts) => {
  return new Promise((resolve, reject) => {
    try {
      console.log(`📊 Generating embeddings for ${texts.length} texts`);

      const scriptPath = path.join(__dirname, "../scripts/generate_embeddings.py");
      const pythonProc = spawn("python", [scriptPath], { shell: true });

      let output = "";
      let errorOutput = "";

      const inputData = JSON.stringify({
        mode: "batch",
        texts: texts,
      });

      pythonProc.stdin.write(inputData);
      pythonProc.stdin.end();

      pythonProc.stdout.on("data", (data) => {
        output += data.toString();
      });

      pythonProc.stderr.on("data", (data) => {
        errorOutput += data.toString();
      });

      pythonProc.on("close", (code) => {
        if (code === 0) {
          try {
            const result = JSON.parse(output);
            if (result.success) {
              resolve(result.embeddings);
            } else {
              reject(new Error(result.error || "Unknown batch embedding error"));
            }
          } catch (error) {
            reject(new Error(`Failed to parse batch embeddings output: ${output}`));
          }
        } else {
          reject(new Error(`Python process failed: ${errorOutput}`));
        }
      });

      pythonProc.on("error", (error) => {
        reject(error);
      });
    } catch (error) {
      console.error("Batch embedding error:", error);
      reject(error);
    }
  });
};

/**
 * Calculate cosine similarity between two embeddings
 * @param {Array<number>} vec1 - First vector
 * @param {Array<number>} vec2 - Second vector
 * @returns {number} - Similarity score (0-1)
 */
exports.cosineSimilarity = (vec1, vec2) => {
  if (vec1.length !== vec2.length) {
    throw new Error("Vector dimensions must match");
  }

  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
    mag1 += vec1[i] * vec1[i];
    mag2 += vec2[i] * vec2[i];
  }

  mag1 = Math.sqrt(mag1);
  mag2 = Math.sqrt(mag2);

  if (mag1 === 0 || mag2 === 0) {
    return 0;
  }

  return dotProduct / (mag1 * mag2);
};
