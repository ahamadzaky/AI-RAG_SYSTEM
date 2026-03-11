#!/usr/bin/env node
/**
 * Direct Gemini API Test
 */

const axios = require("axios");

async function testGeminiDirect() {
  const apiKey = "AIzaSyCgRfUYq5476Po0X21Qt0wvb5vW2OpLzR0";
  const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  console.log("\n========================================");
  console.log("Testing Gemini 2.5 Flash API Direct");
  console.log("========================================\n");

  try {
    console.log("🚀 Sending request...\n");

    const response = await axios.post(
      url,
      {
        contents: [
          {
            parts: [
              {
                text: "What is the capital of France?",
              },
            ],
          },
        ],
      },
      { timeout: 30000 }
    );

    console.log("✅ SUCCESS!\n");

    const answer = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    console.log("Response:", answer);
    console.log("\n========================================");
    console.log("✅ Gemini API is working!");
    console.log("========================================\n");
  } catch (error) {
    console.log("❌ ERROR!\n");
    console.log("Status:", error.response?.status);
    console.log("Error:", error.response?.data?.error?.message || error.message);
    console.log("\nFull error:");
    console.log(JSON.stringify(error.response?.data, null, 2));
  }
}

testGeminiDirect();
