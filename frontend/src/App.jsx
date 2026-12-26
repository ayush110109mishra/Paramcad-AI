 
import { useState } from "react";
import "./App.css";

function App() {
  const [diameter, setDiameter] = useState(25);
  const [length, setLength] = useState(200);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateShaft() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/generate-shaft",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            diameter_mm: Number(diameter),
            length_mm: Number(length)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Invalid dimensions or generation failed.");
      }

      setResult(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header>
        <h1>ParamCAD AI</h1>
        <p>AI-Powered Parametric CAD Assistant</p>
      </header>

      <main>
        <section className="design-panel">
          <h2>Shaft Generator</h2>
          <p>Enter your shaft dimensions</p>

          <label>Diameter (mm)</label>
          <input
            type="number"
            value={diameter}
            onChange={(e) => setDiameter(e.target.value)}
          />

          <label>Length (mm)</label>
          <input
            type="number"
            value={length}
            onChange={(e) => setLength(e.target.value)}
          />

          <button onClick={generateShaft} disabled={loading}>
            {loading ? "Generating..." : "Generate Shaft"}
          </button>

          {error && <p className="error">{error}</p>}
        </section>

        <section className="preview-panel">
          <h2>CAD Generation Results</h2>

          {!result && !error && (
            <div className="placeholder">
              Generated model information will appear here.
            </div>
          )}

          {result && (
            <div className="results">
              <h3>Shaft Generated Successfully!</h3>

              <p>
                Diameter: {result.dimensions.diameter_mm} mm
              </p>

              <p>
                Length: {result.dimensions.length_mm} mm
              </p>

              <p>
                Volume: {result.volume_mm3} mm³
              </p>

              <div className="downloads">
                <a href="http://127.0.0.1:8000/download/step">
                  Download STEP
                </a>

                <a href="http://127.0.0.1:8000/download/stl">
                  Download STL
                </a>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;


