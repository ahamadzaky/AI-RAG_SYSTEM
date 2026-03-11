const Session = require("../models/Session");
const Chunk = require("../models/Chunk");
const fs = require("fs");
const path = require("path");
const transcriptionService = require("../services/transcriptionService");
const chunkService = require("../services/chunkService");
const embeddingService = require("../services/embeddingService");

/**
 * Upload audio file and create session
 */
exports.uploadSession = async (req, res) => {
  try {
    const { patientName } = req.body;

    if (!patientName) {
      return res.status(400).json({ error: "Patient name is required" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    // Create new session document
    const session = new Session({
      patientName,
      audioFile: req.file.path,
    });

    await session.save();

    res.status(201).json({
      message: "Session created successfully",
      session: {
        id: session._id,
        patientName: session.patientName,
        audioFile: session.audioFile,
        isTranscribed: session.isTranscribed,
        createdAt: session.createdAt,
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to upload session" });
  }
};

/**
 * Get all sessions
 */
exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find().sort({ createdAt: -1 });

    res.json({
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error("Error fetching sessions:", error);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
};

/**
 * Get single session with transcript
 */
exports.getSession = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Also get associated chunks
    const chunks = await Chunk.find({ sessionId: id }).sort({ chunkIndex: 1 });

    res.json({
      session,
      chunksCount: chunks.length,
      chunks,
    });
  } catch (error) {
    console.error("Error fetching session:", error);
    res.status(500).json({ error: "Failed to fetch session" });
  }
};

/**
 * Delete session and associated files
 */
exports.deleteSession = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Delete audio file
    if (session.audioFile && fs.existsSync(session.audioFile)) {
      fs.unlinkSync(session.audioFile);
    }

    // Delete associated chunks
    await Chunk.deleteMany({ sessionId: id });

    // Delete session
    await Session.findByIdAndDelete(id);

    res.json({ message: "Session deleted successfully" });
  } catch (error) {
    console.error("Error deleting session:", error);
    res.status(500).json({ error: "Failed to delete session" });
  }
};

/**
 * Get transcripts for a session (placeholder)
 */
exports.getTranscript = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    if (!session.isTranscribed) {
      return res.status(400).json({ error: "Session not yet transcribed" });
    }

    res.json({
      sessionId: session._id,
      patientName: session.patientName,
      transcript: session.transcript,
      isTranscribed: session.isTranscribed,
    });
  } catch (error) {
    console.error("Error fetching transcript:", error);
    res.status(500).json({ error: "Failed to fetch transcript" });
  }
};

/**
 * Transcribe audio file for a session
 */
exports.transcribeSession = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    if (!session.audioFile) {
      return res.status(400).json({ error: "No audio file for this session" });
    }

    if (!fs.existsSync(session.audioFile)) {
      return res.status(400).json({ error: "Audio file not found" });
    }

    console.log(`🎤 Transcribing session ${id}...`);

    // Transcribe audio
    const transcript = await transcriptionService.transcribeAudio(session.audioFile);

    // Update session with transcript
    session.transcript = transcript;
    session.isTranscribed = true;
    await session.save();

    res.json({
      sessionId: session._id,
      patientName: session.patientName,
      transcript: transcript.substring(0, 500) + (transcript.length > 500 ? "..." : ""),
      isTranscribed: true,
      transcriptLength: transcript.length,
    });
  } catch (error) {
    console.error("Transcription error:", error);
    res.status(500).json({ error: error.message || "Failed to transcribe session" });
  }
};

/**
 * Create chunks from transcript
 */
exports.chunkSession = async (req, res) => {
  try {
    const { id } = req.params;
    const { chunkSize = 500, overlap = 100 } = req.body;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    if (!session.isTranscribed) {
      return res.status(400).json({ error: "Session not yet transcribed" });
    }

    console.log(`📄 Chunking session ${id}...`);

    // Delete existing chunks for this session
    await Chunk.deleteMany({ sessionId: id });

    // Chunk the transcript
    const chunks = chunkService.chunkText(session.transcript, chunkSize, overlap);

    // Validate chunks
    const validChunks = chunks.filter((chunk) => chunkService.isValidChunk(chunk));

    if (validChunks.length === 0) {
      return res.status(400).json({ error: "No valid chunks created from transcript" });
    }

    // Store chunks in database
    const chunkDocuments = validChunks.map((chunkText, index) => ({
      sessionId: id,
      chunkIndex: index,
      chunkText,
      embedding: [],
      embeddingGenerated: false,
    }));

    await Chunk.insertMany(chunkDocuments);

    // Update session
    session.chunksCount = validChunks.length;
    await session.save();

    res.json({
      sessionId: id,
      chunksCreated: validChunks.length,
      chunkSize,
      overlap,
      preview: validChunks.slice(0, 3).map((c) => c.substring(0, 100) + "..."),
    });
  } catch (error) {
    console.error("Chunking error:", error);
    res.status(500).json({ error: error.message || "Failed to chunk session" });
  }
};

/**
 * Inject transcript manually (for testing/demo purposes)
 */
exports.injectTranscript = async (req, res) => {
  try {
    const { id } = req.params;
    const { transcript } = req.body;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    if (!transcript) {
      return res.status(400).json({ error: "Transcript is required" });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Update session with transcript
    session.transcript = transcript;
    session.isTranscribed = true;
    await session.save();

    console.log(`📝 Manual transcript injected for session ${id}`);

    res.json({
      sessionId: session._id,
      patientName: session.patientName,
      isTranscribed: true,
      transcriptLength: transcript.length,
      message: "Transcript injected successfully (testing mode)",
    });
  } catch (error) {
    console.error("Error injecting transcript:", error);
    res.status(500).json({ error: error.message || "Failed to inject transcript" });
  }
};

/**
 * Generate embeddings for chunks
 */
exports.embedSession = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid session ID format" });
    }

    const session = await Session.findById(id);

    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    if (session.chunksCount === 0) {
      return res.status(400).json({ error: "No chunks available. Run chunking first." });
    }

    console.log(`📊 Generating embeddings for session ${id}...`);

    // Get all chunks for this session
    const chunks = await Chunk.find({ sessionId: id }).sort({ chunkIndex: 1 });

    if (chunks.length === 0) {
      return res.status(400).json({ error: "No chunks found for this session" });
    }

    // Extract chunk texts
    const chunkTexts = chunks.map((c) => c.chunkText);

    // Generate embeddings in batch
    const embeddings = await embeddingService.generateEmbeddingsBatch(chunkTexts);

    // Update chunks with embeddings
    for (let i = 0; i < chunks.length; i++) {
      chunks[i].embedding = embeddings[i];
      chunks[i].embeddingGenerated = true;
      await chunks[i].save();
    }

    // Update session
    session.embeddingsGenerated = true;
    await session.save();

    res.json({
      sessionId: id,
      embeddingsGenerated: chunks.length,
      embeddingDimension: embeddings[0].length,
      message: "Embeddings successfully generated for all chunks",
    });
  } catch (error) {
    console.error("Embedding error:", error);
    res.status(500).json({ error: error.message || "Failed to generate embeddings" });
  }
};
