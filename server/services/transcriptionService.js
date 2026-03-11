/**
 * Transcription Service using OpenAI Whisper
 * Converts audio to text using local Whisper model
 */

const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

/**
 * Transcribe audio file using Whisper
 * @param {string} audioPath - Path to audio file
 * @returns {Promise<string>} - Transcribed text
 */
exports.transcribeAudio = async (audioPath) => {
  return new Promise((resolve, reject) => {
    try {
      if (!fs.existsSync(audioPath)) {
        reject(new Error(`Audio file not found: ${audioPath}`));
        return;
      }

      console.log(`🎤 Starting transcription for: ${audioPath}`);

      // Set environment variable to handle OpenMP conflicts
      process.env.KMP_DUPLICATE_LIB_OK = "TRUE";

      // Use Whisper CLI to transcribe
      const whisper = spawn("whisper", [
        audioPath,
        "--model",
        process.env.WHISPER_MODEL || "base",
        "--output_format",
        "txt",
        "--output_dir",
        path.dirname(audioPath),
      ], {
        env: { ...process.env, KMP_DUPLICATE_LIB_OK: "TRUE" }
      });

      let transcription = "";
      let errorOutput = "";
      let completed = false;

      const timeout = setTimeout(() => {
        if (!completed) {
          whisper.kill();
          reject(new Error("Whisper transcription timeout (5 minutes exceeded)"));
        }
      }, 300000); // 5 minutes timeout

      whisper.stdout.on("data", (data) => {
        console.log(`[Whisper] ${data.toString()}`);
      });

      whisper.stderr.on("data", (data) => {
        const message = data.toString();
        console.log(`[Whisper stderr] ${message}`);
        errorOutput += message;
      });

      whisper.on("close", (code) => {
        clearTimeout(timeout);
        completed = true;

        if (code === 0) {
          // Whisper outputs a .txt file with the same base name
          const transcriptPath = audioPath.replace(/\.[^.]+$/, ".txt");

          if (fs.existsSync(transcriptPath)) {
            try {
              const transcript = fs.readFileSync(transcriptPath, "utf-8");
              // Clean up the output file
              fs.unlinkSync(transcriptPath);
              resolve(transcript.trim());
            } catch (error) {
              reject(new Error(`Failed to read transcript file: ${error.message}`));
            }
          } else {
            reject(new Error("Whisper did not generate transcript file"));
          }
        } else {
          reject(new Error(`Whisper transcription failed (code ${code}): ${errorOutput}`));
        }
      });

      whisper.on("error", (error) => {
        clearTimeout(timeout);
        completed = true;
        console.error("Whisper process error:", error);
        
        if (error.code === "ENOENT") {
          reject(
            new Error(
              "Whisper not found. Install it with: pip install openai-whisper"
            )
          );
        } else {
          reject(error);
        }
      });
    } catch (error) {
      console.error("Transcription error:", error);
      reject(error);
    }
  });
};

/**
 * Get transcription status (placeholder for async operations)
 */
exports.getTranscriptionStatus = (sessionId) => {
  return {
    sessionId,
    status: "pending",
    message: "Transcription in progress...",
  };
};
