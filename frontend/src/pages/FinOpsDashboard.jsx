import React, { useState, useEffect } from "react";
import Navbar from "../components/common/Navbar";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { getCostOverview, getBudgetStatus } from "../api/costIntelligence.api";
import "../styles/finops.css";

const FinOpsDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFinOpsData = async () => {
      try {
        setLoading(true);
        const [overviewRes, budgetRes] = await Promise.all([
          getCostOverview(),
          getBudgetStatus()
        ]);
        
        const oData = overviewRes.data.data || overviewRes.data;
        const bData = budgetRes.data.data || budgetRes.data;

        setOverview(oData.overview || null);
        setBudget(bData.budget || null);
      } catch (error) {
        console.error("Failed to load FinOps data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFinOpsData();
  }, []);

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ marginTop: "120px" }}>
          <LoadingSpinner />
        </div>
      </>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const budgetPercent = budget && overview ? Math.min(100, (overview.totalSpendMTD / budget.budgetAmount) * 100) : 0;
  
  let budgetColorClass = 'healthy';
  if (budgetPercent > 90) budgetColorClass = 'danger';
  else if (budgetPercent > 75) budgetColorClass = 'warning';

  const maxDailySpend = overview?.dailyCosts ? Math.max(...overview.dailyCosts.map(d => d.compute + d.database + d.storage + d.deployments + d.builds + d.aiUsage + d.network)) : 1000;

  return (
    <>
      <Navbar />
      <div className="finops-dashboard" style={{ marginTop: "80px" }}>
        <div className="finops-header">
          <h1>FinOps & Cost Intelligence</h1>
          <p>Monitor platform spending, budget utilization, and cost optimization opportunities.</p>
        </div>

        {overview && (
          <div className="finops-grid">
            {/* Total Spend */}
            <div className="finops-card">
              <h2>Total Spend (MTD)</h2>
              <div className="kpi-value">{formatCurrency(overview.totalSpendMTD)}</div>
              <div className="kpi-label">Month-to-date across all services</div>
            </div>

            {/* Budget Status */}
            {budget && (
              <div className="finops-card">
                <h2>Organization Budget</h2>
                <div className={`kpi-value ${budgetColorClass}`}>
                  {formatCurrency(overview.totalSpendMTD)} <span style={{fontSize: '18px', color: 'var(--text-muted)'}}>/ {formatCurrency(budget.budgetAmount)}</span>
                </div>
                <div className="budget-progress">
                  <div className={`budget-fill ${budgetColorClass}`} style={{ width: `${budgetPercent}%` }}></div>
                </div>
                <div className="kpi-label" style={{marginTop: '12px'}}>
                  {budgetPercent.toFixed(1)}% of budget utilized
                </div>
              </div>
            )}

            {/* Cost Breakdown */}
            <div className="finops-card">
              <h2>Cost Breakdown</h2>
              <div className="cost-breakdown-list">
                <div className="cost-breakdown-item">
                  <span className="service">Compute (EKS/EC2)</span>
                  <span className="amount">{formatCurrency(overview.computeCost)}</span>
                </div>
                <div className="cost-breakdown-item">
                  <span className="service">Database (RDS)</span>
                  <span className="amount">{formatCurrency(overview.databaseCost)}</span>
                </div>
                <div className="cost-breakdown-item">
                  <span className="service">Storage (S3/EBS)</span>
                  <span className="amount">{formatCurrency(overview.storageCost)}</span>
                </div>
                <div className="cost-breakdown-item">
                  <span className="service">Deployments</span>
                  <span className="amount">{formatCurrency(overview.deploymentsCost)}</span>
                </div>
                <div className="cost-breakdown-item">
                  <span className="service">CI/CD Builds</span>
                  <span className="amount">{formatCurrency(overview.buildsCost)}</span>
                </div>
                <div className="cost-breakdown-item">
                  <span className="service">AI Usage (Gemini/Copilot)</span>
                  <span className="amount">{formatCurrency(overview.aiUsageCost)}</span>
                </div>
                <div className="cost-breakdown-item">
                  <span className="service">Network & Egress</span>
                  <span className="amount">{formatCurrency(overview.networkCost)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Daily Trend Chart */}
        {overview && overview.dailyCosts && (
          <div className="finops-card" style={{ marginBottom: "40px" }}>
            <h2>14-Day Spend Trend</h2>
            <div className="trend-chart-area">
              {overview.dailyCosts.map((day, idx) => {
                const total = day.compute + day.database + day.storage + day.deployments + day.builds + day.aiUsage + day.network;
                const heightPercent = Math.min(100, (total / maxDailySpend) * 100);
                return (
                  <div 
                    key={idx} 
                    className="trend-bar" 
                    style={{ height: `${heightPercent}%` }}
                    title={`${day.date}: ${formatCurrency(total)}`}
                  ></div>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', color: 'var(--text-muted)', fontSize: '12px' }}>
              <span>14 Days Ago</span>
              <span>Today</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FinOpsDashboard;
