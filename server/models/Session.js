const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: true,
    },
    audioFile: {
      type: String,
      required: true,
    },
    transcript: {
      type: String,
      default: "",
    },
    isTranscribed: {
      type: Boolean,
      default: false,
    },
    chunksCount: {
      type: Number,
      default: 0,
    },
    embeddingsGenerated: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", sessionSchema);
