#!/usr/bin/env node
/**
 * Complete RAG Workflow Demo
 * Demonstrates: Upload → Inject Transcript → Chunk → Embed → Ask Question
 */

const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

const BASE_URL = "http://localhost:5001";

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runDemo() {
  console.log("\n========================================");
  console.log("🚀 Complete RAG Workflow Demo");
  console.log("========================================\n");

  try {
    // Step 1: Upload Audio
    console.log("📤 Step 1: Uploading audio file...");
    const dummyAudioPath = path.join(process.cwd(), "demo_audio.wav");
    const dummyAudio = Buffer.from([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45,
      0x66, 0x6d, 0x74, 0x20, 0x10, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00,
      0x44, 0xac, 0x00, 0x00, 0x10, 0xb1, 0x02, 0x00, 0x02, 0x00, 0x10, 0x00,
      0x64, 0x61, 0x74, 0x61, 0x00, 0x00, 0x00, 0x00,
    ]);

    fs.writeFileSync(dummyAudioPath, dummyAudio);

    const form = new FormData();
    form.append("audio", fs.createReadStream(dummyAudioPath));
    form.append("patientName", "John Doe");

    const uploadRes = await axios.post(`${BASE_URL}/api/session/upload`, form, {
      headers: form.getHeaders(),
    });

    const sessionId = uploadRes.data.session._id || uploadRes.data.session.id;
    console.log(`✅ Session created: ${sessionId}\n`);

    fs.unlinkSync(dummyAudioPath);

    // Step 2: Inject Transcript (simulating Whisper)
    console.log("📝 Step 2: Injecting transcript (simulating Whisper)...");
    const transcript = `Patient: I've been experiencing anxiety and stress lately.
Therapist: Can you tell me when this started?
Patient: About three months ago. It started after I changed jobs.
Therapist: How has it been affecting you?
Patient: I can't sleep well. I wake up around 3 AM worrying about work.
Therapist: And during the day?
Patient: I have difficulty concentrating. I feel tense all the time.
Therapist: Have you tried any relaxation techniques?
Patient: I tried meditation but I'm not consistent with it.
Therapist: Physical activity can also help. Have you been exercising?
Patient: Not much. I've been too anxious to go to the gym.
Therapist: Let's work on a plan to gradually reintroduce these activities.
Patient: That sounds good. I want to feel better.
Therapist: We can also explore cognitive techniques to manage the worry.
Patient: Yes, I'm open to learning new strategies.`;

    const injectRes = await axios.post(`${BASE_URL}/api/session/${sessionId}/inject-transcript`, {
      transcript,
    });

    console.log(`✅ Transcript injected (${injectRes.data.transcriptLength} characters)\n`);

    // Step 3: Chunk the Transcript
    console.log("🔀 Step 3: Chunking transcript...");
    const chunkRes = await axios.post(`${BASE_URL}/api/session/${sessionId}/chunk`, {
      chunkSize: 150,
      overlap: 30,
    });

    console.log(`✅ Created ${chunkRes.data.chunksCreated} chunks\n`);

    // Step 4: Generate Embeddings
    console.log("📊 Step 4: Generating embeddings...");
    const embedRes = await axios.post(`${BASE_URL}/api/session/${sessionId}/embed`);

    console.log(`✅ Generated embeddings (${embedRes.data.embeddingDimension} dimensions)\n`);

    // Step 5: Ask Questions with RAG
    console.log("🤖 Step 5: Asking questions with RAG + Gemini...\n");

    const questions = [
      "What issues did the patient mention?",
      "When did the patient's anxiety start?",
      "What sleep problems was the patient experiencing?",
      "What strategies were discussed to help?",
    ];

    for (const question of questions) {
      console.log(`❓ Question: "${question}"`);

      try {
        const askRes = await axios.post(`${BASE_URL}/api/ai/ask`, {
          sessionId,
          question,
        });

        console.log(`📌 Relevant chunks found: ${askRes.data.relevantChunks.length}`);
        console.log(`💬 Answer: ${askRes.data.answer.substring(0, 150)}...`);
        console.log(`Similarity scores: ${askRes.data.relevantChunks.map((c) => c.similarity).join(", ")}\n`);
      } catch (error) {
        if (error.response?.status === 400 && error.response.data.error.includes("API Key")) {
          console.log(`⚠️  Skipping: Gemini API key not configured`);
          console.log(`   To enable: Set GEMINI_API_KEY in .env file\n`);
        } else {
          console.log(`❌ Error: ${error.response?.data?.error || error.message}\n`);
        }
      }
    }

    // Step 6: Show session details
    console.log("📋 Step 6: Session Details");
    const sessionDetailsRes = await axios.get(`${BASE_URL}/api/session/${sessionId}`);
    const session = sessionDetailsRes.data.session;

    console.log(`  Session ID: ${session._id}`);
    console.log(`  Patient Name: ${session.patientName}`);
    console.log(`  Is Transcribed: ${session.isTranscribed}`);
    console.log(`  Chunks Count: ${session.chunksCount}`);
    console.log(`  Embeddings Generated: ${session.embeddingsGenerated}`);
    console.log(`  Audio File: ${path.basename(session.audioFile)}\n`);

    // Cleanup
    console.log("🧹 Cleaning up...");
    await axios.delete(`${BASE_URL}/api/session/${sessionId}`);
    console.log("✅ Session deleted\n");

    console.log("✅ ===== DEMO COMPLETE =====\n");
  } catch (error) {
    console.error("\n❌ Error during demo:", error.message);
    if (error.response?.data?.error) {
      console.error("Response:", error.response.data.error);
    }
    process.exit(1);
  }
}

runDemo();
