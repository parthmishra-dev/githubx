const ProjectForecast = require("../models/projectForecast.model");

class ForecastingService {
  async forecastProjectCompletion(projectId, velocityData, totalRemainingPoints = 200) {
    // Basic math mock: totalPoints / velocity * sprintLength
    const sprintsRequired = Math.ceil(totalRemainingPoints / (velocityData.averageVelocity || 40));
    const estimatedCompletion = new Date();
    estimatedCompletion.setDate(estimatedCompletion.getDate() + (sprintsRequired * 14)); // 2-week sprints

    const forecast = await ProjectForecast.create({
      project: projectId,
      forecastType: "project",
      estimatedCompletion,
      confidenceScore: velocityData.confidence || 80,
      riskFactors: ["Dependency on external vendor API may delay milestone 2."]
    });
    
    return forecast;
  }
}

module.exports = new ForecastingService();
