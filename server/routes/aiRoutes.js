const express = require("express");
const aiController = require("../controllers/aiController");

const router = express.Router();

// Routes
router.post("/ask", aiController.askQuestion);

router.get("/embeddings/:sessionId", aiController.getEmbeddings);

module.exports = router;
