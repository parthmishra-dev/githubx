class RegistryService {
  async manageImages(repositoryId) {
    // Stub for registry image listing
    return [
      `registry.example.com/repo-${repositoryId}:latest`,
      `registry.example.com/repo-${repositoryId}:v1.0.1`
    ];
  }
}

module.exports = new RegistryService();
