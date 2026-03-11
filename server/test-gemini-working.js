#!/usr/bin/env node
/**
 * Quick Gemini API Validation Test
 * Tests core RAG workflow with Gemini
 */

const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

const BASE_URL = "http://localhost:5001";

async function runValidation() {
  console.log("\n========================================");
  console.log("✅ Gemini API Integration Test");
  console.log("========================================\n");

  try {
    // Step 1: Upload
    console.log("1️⃣  Uploading audio...");
    const dummyAudioPath = path.join(process.cwd(), "test.wav");
    const dummyAudio = Buffer.from([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45,
      0x66, 0x6d, 0x74, 0x20, 0x10, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00,
      0x44, 0xac, 0x00, 0x00, 0x10, 0xb1, 0x02, 0x00, 0x02, 0x00, 0x10, 0x00,
      0x64, 0x61, 0x74, 0x61, 0x00, 0x00, 0x00, 0x00,
    ]);
    fs.writeFileSync(dummyAudioPath, dummyAudio);

    const form = new FormData();
    form.append("audio", fs.createReadStream(dummyAudioPath));
    form.append("patientName", "Patient Test");

    const uploadRes = await axios.post(`${BASE_URL}/api/session/upload`, form, {
      headers: form.getHeaders(),
    });

    const sessionId = uploadRes.data.session._id || uploadRes.data.session.id;
    console.log("   ✅ Session created\n");
    fs.unlinkSync(dummyAudioPath);

    // Step 2: Inject transcript
    console.log("2️⃣  Injecting transcript...");
    const transcript = `Patient: I've been feeling anxious and stressed.
Therapist: When did this start?
Patient: About three months ago after my job change.
Therapist: How is it affecting you?
Patient: I can't sleep and have trouble concentrating.`;

    await axios.post(`${BASE_URL}/api/session/${sessionId}/inject-transcript`, {
      transcript,
    });
    console.log("   ✅ Transcript injected\n");

    // Step 3: Chunk
    console.log("3️⃣  Chunking transcript...");
    const chunkRes = await axios.post(
      `${BASE_URL}/api/session/${sessionId}/chunk`,
      { chunkSize: 100, overlap: 20 }
    );
    console.log(`   ✅ ${chunkRes.data.chunksCreated} chunks created\n`);

    // Step 4: Embed
    console.log("4️⃣  Generating embeddings...");
    const embedRes = await axios.post(`${BASE_URL}/api/session/${sessionId}/embed`);
    console.log(`   ✅ Embeddings generated (${embedRes.data.embeddingDimension}D)\n`);

    // Step 5: Ask question
    console.log("5️⃣  Asking AI question with RAG...");
    const askRes = await axios.post(`${BASE_URL}/api/ai/ask`, {
      sessionId,
      question: "What issues did the patient mention?",
    });

    console.log(`   ✅ Got response from Gemini\n`);
    console.log("📝 AI Response:");
    console.log(`   "${askRes.data.answer.substring(0, 100)}..."\n`);

    console.log("🔍 Relevant chunks used:");
    askRes.data.relevantChunks.forEach((chunk) => {
      console.log(`   • Chunk ${chunk.index} (similarity: ${chunk.similarity})`);
    });

    // Cleanup
    console.log("\n6️⃣  Cleaning up...");
    await axios.delete(`${BASE_URL}/api/session/${sessionId}`);
    console.log("   ✅ Session deleted\n");

    console.log("========================================");
    console.log("✅ ALL TESTS PASSED!");
    console.log("✅ Gemini API is working perfectly!");
    console.log("========================================\n");

    return true;
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    if (error.response?.data?.error) {
      console.error("Error:", error.response.data.error);
    }
    return false;
  }
}

runValidation().then((success) => {
  process.exit(success ? 0 : 1);
});
