class DependencyScannerService {
  async scanDependencies(repositoryId) {
    // In a real application, this parses package.json and checks against a CVE database
    return [
      {
        file: "package.json",
        category: "dependency",
        severity: "high",
        description: "Vulnerable version of 'lodash' detected (CVE-2020-28500).",
        risk: "Prototype pollution allowing attackers to manipulate objects and bypass logic.",
        recommendation: "Upgrade 'lodash' to version 4.17.21 or higher.",
      }
    ];
  }
}

module.exports = new DependencyScannerService();
