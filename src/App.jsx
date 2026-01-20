import CSV from "./CSV";
import "./App.css";

export default function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Data.gov Health Data Dashboard</h1>
        <p className="subtitle">
          Live visualization of public health datasets from{" "}
          <a href="https://data.gov" target="_blank" rel="noopener noreferrer">
            data.gov
          </a>
        </p>
        <p className="description">
          This interactive dashboard displays real-time data on mental health care
          statistics and COVID-19 mortality rates across the United States.
        </p>
      </header>
      <main>
        <CSV />
      </main>
    </div>
  );
}
