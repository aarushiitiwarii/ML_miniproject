import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, ScatterChart, Scatter
} from "recharts";

const COLORS = ["#e63946", "#f1faee", "#a8dadc", "#457b9d", "#1d3557", "#ffb703", "#fb8500"];

export default function DataVisualisation() {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [numericColumns, setNumericColumns] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState("");
  const [chartType, setChartType] = useState("bar");
  const [xColumn, setXColumn] = useState("");
  const [yColumn, setYColumn] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/dataset")
      .then((res) => {
        setData(res.data);
        if (res.data.length > 0) {
          const cols = Object.keys(res.data[0]);
          setColumns(cols);
          const numericCols = cols.filter(col => !isNaN(res.data[0][col]));
          setNumericColumns(numericCols);
          setSelectedColumn(cols[0]);
          setXColumn(cols[0]);
          if (numericCols.length > 0) setYColumn(numericCols[0]);
        }
      })
      .catch(err => console.log(err));
  }, []);

  // Validation for chart suitability
  useEffect(() => {
    const sampleValue = data.length > 0 ? data[0][selectedColumn] : null;
    const isNumeric = !isNaN(sampleValue);
    let msg = "";

    if (chartType === "pie" || chartType === "bar") {
      // Pie/bar should accept categorical or numeric (binned)
      if (!selectedColumn) msg = "Please select a column.";
    }
    if (chartType === "line" || chartType === "scatter") {
      if (!numericColumns.includes(yColumn)) msg = "Y-axis must be numeric for line/scatter charts.";
      if (!xColumn) msg = "Please select X-axis column.";
    }

    setErrorMsg(msg);
  }, [chartType, selectedColumn, xColumn, yColumn, data, numericColumns]);

  // Prepare chart data
  const chartData = [];
  const pieData = [];
  if (selectedColumn && data.length > 0) {
    const sampleValue = data[0][selectedColumn];
    const isNumeric = !isNaN(sampleValue);

    if ((chartType === "pie" || chartType === "bar") && isNumeric) {
      // Bin numeric values
      const values = data.map(row => Number(row[selectedColumn]));
      const min = Math.min(...values);
      const max = Math.max(...values);
      const numBins = Math.min(10, values.length);
      const binSize = (max - min) / numBins;
      const bins = Array(numBins).fill(0);
      values.forEach(v => {
        let idx = Math.floor((v - min) / binSize);
        if (idx >= numBins) idx = numBins - 1;
        bins[idx]++;
      });
      bins.forEach((count, i) => {
        const rangeLabel = `${(min + i * binSize).toFixed(1)} - ${(min + (i + 1) * binSize).toFixed(1)}`;
        chartData.push({ name: rangeLabel, count });
        pieData.push({ name: rangeLabel, value: count });
      });
    } else if (chartType === "pie" || chartType === "bar") {
      const counts = {};
      data.forEach(row => {
        counts[row[selectedColumn]] = (counts[row[selectedColumn]] || 0) + 1;
      });
      for (const key in counts) {
        chartData.push({ name: key, count: counts[key] });
        pieData.push({ name: key, value: counts[key] });
      }
    }
  }

  return (
    <div className="container">
      <h1>Data Visualisation</h1>
      <p>Explore your dataset with charts and tables.</p>

      <div className="card">
        <label>Chart Type:</label>
        <select value={chartType} onChange={e => setChartType(e.target.value)}>
          <option value="bar">Bar</option>
          <option value="pie">Pie</option>
          <option value="line">Line</option>
          <option value="scatter">Scatter</option>
        </select>

        <label>Select Column:</label>
        <select value={selectedColumn} onChange={e => setSelectedColumn(e.target.value)}>
          {columns.map(col => <option key={col} value={col}>{col}</option>)}
        </select>

        {chartType !== "pie" && numericColumns.length > 0 && (
          <>
            <label>X-axis:</label>
            <select value={xColumn} onChange={e => setXColumn(e.target.value)}>
              {columns.map(col => <option key={col} value={col}>{col}</option>)}
            </select>

            <label>Y-axis:</label>
            <select value={yColumn} onChange={e => setYColumn(e.target.value)}>
              {numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
            </select>
          </>
        )}
      </div>

      {errorMsg && <div style={{ color: "red", marginTop: "1rem" }}>{errorMsg}</div>}

      {!errorMsg && chartType === "bar" && (
        <div className="card">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#222" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {!errorMsg && chartType === "pie" && (
        <div className="card">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {!errorMsg && chartType === "line" && (
        <div className="card">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xColumn} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey={yColumn} stroke="#222" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {!errorMsg && chartType === "scatter" && (
        <div className="card">
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid />
              <XAxis dataKey={xColumn} />
              <YAxis dataKey={yColumn} />
              <Tooltip />
              <Scatter data={data} fill="#222" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
