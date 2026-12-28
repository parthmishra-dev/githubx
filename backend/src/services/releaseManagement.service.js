const ReleasePlan = require("../models/releasePlan.model");
const ReleaseCalendar = require("../models/releaseCalendar.model");
const realtimeService = require("./realtime.service");

class ReleaseManagementService {
  async createRelease(name, version, repositories, services) {
    const release = await ReleasePlan.create({ name, version, repositories, services });
    realtimeService.io?.emit("release-created", { releaseId: release._id });
    return release;
  }

  async getRelease(releaseId) {
    const release = await ReleasePlan.findById(releaseId);
    if (!release) throw new Error("Release not found");
    return release;
  }

  async updateRelease(releaseId, updateData) {
    return await ReleasePlan.findByIdAndUpdate(releaseId, updateData, { new: true });
  }

  async scheduleRelease(releaseId, environment, scheduledTime) {
    const release = await ReleasePlan.findById(releaseId);
    if (!release) throw new Error("Release not found");

    const schedule = await ReleaseCalendar.create({
      releasePlan: releaseId,
      environment,
      scheduledTime
    });

    release.status = "SCHEDULED";
    await release.save();

    realtimeService.io?.emit("release-scheduled", { releaseId, environment, scheduledTime });
    return schedule;
  }
}

module.exports = new ReleaseManagementService();
