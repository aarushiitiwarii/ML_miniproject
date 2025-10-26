import { useState } from 'react';

export default function ExpFormOutput({ experiment }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const handleRun = async () => {
    const res = await fetch(`http://127.0.0.1:8000/run/${experiment}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input })
    });
    const data = await res.json();
    setOutput(JSON.stringify(data));
  };

  return (
    <div>
      <h3>{experiment}</h3>
      <input 
        type="text" 
        placeholder="Enter input" 
        value={input} 
        onChange={(e) => setInput(e.target.value)} 
      />
      <button onClick={handleRun}>Run</button>
      {output && (
        <div>
          <h4>Output:</h4>
          <pre>{output}</pre>
        </div>
      )}
    </div>
  );
}
