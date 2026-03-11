#!/usr/bin/env node
/**
 * Test Google Gemini API Key
 */

const axios = require("axios");

async function testGeminiAPI() {
  const apiKey = process.env.GEMINI_API_KEY || "AIzaSyCgRfUYq5476Po0X21Qt0wvb5vW2OpLzR0";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`;

  console.log("\n========================================");
  console.log("Testing Google Gemini API Key");
  console.log("========================================\n");

  console.log(`🔑 API Key: ${apiKey.substring(0, 20)}...${apiKey.substring(-10)}`);
  console.log(`📍 Endpoint: ${url.substring(0, 80)}...\n`);

  try {
    console.log("🚀 Sending test request to Gemini API...\n");

    const response = await axios.post(
      url,
      {
        contents: [
          {
            parts: [
              {
                text: "Hello! This is a test. Please respond briefly.",
              },
            ],
          },
        ],
      },
      {
        timeout: 10000,
      }
    );

    console.log("✅ SUCCESS! API Key is valid!\n");
    console.log("Response Details:");
    console.log(`  Status: ${response.status}`);
    console.log(`  Model: ${response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.substring(0, 50)}...`);
    console.log(`  \n📝 Full Response:\n`);
    console.log(JSON.stringify(response.data, null, 2));

    return true;
  } catch (error) {
    console.log("❌ ERROR! API Key test failed!\n");
    console.log("Error Details:");
    console.log(`  Status Code: ${error.response?.status}`);
    console.log(`  Error: ${error.response?.data?.error?.message || error.message}\n`);

    if (error.response?.status === 400) {
      console.log("⚠️  Status 400 - Bad Request (likely invalid API key usage)");
    } else if (error.response?.status === 401) {
      console.log("⚠️  Status 401 - Unauthorized (API key is invalid or disabled)");
    } else if (error.response?.status === 403) {
      console.log("⚠️  Status 403 - Forbidden (API key doesn't have permission)");
    } else if (error.response?.status === 429) {
      console.log("⚠️  Status 429 - Rate Limited (too many requests)");
    }

    console.log("\n📋 Full Error Response:");
    console.log(JSON.stringify(error.response?.data, null, 2));

    return false;
  }
}

testGeminiAPI().then((success) => {
  if (!success) {
    console.log("\n❓ How to fix:");
    console.log("  1. Visit: https://makersuite.google.com/app/apikey");
    console.log("  2. Create a new API key or update your existing key");
    console.log("  3. Ensure Gemini API is enabled in Google Cloud Console");
    console.log("  4. Update GEMINI_API_KEY in .env file");
    console.log("  5. Restart the server\n");
  }
  process.exit(success ? 0 : 1);
});
