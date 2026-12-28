const Container = require("../models/container.model");
const realtimeService = require("./realtime.service");

class ContainerService {
  async buildContainer(repositoryId) {
    const mockImageName = `registry.example.com/repo-${repositoryId}:latest`;
    
    // Initialize record
    const container = await Container.create({
      repository: repositoryId,
      image: mockImageName,
      status: "BUILDING"
    });

    realtimeService.io?.emit("container-build-started", { containerId: container._id });

    // Mock Docker build delay logic
    container.status = "READY";
    await container.save();

    realtimeService.io?.emit("container-build-completed", { containerId: container._id, image: mockImageName });
    return container;
  }

  async deployContainer(containerId) {
    const container = await Container.findById(containerId);
    if (!container) throw new Error("Container not found");

    container.status = "DEPLOYED";
    await container.save();

    return container;
  }
}

module.exports = new ContainerService();
