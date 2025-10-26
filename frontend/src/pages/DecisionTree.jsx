import React, { useEffect, useState } from "react";
import axios from "axios";

function DecisionTree() {
  const [columns, setColumns] = useState([]);
  const [target, setTarget] = useState("");
  const [features, setFeatures] = useState([]);
  const [maxDepth, setMaxDepth] = useState(4);
  const [criterion, setCriterion] = useState("gini");
  const [testSize, setTestSize] = useState(0.2);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/columns")
      .then((res) => setColumns(res.data.columns || []))
      .catch((err) => console.log(err));
  }, []);

  const toggleFeature = (col) => {
    setFeatures((prev) => (prev.includes(col) ? prev.filter((f) => f !== col) : [...prev, col]));
  };

  const handleSubmit = async () => {
    if (!target || features.length === 0) {
      alert("Select a target and at least one feature!");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const params = new URLSearchParams();
      params.append("target", target);
      features.forEach((f) => params.append("features", f));
      params.append("max_depth", maxDepth);
      params.append("criterion", criterion);
      params.append("test_size", testSize);

      const res = await axios.get("http://127.0.0.1:8000/decision-tree", { params });
      setResult(res.data);
    } catch (err) {
      alert("Failed to run Decision Tree. Check backend.");
    }
    setLoading(false);
  };

  return (
    <div className="container" style={{ padding: "2rem" }}>
      <h1>Decision Tree Classification</h1>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Target Column (Y):</strong></label>
        <select value={target} onChange={(e) => setTarget(e.target.value)} style={{ marginLeft: "0.5rem" }}>
          <option value="">Select target</option>
          {columns.map((col) => (
            <option key={col} value={col}>{col}</option>
          ))}
        </select>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Feature Columns (X):</strong></label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "0.5rem" }}>
          {columns.map((col) => (
            <label key={col} style={{ minWidth: 160 }}>
              <input type="checkbox" value={col} checked={features.includes(col)} onChange={() => toggleFeature(col)} />{' '}
              {col}
            </label>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Max Depth:</strong></label>
        <input type="number" value={maxDepth} onChange={(e) => setMaxDepth(parseInt(e.target.value || 0))} style={{ marginLeft: "0.5rem", width: "80px" }} />
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Criterion:</strong></label>
        <select value={criterion} onChange={(e) => setCriterion(e.target.value)} style={{ marginLeft: "0.5rem" }}>
          <option value="gini">Gini</option>
          <option value="entropy">Entropy</option>
        </select>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Test Size (0–1):</strong></label>
        <input type="number" step="0.05" min="0.05" max="0.95" value={testSize} onChange={(e) => setTestSize(parseFloat(e.target.value))} style={{ marginLeft: "0.5rem", width: "80px" }} />
      </div>

      <button onClick={handleSubmit} disabled={loading} style={{ backgroundColor: "#222", color: "white", padding: "0.6rem 1.2rem", border: "none", borderRadius: "6px", cursor: "pointer" }}>
        {loading ? "Running..." : "Run Decision Tree"}
      </button>

      {result && (
        <div className="card" style={{ marginTop: "2rem" }}>
          <h3>Metrics</h3>
          {result.metrics && (
            <ul>
              {Object.entries(result.metrics).map(([k, v]) => <li key={k}>{k}: {typeof v === 'number' ? v.toFixed(3) : String(v)}</li>)}
            </ul>
          )}

          {result.confusion_matrix && (
            <>
              <h3>Confusion Matrix</h3>
              <table border="1" cellPadding="6">
                <tbody>
                  {result.confusion_matrix.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j}>{v}</td>)}</tr>)}
                </tbody>
              </table>
            </>
          )}

          {result.feature_importances && (
            <>
              <h4 style={{ marginTop: "1rem" }}>Feature Importances</h4>
              <ul>
                {Object.entries(result.feature_importances).map(([f, imp]) => (
                  <li key={f}>{f}: {typeof imp === 'number' ? imp.toFixed(3) : String(imp)}</li>
                ))}
              </ul>
            </>
          )}

          {result.tree_rules && (
            <div className="card" style={{ marginTop: "1rem", padding: "1rem" }}>
              <h4>Decision Tree Structure (Text)</h4>
              <pre>{result.tree_rules}</pre>
            </div>
          )}

          {result.tree_image && (
            <div className="card" style={{ marginTop: "1rem", padding: "1rem" }}>
              <h4>Decision Tree Visual</h4>
              <img src={`data:image/png;base64,${result.tree_image}`} alt="Decision Tree" style={{ maxWidth: "100%", height: "auto" }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default DecisionTree;
