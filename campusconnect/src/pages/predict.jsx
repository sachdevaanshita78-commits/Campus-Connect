
import { useState } from 'react';
import './predict.css';

const ML_URL = (
  import.meta.env.VITE_ML_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

const initialForm = {
  cgpa: '8.2',
  internships: '2',
  projects: '4',
  coding_score: '75',
};

function readError(data) {
  if (Array.isArray(data?.detail)) {
    return data.detail
      .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
      .join(' | ');
  }

  return data?.detail || 'Something went wrong. Please try again.';
}

export default function Predict() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResult(null);

    if (Object.values(form).some((value) => value.trim() === '')) {
      setError('Please fill in all the fields.');
      return;
    }

    const payload = {
      cgpa: Number(form.cgpa),
      internships: Number(form.internships),
      projects: Number(form.projects),
      coding_score: Number(form.coding_score),
    };

    if (
      !Number.isFinite(payload.cgpa) ||
      payload.cgpa < 0 ||
      payload.cgpa > 10 ||
      !Number.isInteger(payload.internships) ||
      payload.internships < 0 ||
      !Number.isInteger(payload.projects) ||
      payload.projects < 0 ||
      !Number.isFinite(payload.coding_score) ||
      payload.coding_score < 0 ||
      payload.coding_score > 100
    ) {
      setError('Please enter valid values for all fields.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${ML_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(readError(data));
      }

      if (typeof data.placed_probability !== 'number') {
        throw new Error('The ML service returned an invalid prediction.');
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? `Could not connect to the ML service at ${ML_URL}.`
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  const percent = result
    ? Math.round(
        Math.max(0, Math.min(1, result.placed_probability)) * 100
      )
    : 0;

  return (
    <main className="container predict-page">

      {/* PAGE HEADING */}
      <div className="predict-heading">
        <div>
          <p className="predict-eyebrow">CAREER TOOLS</p>
          <h1>Placement Predictor</h1>
          <p>
            Explore your placement probability using your academic
            performance and practical experience.
          </p>
        </div>

        <span className="predict-tag">✦ AI Powered</span>
      </div>

      {/* INTRO BANNER */}
      <section className="predict-intro">
        <div>
          <span>YOUR NEXT STEP STARTS HERE</span>
          <h2>Understand your placement potential.</h2>
          <p>
            Enter your profile details and let the machine learning
            model generate an estimated placement probability.
          </p>
        </div>

        <div className="predict-intro-icon">✦</div>
      </section>

      {/* INPUT AND RESULT */}
      <section className="predict-grid">

        {/* PROFILE FORM */}
        <div className="predict-card">
          <div className="predict-card-heading">
            <div>
              <h2>Your profile</h2>
              <p>Enter your academic and technical details.</p>
            </div>
            <span>01</span>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="predict-field">
              <label htmlFor="cgpa">Academic CGPA</label>
              <input
                id="cgpa"
                name="cgpa"
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={form.cgpa}
                onChange={handleChange}
                required
              />
              <small>Enter a value between 0 and 10.</small>
            </div>

            <div className="predict-field">
              <label htmlFor="internships">
                Number of internships
              </label>
              <input
                id="internships"
                name="internships"
                type="number"
                min="0"
                step="1"
                value={form.internships}
                onChange={handleChange}
                required
              />
              <small>Your completed internships.</small>
            </div>

            <div className="predict-field">
              <label htmlFor="projects">Number of projects</label>
              <input
                id="projects"
                name="projects"
                type="number"
                min="0"
                step="1"
                value={form.projects}
                onChange={handleChange}
                required
              />
              <small>Your academic and personal projects.</small>
            </div>

            <div className="predict-field">
              <label htmlFor="coding_score">Coding score</label>
              <input
                id="coding_score"
                name="coding_score"
                type="number"
                min="0"
                max="100"
                step="1"
                value={form.coding_score}
                onChange={handleChange}
                required
              />
              <small>Enter your score out of 100.</small>
            </div>

            {error && (
              <div className="predict-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="predict-submit"
              disabled={loading}
            >
              {loading ? 'Analysing...' : 'Generate Prediction →'}
            </button>
          </form>
        </div>

        {/* PREDICTION RESULTS */}
        <div className="predict-card predict-result-card">
          <div className="predict-card-heading">
            <div>
              <h2>Prediction results</h2>
              <p>Your model-generated insights will appear here.</p>
            </div>
            <span>02</span>
          </div>

          {!result ? (
            <div className="predict-empty">
              <div className="predict-empty-icon">✧</div>

              <h3>Ready to get started?</h3>

              <p>
                Complete your profile and generate a prediction
                to see your estimated placement probability.
              </p>

              <div className="predict-steps">
                <p>01. Enter your profile details</p>
                <p>02. Run the ML prediction</p>
                <p>03. Explore your result</p>
              </div>
            </div>
          ) : (
            <div className="predict-result">

              <div
                className="predict-score"
                style={{
                  '--progress': `${percent * 3.6}deg`,
                }}
              >
                <div>
                  <strong>{percent}%</strong>
                  <small>Probability</small>
                </div>
              </div>

              <h3>{result.label}</h3>
              <p>Predicted placement outcome</p>

              <div className="predict-progress">
                <div>
                  <span>Placement probability</span>
                  <strong>{percent}%</strong>
                </div>

                <div className="predict-progress-track">
                  <div style={{ width: `${percent}%` }} />
                </div>
              </div>

              <div className="predict-details">
                <div>
                  <small>Model version</small>
                  <strong>{result.model_version || 'N/A'}</strong>
                </div>

                <div>
                  <small>Analysis status</small>
                  <strong>Completed</strong>
                </div>
              </div>

              <button
                type="button"
                className="predict-reset"
                onClick={() => {
                  setResult(null);
                  setError('');
                }}
              >
                Generate another prediction
              </button>
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="predict-how">
        <h2>How it works</h2>

        <div className="predict-how-grid">
          <article>
            <span>01</span>
            <h3>Enter your details</h3>
            <p>Provide your academic and technical profile.</p>
          </article>

          <article>
            <span>02</span>
            <h3>ML processing</h3>
            <p>Your information is processed by the trained model.</p>
          </article>

          <article>
            <span>03</span>
            <h3>View your insights</h3>
            <p>Explore the estimated placement probability.</p>
          </article>
        </div>
      </section>

      <p className="predict-disclaimer">
        Predictions are experimental estimates and should not be
        treated as guaranteed placement outcomes.
      </p>

    </main>
  );
}
