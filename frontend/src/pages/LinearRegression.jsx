import React, { useEffect, useState } from "react";
import axios from "axios";

function LinearRegression() {
  const [numericColumns, setNumericColumns] = useState([]);
  const [target, setTarget] = useState("");
  const [features, setFeatures] = useState([]);
  const [testSize, setTestSize] = useState(0.2);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/numeric-columns")
      .then((res) => setNumericColumns(res.data.numeric_columns))
      .catch((err) => console.log(err));
  }, []);

  const toggleFeature = (col) => {
    setFeatures((prev) =>
      prev.includes(col) ? prev.filter((f) => f !== col) : [...prev, col]
    );
  };

  const handleSubmit = async () => {
    if (!target || features.length === 0) {
      alert("Select a target and at least one feature column!");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const params = new URLSearchParams();
      params.append("target", target);
      features.forEach((f) => params.append("features", f));
      params.append("test_size", testSize);

      const res = await axios.get("http://127.0.0.1:8000/linear-regression", {
        params,
      });
      if (res.data.error) setError(res.data.error);
      else setResult(res.data);
    } catch (err) {
      setError("Failed to fetch regression results. Check backend connection.");
    }
    setLoading(false);
  };

  return (
    <div className="container" style={{ padding: "2rem" }}>
      <h1 style={{ marginBottom: "1rem" }}>Linear Regression</h1>

      {/* Select Target */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <label>
          <strong>Target Column (Y):</strong>
        </label>
        <select
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          style={{ marginLeft: "0.5rem" }}
        >
          <option value="">Select target column</option>
          {numericColumns.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      {/* Select Features */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <label>
          <strong>Feature Columns (X):</strong>
        </label>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            marginTop: "0.5rem",
          }}
        >
          {numericColumns.map((col) => (
            <label key={col}>
              <input
                type="checkbox"
                value={col}
                checked={features.includes(col)}
                onChange={() => toggleFeature(col)}
              />
              {" " + col}
            </label>
          ))}
        </div>
      </div>

      {/* Test Size */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <label>
          <strong>Test Size (0–1):</strong>
        </label>
        <input
          type="number"
          step="0.05"
          min="0.05"
          max="0.95"
          value={testSize}
          onChange={(e) => setTestSize(parseFloat(e.target.value))}
          style={{ marginLeft: "0.5rem", width: "80px" }}
        />
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        className="primary-btn"
        disabled={loading}
        style={{
          backgroundColor: "#007bff",
          color: "white",
          padding: "0.6rem 1.2rem",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        {loading ? "Running..." : "Run Linear Regression"}
      </button>

      {/* Error */}
      {error && (
        <div style={{ color: "red", marginTop: "1rem" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Results */}
      {result && !error && (
        <div className="card" style={{ marginTop: "2rem" }}>
          <h3>Regression Results</h3>

          <p>
            <strong>Intercept (b₀):</strong> {result.intercept.toFixed(3)}
          </p>

          <h4>Coefficients (b₁, b₂, ...)</h4>
          <ul>
            {Object.entries(result.coefficients).map(([feature, coef]) => (
              <li key={feature}>
                {feature}: {coef.toFixed(3)}
              </li>
            ))}
          </ul>

          <h4>Regression Equation</h4>
          <p>
            {`${result.target} = ${result.intercept.toFixed(3)} + `}
            {Object.entries(result.coefficients)
              .map(([f, c]) => `${c.toFixed(3)}×${f}`)
              .join(" + ")}
          </p>

          <h4>Performance Metrics</h4>
          <table border="1" cellPadding="6">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(result.metrics).map(([m, v]) => (
                <tr key={m}>
                  <td>{m}</td>
                  <td>{v.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h4 style={{ marginTop: "1.5rem" }}>Sample Predictions</h4>
          <table border="1" cellPadding="6">
            <thead>
              <tr>
                <th>Actual</th>
                <th>Predicted</th>
              </tr>
            </thead>
            <tbody>
              {result.predicted_vs_actual.map((row, i) => (
                <tr key={i}>
                  <td>{row.actual.toFixed(3)}</td>
                  <td>{row.predicted.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default LinearRegression;
