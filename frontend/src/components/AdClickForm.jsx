import React, { useState } from "react";
import axios from "axios";

const AdClickForm = () => {
  const [features, setFeatures] = useState({
    feature1: "",
    feature2: "",
    feature3: ""
  });
  const [prediction, setPrediction] = useState(null);

  const handleChange = (e) => {
    setFeatures({ ...features, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://127.0.0.1:8000/predict", features);
      setPrediction(response.data.prediction);
    } catch (error) {
      console.error("Error calling API:", error);
    }
  };

  return (
    <div>
      <h2>Ad Click Prediction</h2>
      <form onSubmit={handleSubmit}>
        <input
          name="feature1"
          value={features.feature1}
          onChange={handleChange}
          placeholder="Feature 1"
        />
        <input
          name="feature2"
          value={features.feature2}
          onChange={handleChange}
          placeholder="Feature 2"
        />
        <input
          name="feature3"
          value={features.feature3}
          onChange={handleChange}
          placeholder="Feature 3"
        />
        <button type="submit">Predict</button>
      </form>

      {prediction !== null && (
        <h3>Prediction: {prediction}</h3>
      )}
    </div>
  );
};

export default AdClickForm;
