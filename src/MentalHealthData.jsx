import { useEffect, useState } from "react";
import Papa from "papaparse";
import { Link } from "react-router-dom";
import "./CSV.css";

export default function MentalHealthData() {
  const [mentalHealth, setMentalHealth] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mentalHealthStats, setMentalHealthStats] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load Mental Health Data
        const mentalHealthRes = await fetch("/data/Mental_Health_Care_in_the_Last_4_Weeks.csv");
        const mentalHealthText = await mentalHealthRes.text();
        const mentalHealthParsed = Papa.parse(mentalHealthText, {
          header: true,
          skipEmptyLines: true,
        });
        const mentalHealthData = mentalHealthParsed.data.filter(row => row.Value && row.Value !== "");
        setMentalHealth(mentalHealthData);

        // Calculate Mental Health Stats
        const validValues = mentalHealthData
          .map(row => parseFloat(row.Value))
          .filter(val => !isNaN(val));
        if (validValues.length > 0) {
          setMentalHealthStats({
            total: mentalHealthData.length,
            avgValue: (validValues.reduce((a, b) => a + b, 0) / validValues.length).toFixed(2),
            minValue: Math.min(...validValues).toFixed(2),
            maxValue: Math.max(...validValues).toFixed(2),
          });
        }

        setLoading(false);
      } catch (err) {
        setError("Failed to load data from data.gov");
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading data from data.gov...</p>
      </div>
    );
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="data-container">
      <div style={{ marginBottom: "2rem", textAlign: "center" }}>
        <Link to="/" style={{ 
          color: "#646cff", 
          textDecoration: "none", 
          fontSize: "1.1em",
          display: "inline-block",
          padding: "0.5rem 1rem",
          borderRadius: "8px",
          border: "1px solid rgba(100, 108, 255, 0.3)",
          transition: "all 0.2s"
        }} onMouseEnter={(e) => {
          e.target.style.background = "rgba(100, 108, 255, 0.1)";
        }} onMouseLeave={(e) => {
          e.target.style.background = "transparent";
        }}>
          ← Back to Home
        </Link>
      </div>
      
      <section className="data-section">
        <div className="section-header">
          <h2>Mental Health Care in the Last 4 Weeks</h2>
          <p className="data-source">Source: <a href="https://data.gov" target="_blank" rel="noopener noreferrer">data.gov</a></p>
        </div>
        
        {mentalHealthStats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Records</div>
              <div className="stat-value">{mentalHealthStats.total.toLocaleString()}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Average Value (%)</div>
              <div className="stat-value">{mentalHealthStats.avgValue}%</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Min Value</div>
              <div className="stat-value">{mentalHealthStats.minValue}%</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Max Value</div>
              <div className="stat-value">{mentalHealthStats.maxValue}%</div>
            </div>
          </div>
        )}

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Indicator</th>
                <th>Group</th>
                <th>State</th>
                <th>Subgroup</th>
                <th>Time Period</th>
                <th>Value (%)</th>
              </tr>
            </thead>
            <tbody>
              {mentalHealth.slice(0, 50).map((row, idx) => (
                <tr key={idx}>
                  <td>{row.Indicator || "N/A"}</td>
                  <td>{row.Group || "N/A"}</td>
                  <td>{row.State || "N/A"}</td>
                  <td>{row.Subgroup || "N/A"}</td>
                  <td>{row["Time Period Label"] || "N/A"}</td>
                  <td className="value-cell">{row.Value || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {mentalHealth.length > 50 && (
            <p className="table-note">Showing first 50 of {mentalHealth.length.toLocaleString()} records</p>
          )}
        </div>
      </section>
    </div>
  );
}
