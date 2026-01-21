import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import "./CSV.css";

const parseNumber = (value) => {
  if (value === null || value === undefined) {
    return NaN;
  }
  const cleaned = String(value).replace(/,/g, "").trim();
  if (cleaned === "") {
    return NaN;
  }
  return Number(cleaned);
};

const buildMentalHealthChartData = (data) => {
  const stateMap = new Map();
  data.forEach((row) => {
    const state = row.State?.trim();
    const value = parseNumber(row.Value);
    if (!state || state === "United States" || Number.isNaN(value)) {
      return;
    }
    const current = stateMap.get(state) || { sum: 0, count: 0 };
    stateMap.set(state, { sum: current.sum + value, count: current.count + 1 });
  });

  return Array.from(stateMap.entries())
    .map(([state, stats]) => ({
      label: state,
      value: stats.count ? stats.sum / stats.count : 0,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
};

const buildCovidChartData = (data) => {
  const ageMap = new Map();
  data.forEach((row) => {
    const ageGroup = row["Age Group"]?.trim();
    const deaths = parseNumber(row["COVID-19 Deaths"]);
    if (!ageGroup || Number.isNaN(deaths)) {
      return;
    }
    ageMap.set(ageGroup, (ageMap.get(ageGroup) || 0) + deaths);
  });

  return Array.from(ageMap.entries())
    .map(([ageGroup, totalDeaths]) => ({ label: ageGroup, value: totalDeaths }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
};

export default function CSV() {
  const [mentalHealth, setMentalHealth] = useState([]);
  const [covidDeaths, setCovidDeaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mentalHealthStats, setMentalHealthStats] = useState(null);
  const [covidStats, setCovidStats] = useState(null);
  const [mentalHealthChart, setMentalHealthChart] = useState([]);
  const [covidChart, setCovidChart] = useState([]);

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
          .map((row) => parseNumber(row.Value))
          .filter((val) => !Number.isNaN(val));
        if (validValues.length > 0) {
          setMentalHealthStats({
            total: mentalHealthData.length,
            avgValue: (validValues.reduce((a, b) => a + b, 0) / validValues.length).toFixed(2),
            minValue: Math.min(...validValues).toFixed(2),
            maxValue: Math.max(...validValues).toFixed(2),
          });
        }
        setMentalHealthChart(buildMentalHealthChartData(mentalHealthData));

        // Load COVID Deaths Data
        const covidRes = await fetch("/data/Provisional_COVID-19_Deaths_by_Sex_and_Age.csv");
        const covidText = await covidRes.text();
        const covidParsed = Papa.parse(covidText, {
          header: true,
          skipEmptyLines: true,
        });
        const covidData = covidParsed.data.filter(row => row["COVID-19 Deaths"] && row["COVID-19 Deaths"] !== "");
        setCovidDeaths(covidData);

        // Calculate COVID Stats
        const covidDeathsNums = covidData
          .map((row) => parseNumber(row["COVID-19 Deaths"]))
          .filter((val) => !Number.isNaN(val));
        if (covidDeathsNums.length > 0) {
          const totalDeaths = covidDeathsNums.reduce((a, b) => a + b, 0);
          setCovidStats({
            total: covidData.length,
            totalDeaths: totalDeaths.toLocaleString(),
            avgDeaths: Math.round(totalDeaths / covidDeathsNums.length).toLocaleString(),
          });
        }
        setCovidChart(buildCovidChartData(covidData));

        setLoading(false);
      } catch (err) {
        setError("Failed to load data from data.gov");
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const mentalHealthMax = useMemo(
    () => Math.max(...mentalHealthChart.map((item) => item.value), 0),
    [mentalHealthChart]
  );
  const covidMax = useMemo(
    () => Math.max(...covidChart.map((item) => item.value), 0),
    [covidChart]
  );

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
      {/* Mental Health Data Section */}
      <section className="data-section">
        <div className="section-header">
          <h2>Mental Health Care in the Last 4 Weeks</h2>
          <p className="data-source">Source: <a href="https://data.gov" target="_blank" rel="noopener noreferrer">data.gov</a></p>
        </div>

        {mentalHealthChart.length > 0 && (
          <div className="chart-container">
            <h3 className="chart-title">Average Mental Health Care Value (%) by State (Top 10)</h3>
            <div className="bar-chart">
              {mentalHealthChart.map((item) => (
                <div className="bar-row" key={item.label}>
                  <div className="bar-label">{item.label}</div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${mentalHealthMax ? (item.value / mentalHealthMax) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <div className="bar-value">{item.value.toFixed(1)}%</div>
                </div>
              ))}
            </div>
          </div>
        )}
        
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

      {/* COVID-19 Deaths Data Section */}
      <section className="data-section">
        <div className="section-header">
          <h2>Provisional COVID-19 Deaths by Sex and Age</h2>
          <p className="data-source">Source: <a href="https://data.gov" target="_blank" rel="noopener noreferrer">data.gov</a></p>
        </div>

        {covidChart.length > 0 && (
          <div className="chart-container">
            <h3 className="chart-title">Total COVID-19 Deaths by Age Group (Top 10)</h3>
            <div className="bar-chart">
              {covidChart.map((item) => (
                <div className="bar-row" key={item.label}>
                  <div className="bar-label">{item.label}</div>
                  <div className="bar-track">
                    <div
                      className="bar-fill covid"
                      style={{ width: `${covidMax ? (item.value / covidMax) * 100 : 0}%` }}
                    />
                  </div>
                  <div className="bar-value">{item.value.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {covidStats && (
          <div className="stats-grid">
            <div className="stat-card highlight">
              <div className="stat-label">Total Records</div>
              <div className="stat-value">{covidStats.total.toLocaleString()}</div>
            </div>
            <div className="stat-card highlight">
              <div className="stat-label">Total COVID-19 Deaths</div>
              <div className="stat-value">{covidStats.totalDeaths}</div>
            </div>
            <div className="stat-card highlight">
              <div className="stat-label">Average Deaths per Record</div>
              <div className="stat-value">{covidStats.avgDeaths}</div>
            </div>
          </div>
        )}

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>State</th>
                <th>Sex</th>
                <th>Age Group</th>
                <th>COVID-19 Deaths</th>
                <th>Total Deaths</th>
                <th>Date Range</th>
              </tr>
            </thead>
            <tbody>
              {covidDeaths.slice(0, 50).map((row, idx) => (
                <tr key={idx}>
                  <td>{row.State || "N/A"}</td>
                  <td>{row.Sex || "N/A"}</td>
                  <td>{row["Age Group"] || "N/A"}</td>
                  <td className="value-cell">{parseNumber(row["COVID-19 Deaths"] || 0).toLocaleString()}</td>
                  <td>{parseNumber(row["Total Deaths"] || 0).toLocaleString()}</td>
                  <td>{row["Start Date"]} - {row["End Date"]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {covidDeaths.length > 50 && (
            <p className="table-note">Showing first 50 of {covidDeaths.length.toLocaleString()} records</p>
          )}
        </div>
      </section>
    </div>
  );
}

