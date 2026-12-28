const Evidence = require("../models/evidence.model");
const realtimeService = require("./realtime.service");
const mongoose = require("mongoose");

class EvidenceCollectionService {
  async getEvidenceReports() {
    let evidence = await Evidence.find().populate("framework");
    if (evidence.length === 0) {
      // Mocking auto-collected evidence
      evidence = [
        await Evidence.create({
          framework: new mongoose.Types.ObjectId(), // Stub
          control: new mongoose.Types.ObjectId(), // Stub
          evidenceType: "SYSTEM_STATE",
          fileReference: "s3://compliance-vault/ev-2026/db-encryption-status.json"
        })
      ];
      realtimeService.io?.emit("evidence-collected", { evidenceId: evidence[0]._id });
    }
    return evidence;
  }
}

module.exports = new EvidenceCollectionService();
