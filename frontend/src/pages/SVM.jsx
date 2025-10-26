import React, { useEffect, useState } from "react";
import axios from "axios";

function SVM() {
  const [numericColumns, setNumericColumns] = useState([]);
  const [target, setTarget] = useState("");
  const [features, setFeatures] = useState([]);
  const [kernel, setKernel] = useState("linear");
  const [C, setC] = useState(1.0);
  const [testSize, setTestSize] = useState(0.2);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/numeric-columns")
      .then(res => setNumericColumns(res.data.numeric_columns))
      .catch(err => console.log(err));
  }, []);

  const toggleFeature = (col) => {
    setFeatures(prev =>
      prev.includes(col) ? prev.filter(f => f !== col) : [...prev, col]
    );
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
      features.forEach(f => params.append("features", f));
      params.append("kernel", kernel);
      params.append("C", C);
      params.append("test_size", testSize);

      const res = await axios.get("http://127.0.0.1:8000/svm-classification", { params });
      setResult(res.data);
    } catch (err) {
      alert("Failed to fetch SVM results.");
    }
    setLoading(false);
  };

  return (
    <div className="container" style={{ padding: "2rem" }}>
      <h1>Support Vector Machine (SVM) Classification</h1>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Target Column:</strong></label>
        <select value={target} onChange={e => setTarget(e.target.value)} style={{ marginLeft: "0.5rem" }}>
          <option value="">Select target</option>
          {numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
        </select>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Feature Columns:</strong></label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "0.5rem" }}>
          {numericColumns.map(col => (
            <label key={col}>
              <input type="checkbox" value={col} checked={features.includes(col)} onChange={() => toggleFeature(col)} />
              {" " + col}
            </label>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Kernel:</strong></label>
        <select value={kernel} onChange={e => setKernel(e.target.value)} style={{ marginLeft: "0.5rem" }}>
          <option value="linear">Linear</option>
          <option value="rbf">RBF</option>
          <option value="poly">Polynomial</option>
          <option value="sigmoid">Sigmoid</option>
        </select>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>C (Regularization):</strong></label>
        <input type="number" step="0.1" value={C} onChange={e => setC(parseFloat(e.target.value))} style={{ marginLeft: "0.5rem", width: "80px" }} />
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <label><strong>Test Size (0–1):</strong></label>
        <input type="number" step="0.05" min="0.05" max="0.95" value={testSize} onChange={e => setTestSize(parseFloat(e.target.value))} style={{ marginLeft: "0.5rem", width: "80px" }} />
      </div>

      <button onClick={handleSubmit} disabled={loading} style={{ backgroundColor: "#007bff", color: "white", padding: "0.6rem 1.2rem", border: "none", borderRadius: "6px", cursor: "pointer" }}>
        {loading ? "Running..." : "Run SVM"}
      </button>

      {result && (
        <div className="card" style={{ marginTop: "2rem" }}>
          <h3>Metrics</h3>
          <ul>
            {Object.entries(result.metrics).map(([k, v]) => <li key={k}>{k}: {v.toFixed(3)}</li>)}
          </ul>

          <h3>Confusion Matrix</h3>
          <table border="1" cellPadding="6">
            <tbody>
              {result.confusion_matrix.map((row,i) => <tr key={i}>{row.map((v,j) => <td key={j}>{v}</td>)}</tr>)}
            </tbody>
          </table>

          {result.boundary_image && (
            <div className="card" style={{ marginTop: "2rem", padding: "1rem" }}>
              <h4>Decision Boundary (2 features only)</h4>
              <img src={`data:image/png;base64,${result.boundary_image}`} alt="SVM Decision Boundary" style={{ maxWidth: "100%", height: "auto" }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SVM;
