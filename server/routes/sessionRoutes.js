const express = require("express");
const multer = require("multer");
const path = require("path");
const sessionController = require("../controllers/sessionController");

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "session-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    // Accept audio files only
    const filetypes = /mp3|wav|m4a|flac|ogg/;
    const mimetype = /audio/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mime = mimetype.test(file.mimetype);

    if (mime && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only audio files are allowed"));
    }
  },
  limits: { fileSize: 104857600 }, // 100MB max
});

// Routes
router.post("/upload", upload.single("audio"), sessionController.uploadSession);

router.get("/", sessionController.getSessions);

router.get("/:id", sessionController.getSession);

router.get("/:id/transcript", sessionController.getTranscript);

router.post("/:id/transcribe", sessionController.transcribeSession);

router.post("/:id/chunk", sessionController.chunkSession);

router.post("/:id/embed", sessionController.embedSession);

router.post("/:id/inject-transcript", sessionController.injectTranscript);

router.delete("/:id", sessionController.deleteSession);

module.exports = router;
