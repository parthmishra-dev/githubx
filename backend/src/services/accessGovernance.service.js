class AccessGovernanceService {
  async getAccessViolations() {
    return [
      { user: "dev-temp-01", violation: "Stale active session (90+ days)" },
      { user: "service-account-ci", violation: "Excessive IAM privileges detected" }
    ];
  }
}

module.exports = new AccessGovernanceService();
