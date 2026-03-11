#!/usr/bin/env node
/**
 * Comprehensive Backend Test Suite
 * Tests all API endpoints and integrations
 */

const axios = require("axios");

const BASE_URL = "http://localhost:5001";
const tests = [];

async function test(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}`);
    tests.push({ name, passed: true });
  } catch (error) {
    console.log(`❌ ${name}`);
    console.log(`   Error: ${error.message}`);
    tests.push({ name, passed: false, error: error.message });
  }
}

async function runTests() {
  console.log("\n========================================");
  console.log("Backend API Test Suite");
  console.log("========================================\n");

  // Test 1: Health Check
  await test("GET /api/health returns 200", async () => {
    const response = await axios.get(`${BASE_URL}/api/health`);
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.status) throw new Error("Missing status field");
  });

  // Test 2: Get Sessions (empty)
  await test("GET /api/session returns empty list", async () => {
    const response = await axios.get(`${BASE_URL}/api/session`);
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.count !== 0) throw new Error("Expected 0 sessions");
  });

  // Test 3: Invalid session query with valid ObjectId format
  await test("GET /api/session/:id returns 404 for valid but non-existent ID", async () => {
    try {
      await axios.get(`${BASE_URL}/api/session/507f1f77bcf86cd799439011`);
      throw new Error("Should have thrown 404");
    } catch (error) {
      if (error.response?.status !== 404) {
        throw new Error(`Expected 404, got ${error.response?.status}`);
      }
    }
  });

  // Test 4: Ask question without session
  await test("POST /api/ai/ask returns 404 for invalid session", async () => {
    try {
      await axios.post(`${BASE_URL}/api/ai/ask`, {
        sessionId: "507f1f77bcf86cd799439011",
        question: "Test question?"
      });
      throw new Error("Should have thrown 404");
    } catch (error) {
      if (error.response?.status !== 404) {
        throw new Error(`Expected 404, got ${error.response?.status}`);
      }
    }
  });

  // Test 5: Missing required fields in ask
  await test("POST /api/ai/ask returns 400 without required fields", async () => {
    try {
      await axios.post(`${BASE_URL}/api/ai/ask`, {});
      throw new Error("Should have thrown 400");
    } catch (error) {
      if (error.response?.status !== 400) {
        throw new Error(`Expected 400, got ${error.response?.status}`);
      }
    }
  });

  // Test 7: CORS headers present
  await test("CORS headers are present in responses", async () => {
    const response = await axios.get(`${BASE_URL}/api/health`);
    if (!response.headers["access-control-allow-origin"]) {
      throw new Error("Missing CORS headers");
    }
  });

  // Summary
  console.log("\n========================================");
  const passed = tests.filter(t => t.passed).length;
  const total = tests.length;
  console.log(`Tests Passed: ${passed}/${total}`);
  console.log("========================================\n");

  if (passed === total) {
    console.log("🎉 All tests passed!");
    process.exit(0);
  } else {
    console.log("⚠️  Some tests failed");
    process.exit(1);
  }
}

runTests().catch(error => {
  console.error("Test suite error:", error);
  process.exit(1);
});
