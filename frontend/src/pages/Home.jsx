import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const experiments = [
  'Data Visualisation',
  'Linear Regression',
  'Classification with Trees',
  'SVM Classification',
  'Ensemble Learning',
  'Multivariate Nonlinear Regression',
  'Clustering (DBSCAN/K-Means)',
  'PCA / SVD',
  'MLops Workflow Study',
];

export default function Home() {
  const navigate = useNavigate();

  const routeMap = {
    'Data Visualisation': '/visualisation',
    'Linear Regression': '/linear-regression',
    'Classification with Trees': '/decision-tree',
    'SVM Classification': '/svm',
    // fallback for experiments without dedicated pages
    'Ensemble Learning': '/experiments',
    'Multivariate Nonlinear Regression': '/experiments',
    'Clustering (DBSCAN/K-Means)': '/experiments',
    'PCA / SVD': '/experiments',
    'MLops Workflow Study': '/experiments',
  };

  return (
    <div className="home-container">
      <div className="header-section">
        <h1>Welcome to ML Explorer</h1>
        <p className="subtitle">
          Explore your dataset, visualize it, and try various machine learning experiments.
        </p>
      </div>

      <div className="dataset-info">
        <button
          className="primary-btn"
          onClick={() => navigate('/dataset')}
        >
          View Dataset
        </button>
      </div>

      <div className="button-group">
        <h2>Experiments</h2>
        <div className="buttons-wrapper">
          {experiments.map((exp) => (
            <button
              key={exp}
              className="experiment-btn"
              onClick={() => {
                const path = routeMap[exp] || '/experiments';
                // pass selected experiment in state for the experiments page to pick up if needed
                navigate(path, { state: { selectedExperiment: exp } });
              }}
            >
              {exp}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
