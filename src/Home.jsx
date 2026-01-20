import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <div className="home-container">
      <div className="button-grid">
        <Link to="/covid-deaths" className="data-button covid-button">
          <div className="button-content">
            <h2>Provisional COVID-19 Deaths by Sex and Age</h2>
            <p>Explore COVID-19 mortality data categorized by sex and age groups across the United States</p>
          </div>
        </Link>
        
        <Link to="/mental-health" className="data-button mental-health-button">
          <div className="button-content">
            <h2>Mental Health Care in the Last 4 Weeks</h2>
            <p>View mental health care statistics and trends from recent data collections</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
