import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Dataset from "./pages/Dataset";
import Experiments from "./pages/Experiments";
import DataVisualisation from "./pages/DataVisualisation";
import LinearRegression from "./pages/LinearRegression";
import DecisionTree from "./pages/DecisionTree";
import SVM from "./pages/SVM";


import "./index.css";

function App() {
  return (
    <Router>
      {/* Navbar with Experiments dropdown */}
      <nav className="top-nav" aria-label="Main navigation">
        <div className="nav-inner">
          <div className="nav-left">
            <div className="nav-item">
              <Link to="/" className="nav-link">Home</Link>
            </div>
          </div>

          <div className="nav-right">
            <div className="nav-item">
              <Link to="/dataset" className="nav-link">Dataset</Link>
            </div>

            <div className="nav-item dropdown-parent">
              <button className="nav-link dropdown-toggle" aria-haspopup="true" aria-expanded="false">Experiments</button>
              <div className="dropdown">
                <Link to="/visualisation" className="dropdown-link">Data Visualisation</Link>
                <Link to="/linear-regression" className="dropdown-link">Linear Regression</Link>
                <Link to="/decision-tree" className="dropdown-link">Decision Tree</Link>
                <Link to="/svm" className="dropdown-link">SVM Classification</Link>
                {/* Add more experiment links here as you create them */}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Page container */}
      <div
        className="main-container"
        style={{ background: "#e7dbd2", minHeight: "100vh", padding: "5rem 2rem 2rem 2rem" }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dataset" element={<Dataset />} />
          <Route path="/experiments" element={<Experiments />} />
          <Route path="/visualisation" element={<DataVisualisation />} />
          <Route path="/linear-regression" element={<LinearRegression />} />
          <Route path="/decision-tree" element={<DecisionTree />} />
          <Route path="/svm" element={<SVM />} />        
        </Routes>
      </div>
    </Router>
  );
}

export default App;
