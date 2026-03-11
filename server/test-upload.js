#!/usr/bin/env node
/**
 * Simple Upload Test
 */

const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

async function test() {
  try {
    // Create a dummy audio file
    const dummyAudioPath = path.join(process.cwd(), "test_audio.wav");
    const dummyAudio = Buffer.from([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45,
      0x66, 0x6d, 0x74, 0x20, 0x10, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00,
      0x44, 0xac, 0x00, 0x00, 0x10, 0xb1, 0x02, 0x00, 0x02, 0x00, 0x10, 0x00,
      0x64, 0x61, 0x74, 0x61, 0x00, 0x00, 0x00, 0x00,
    ]);

    fs.writeFileSync(dummyAudioPath, dummyAudio);
    console.log("✅ Created test audio file");

    // Create form
    const form = new FormData();
    form.append("audio", fs.createReadStream(dummyAudioPath));
    form.append("patientName", "Test Patient");

    console.log("🚀 Uploading file...");
    const response = await axios.post("http://localhost:5001/api/session/upload", form, {
      headers: form.getHeaders(),
    });

    console.log("✅ Response received");
    console.log("Status Code:", response.status);
    console.log("Response Data:");
    console.log(JSON.stringify(response.data, null, 2));

    if (response.data.session && (response.data.session._id || response.data.session.id)) {
      const sessionId = response.data.session._id || response.data.session.id;
      console.log("\n✅ SUCCESS: Session ID:", sessionId);
    } else {
      console.log("\n❌ ERROR: No session ID in response");
    }

    // Clean up
    fs.unlinkSync(dummyAudioPath);
  } catch (error) {
    console.error("Error:", error.message);
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
    }
    process.exit(1);
  }
}

test();
