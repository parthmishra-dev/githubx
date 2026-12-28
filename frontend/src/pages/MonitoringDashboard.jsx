import React, { useState, useEffect } from "react";
import Navbar from "../components/common/Navbar";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { getMetrics, getLogs, getAlerts } from "../api/observability.api";
import "../styles/monitoring.css";

const MonitoringDashboard = () => {
  const [metrics, setMetrics] = useState({ timeseries: [], api: null });
  const [logs, setLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Log Filters
  const [logFilterLevel, setLogFilterLevel] = useState("ALL");
  const [logSearchQuery, setLogSearchQuery] = useState("");

  useEffect(() => {
    let isInitialLoad = true;
    const fetchObservabilityData = async () => {
      try {
        if (isInitialLoad) setLoading(true);
        const [metricsRes, logsRes, alertsRes] = await Promise.all([
          getMetrics(),
          getLogs(),
          getAlerts()
        ]);
        
        const mData = metricsRes.data.data || metricsRes.data;
        const lData = logsRes.data.data || logsRes.data;
        const aData = alertsRes.data.data || alertsRes.data;

        setMetrics(mData.metrics || { timeseries: [], api: null });
        setLogs(lData.logs || []);
        setAlerts(aData.alerts || []);
      } catch (error) {
        console.error("Failed to load observability data", error);
      } finally {
        if (isInitialLoad) {
          setLoading(false);
          isInitialLoad = false;
        }
      }
    };

    fetchObservabilityData();
    const interval = setInterval(fetchObservabilityData, 3000); // Poll every 3s
    return () => clearInterval(interval);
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

  return (
    <>
      <Navbar />
      <div className="monitoring-dashboard" style={{ marginTop: "80px" }}>
        <div className="monitoring-header">
          <h1>Observability & Monitoring</h1>
          <p>Real-time insights into platform performance and health.</p>
        </div>

        <div className="monitoring-grid">
          {/* Real API Metrics */}
          {metrics.api && (
            <div className="monitoring-card" style={{ gridColumn: "1 / -1", display: 'flex', justifyContent: 'space-around', backgroundColor: 'var(--bg-secondary)' }}>
              <div style={{ textAlign: 'center' }}>
                <h3 className="muted">Total Requests</h3>
                <div style={{ fontSize: '2rem', color: 'var(--primary)' }}>{metrics.api.totalRequests}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <h3 className="muted">Avg Response Time</h3>
                <div style={{ fontSize: '2rem', color: '#2ea043' }}>{metrics.api.avgResponseTime}ms</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <h3 className="muted">Errors</h3>
                <div style={{ fontSize: '2rem', color: 'var(--danger)' }}>{metrics.api.failedRequests}</div>
              </div>
            </div>
          )}

          {/* Metrics - CPU */}
          <div className="monitoring-card">
            <h2>CPU Utilization (24h)</h2>
            <div className="metrics-chart-area">
              {metrics.timeseries && metrics.timeseries.map((m, idx) => (
                <div 
                  key={idx} 
                  className="chart-bar" 
                  style={{ height: `${m.cpu}%`, backgroundColor: m.cpu > 80 ? 'var(--danger)' : 'var(--success)' }}
                  title={`${m.cpu}% at ${new Date(m.timestamp).toLocaleTimeString()}`}
                ></div>
              ))}
            </div>
          </div>

          {/* Metrics - Memory */}
          <div className="monitoring-card">
            <h2>Memory Utilization (24h)</h2>
            <div className="metrics-chart-area">
              {metrics.timeseries && metrics.timeseries.map((m, idx) => (
                <div 
                  key={idx} 
                  className="chart-bar" 
                  style={{ height: `${m.memory}%`, backgroundColor: 'var(--primary)' }}
                  title={`${m.memory}% at ${new Date(m.timestamp).toLocaleTimeString()}`}
                ></div>
              ))}
            </div>
          </div>

          {/* Active Alerts */}
          <div className="monitoring-card">
            <h2>Active Alerts ({alerts.length})</h2>
            <div className="alert-list">
              {alerts.length === 0 ? (
                <p style={{ color: "#8b949e" }}>No active alerts.</p>
              ) : (
                alerts.map((alert) => (
                  <div key={alert._id} className={`alert-item ${alert.severity.toLowerCase()}`}>
                    <div className="alert-title">[{alert.severity}] {alert.alertType} - {alert.service}</div>
                    <div className="alert-desc">{alert.description}</div>
                    <div className="alert-desc" style={{ marginTop: '4px' }}>
                      {new Date(alert.triggeredAt).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Live Logs */}
        <div className="monitoring-card" style={{ marginBottom: "40px" }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ margin: 0 }}>Live Log Stream</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                placeholder="Search logs..." 
                className="input" 
                value={logSearchQuery}
                onChange={(e) => setLogSearchQuery(e.target.value)}
                style={{ width: '250px' }}
              />
              <select className="input" value={logFilterLevel} onChange={(e) => setLogFilterLevel(e.target.value)}>
                <option value="ALL">All Levels</option>
                <option value="INFO">INFO</option>
                <option value="WARN">WARN</option>
                <option value="ERROR">ERROR</option>
              </select>
            </div>
          </div>
          <div className="log-window">
            {logs
              .filter(log => logFilterLevel === "ALL" || log.level === logFilterLevel)
              .filter(log => log.message.toLowerCase().includes(logSearchQuery.toLowerCase()) || log.service.toLowerCase().includes(logSearchQuery.toLowerCase()))
              .length === 0 ? (
              <p>No logs match the criteria.</p>
            ) : (
              logs
                .filter(log => logFilterLevel === "ALL" || log.level === logFilterLevel)
                .filter(log => log.message.toLowerCase().includes(logSearchQuery.toLowerCase()) || log.service.toLowerCase().includes(logSearchQuery.toLowerCase()))
                .map((log) => (
                <div key={log._id} className="log-entry">
                  <span className="log-time">{new Date(log.timestamp).toLocaleString()}</span>
                  <span className={`log-level ${log.level.toLowerCase()}`}>[{log.level}]</span>
                  <span className="log-message"><strong>[{log.service}]</strong> {log.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default MonitoringDashboard;
