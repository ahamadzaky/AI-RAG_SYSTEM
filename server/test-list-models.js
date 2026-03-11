#!/usr/bin/env node
/**
 * List Available Gemini Models
 */

const axios = require("axios");

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY || "AIzaSyCgRfUYq5476Po0X21Qt0wvb5vW2OpLzR0";
  const url = `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`;

  console.log("\n========================================");
  console.log("Listing Available Gemini Models");
  console.log("========================================\n");

  try {
    console.log("🚀 Fetching available models...\n");

    const response = await axios.get(url, { timeout: 10000 });

    console.log("✅ Successfully fetched available models!\n");

    const models = response.data.models || [];
    console.log(`Found ${models.length} models:\n`);

    models.forEach((model, index) => {
      console.log(`${index + 1}. ${model.name}`);
      console.log(`   Display: ${model.displayName}`);
      if (model.description) {
        console.log(`   Description: ${model.description.substring(0, 80)}...`);
      }
      console.log();
    });

    // Test with the first available model
    if (models.length > 0) {
      const modelName = models[0].name;
      console.log("\n========================================");
      console.log(`Testing with model: ${modelName}`);
      console.log("========================================\n");

      await testModel(modelName, apiKey);
    }
  } catch (error) {
    console.log("❌ Error fetching models:\n");
    console.log(`Status: ${error.response?.status}`);
    console.log(`Error: ${error.response?.data?.error?.message || error.message}\n`);

    if (error.response?.status === 401) {
      console.log("❌ API Key is INVALID or REVOKED\n");
    }
  }
}

async function testModel(modelName, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1/${modelName}:generateContent?key=${apiKey}`;

  try {
    console.log(`🚀 Sending test request to ${modelName}...\n`);

    const response = await axios.post(
      url,
      {
        contents: [
          {
            parts: [
              {
                text: "Hello! This is a test from the AI RAG system. Please respond briefly.",
              },
            ],
          },
        ],
      },
      { timeout: 10000 }
    );

    console.log("✅ Model is working!\n");
    const answer = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    console.log("Response:");
    console.log(answer);
  } catch (error) {
    console.log("❌ Model test failed:\n");
    console.log(`Status: ${error.response?.status}`);
    console.log(`Error: ${error.response?.data?.error?.message || error.message}`);
  }
}

listModels();
