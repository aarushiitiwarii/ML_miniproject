import { useState } from "react";
import DataVisualisation from "./DataVisualisation";
import ExpFormOutput from "../components/ExpFormOutput";

const experiments = [
  "Data Visualisation",
  "Linear Regression",
  "Classification Trees",
  "Support Vector Machine",
  "Ensemble Learning",
  "Multivariate Nonlinear Regression",
  "Clustering (DBSCAN/KMeans)",
  "Dimension Reduction (PCA/SVD)",
  "MLops Tools Comparison",
];

export default function Experiments() {
  const [selectedExp, setSelectedExp] = useState(null);

  const renderExperiment = () => {
    if (!selectedExp) return null;

    if (selectedExp === "Data Visualisation") {
      return <DataVisualisation />;
    } else {
      // Use your existing ExpFormOutput component for other experiments
      return <ExpFormOutput experiment={selectedExp} />;
    }
  };

  return (
    <div className="container">
      <h1>ML Experiments</h1>
      <p>Select an experiment to explore:</p>

      <div className="buttons-wrapper">
        {experiments.map((exp) => (
          <button
            key={exp}
            className="experiment-btn"
            onClick={() => setSelectedExp(exp)}
          >
            {exp}
          </button>
        ))}
      </div>

      <div style={{ marginTop: "2rem" }}>{renderExperiment()}</div>
    </div>
  );
}
