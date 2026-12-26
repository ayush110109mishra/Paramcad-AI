import { useState } from "react";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

function App() {
  const [diameter, setDiameter] = useState("25");
  const [length, setLength] = useState("200");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateShaft(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const diameterValue = Number(diameter);
    const lengthValue = Number(length);

    if (!Number.isFinite(diameterValue) || diameterValue <= 0 || diameterValue > 500) {
      setError("Diameter must be greater than 0 and at most 500 mm.");
      setLoading(false);
      return;
    }

    if (!Number.isFinite(lengthValue) || lengthValue <= 0 || lengthValue > 2000) {
      setError("Length must be greater than 0 and at most 2000 mm.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/generate-shaft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diameter_mm: diameterValue,
          length_mm: lengthValue,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail = typeof data.detail === "string"
          ? data.detail
          : "The backend rejected the request.";
        throw new Error(detail);
      }

      setResult(data);
    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          "Cannot reach the backend. Confirm FastAPI is running at http://127.0.0.1:8000, then refresh this page."
        );
      } else {
        setError(err.message || "An unexpected error occurred.");
      }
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

          <form onSubmit={generateShaft}>
            <label htmlFor="diameter">Diameter (mm)</label>
            <input
              id="diameter"
              type="number"
              min="0.01"
              max="500"
              step="any"
              value={diameter}
              onChange={(event) => setDiameter(event.target.value)}
              required
            />

            <label htmlFor="length">Length (mm)</label>
            <input
              id="length"
              type="number"
              min="0.01"
              max="2000"
              step="any"
              value={length}
              onChange={(event) => setLength(event.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Generating..." : "Generate Shaft"}
            </button>
          </form>

          {error && <p className="error" role="alert">{error}</p>}
        </section>

        <section className="preview-panel">
          <h2>CAD Generation Results</h2>

          {!result && !error && (
            <div className="placeholder">
              Generated model information will appear here.
            </div>
          )}

          {result && (
            <div className="results" aria-live="polite">
              <h3>{result.message}</h3>
              <p>Diameter: {result.dimensions.diameter_mm} mm</p>
              <p>Length: {result.dimensions.length_mm} mm</p>
              <p>Volume: {result.volume_mm3} mm³</p>

              <div className="downloads">
                <a href={`${API_BASE_URL}${result.files.step}`}>Download STEP</a>
                <a href={`${API_BASE_URL}${result.files.stl}`}>Download STL</a>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;


