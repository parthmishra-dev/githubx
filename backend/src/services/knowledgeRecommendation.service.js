class KnowledgeRecommendationService {
  async generateRecommendations(repositoryId) {
    return [
      "Repository lacks an 'OWNS' relationship for the 'BillingService' node. Assign an owner.",
      "Expand documentation on 'AuthenticationService' to increase Knowledge Coverage."
    ];
  }
}

module.exports = new KnowledgeRecommendationService();
