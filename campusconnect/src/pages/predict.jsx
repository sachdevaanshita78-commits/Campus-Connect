
import { useState } from 'react';
import './predict.css';

const ML_URL = (
  import.meta.env.VITE_ML_URL || 'http://localhost:8000'
).replace(/\/+$/, '');

const emptyForm = {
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
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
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
      const res = await fetch(`${ML_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(readError(data));
      }

      if (typeof data.placed_probability !== 'number') {
        throw new Error('The ML service returned an invalid prediction.');
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? `Could not connect to the ML service at ${ML_URL}. Check whether it is running.`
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
    <main className="container cc-predict">

      {/* PAGE HEADER */}
      <section className="predict-heading">
        <div>
          <div className="predict-eyebrow">
            <span className="predict-eyebrow-dot"></span>
            CAMPUS CONNECT · AI CAREER TOOLS
          </div>

          <h1>
            Placement <span>Predictor</span>
          </h1>

          <p className="predict-subtitle">
            Discover your placement probability using your academic
            performance, practical experience, projects and coding skills.
          </p>
        </div>

        <div className="predict-status">
          <span></span>
          ML ENGINE
          <strong>READY</strong>
        </div>
      </section>

      {/* HERO */}
      <section className="predict-hero">
        <div className="predict-hero-content">
          <span className="predict-hero-label">
            ✦ AI-POWERED CAREER INSIGHTS
          </span>

          <h2>
            Your potential.
            <br />
            <span>Backed by data.</span>
          </h2>

          <p>
            Turn your academic and technical profile into meaningful
            placement insights with our machine learning model.
          </p>

          <div className="predict-tags">
            <span>Machine Learning</span>
            <span>Instant Prediction</span>
            <span>Data Driven</span>
          </div>
        </div>

        <div className="predict-hero-art" aria-hidden="true">
          <div className="predict-orbit orbit-a"></div>
          <div className="predict-orbit orbit-b"></div>
          <div className="predict-orbit orbit-c"></div>

          <div className="predict-ai-core">
            <strong>AI</strong>
            <small>ENGINE</small>
          </div>

          <span className="predict-float float-a">CGPA ↗</span>
          <span className="predict-float float-b">ML ✦</span>
          <span className="predict-float float-c">DATA</span>
        </div>
      </section>

      {/* INPUT OVERVIEW */}
      <section className="predict-stats">
        <article className="predict-stat">
          <span className="predict-stat-icon purple-icon">✦</span>
          <div>
            <small>ACADEMIC PERFORMANCE</small>
            <h3>CGPA</h3>
            <p>Out of 10 points</p>
          </div>
        </article>

        <article className="predict-stat">
          <span className="predict-stat-icon blue-icon">⌘</span>
          <div>
            <small>INDUSTRY EXPOSURE</small>
            <h3>Internships</h3>
            <p>Practical experience</p>
          </div>
        </article>

        <article className="predict-stat">
          <span className="predict-stat-icon pink-icon">◈</span>
          <div>
            <small>PROJECT EXPERIENCE</small>
            <h3>Projects</h3>
            <p>Technical implementation</p>
          </div>
        </article>

        <article className="predict-stat">
          <span className="predict-stat-icon green-icon">⌁</span>
          <div>
            <small>TECHNICAL ABILITY</small>
            <h3>Coding Score</h3>
            <p>Out of 100 points</p>
          </div>
        </article>
      </section>

      {/* PREDICTION WORKSPACE */}
      <section className="predict-workspace">

        {/* FORM */}
        <article className="predict-panel">
          <div className="predict-panel-heading">
            <div>
              <span className="predict-section-label">01 / YOUR PROFILE</span>
              <h2>Build your profile</h2>
              <p>Enter your details to generate a prediction.</p>
            </div>
            <span className="predict-heading-symbol">✧</span>
          </div>

          <form className="predict-form" onSubmit={handleSubmit}>

            <div className="predict-field">
              <div className="predict-field-heading">
                <label htmlFor="cgpa">Academic CGPA</label>
                <span>0 – 10</span>
              </div>

              <div className="predict-input-wrap">
                <span>✦</span>
                <input
                  id="cgpa"
                  type="number"
                  name="cgpa"
                  min="0"
                  max="10"
                  step="0.1"
                  value={form.cgpa}
                  onChange={handleChange}
                  placeholder="Enter your CGPA"
                  required
                />
                <small>/ 10</small>
              </div>

              <p>Your current academic performance</p>
            </div>

            <div className="predict-field">
              <div className="predict-field-heading">
                <label htmlFor="internships">Internships</label>
                <span>WHOLE NUMBER</span>
              </div>

              <div className="predict-input-wrap">
                <span>⌘</span>
                <input
                  id="internships"
                  type="number"
                  name="internships"
                  min="0"
                  step="1"
                  value={form.internships}
                  onChange={handleChange}
                  placeholder="Number of internships"
                  required
                />
                <small>COUNT</small>
              </div>

              <p>Completed internships and experience</p>
            </div>

            <div className="predict-field">
              <div className="predict-field-heading">
                <label htmlFor="projects">Projects</label>
                <span>WHOLE NUMBER</span>
              </div>

              <div className="predict-input-wrap">
                <span>◈</span>
                <input
                  id="projects"
                  type="number"
                  name="projects"
                  min="0"
                  step="1"
                  value={form.projects}
                  onChange={handleChange}
                  placeholder="Number of projects"
                  required
                />
                <small>COUNT</small>
              </div>

              <p>Technical and practical projects</p>
            </div>

            <div className="predict-field">
              <div className="predict-field-heading">
                <label htmlFor="coding_score">Coding Score</label>
                <span>0 – 100</span>
              </div>

              <div className="predict-input-wrap">
                <span>⌁</span>
                <input
                  id="coding_score"
                  type="number"
                  name="coding_score"
                  min="0"
                  max="100"
                  step="1"
                  value={form.coding_score}
                  onChange={handleChange}
                  placeholder="Enter coding score"
                  required
                />
                <small>/ 100</small>
              </div>

              <p>Your coding assessment score</p>
            </div>

            {error && (
              <div className="predict-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="predict-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="predict-spinner"></span>
                  Analysing your profile...
                </>
              ) : (
                <>
                  Generate Prediction
                  <span>↗</span>
                </>
              )}
            </button>

            <p className="predict-footnote">
              ✦ Your inputs are sent to the connected ML prediction service.
            </p>
          </form>
        </article>

        {/* RESULTS */}
        <article className="predict-panel predict-result-panel">
          <div className="predict-panel-heading">
            <div>
              <span className="predict-section-label">02 / AI ANALYSIS</span>
              <h2>Prediction results</h2>
              <p>Your placement insights will appear here.</p>
            </div>

            <span className="predict-live">
              <span></span> LIVE
            </span>
          </div>

          {!result ? (
            <div className="predict-empty">
              <div className="predict-empty-art">
                <div></div>
                <div></div>
                <span>✧</span>
              </div>

              <h3>Ready to analyse?</h3>

              <p>
                Complete your profile and run the AI prediction
                to discover your placement probability.
              </p>

              <div className="predict-steps">
                <div><span>01</span> Enter your details</div>
                <div><span>02</span> Run the prediction</div>
                <div><span>03</span> Explore your result</div>
              </div>
            </div>
          ) : (
            <div className="predict-result">
              <span className="predict-result-badge">
                ✦ PREDICTION GENERATED
              </span>

              <div
                className="predict-probability-ring"
                style={{ '--progress': `${percent * 3.6}deg` }}
              >
                <div>
                  <strong>{percent}%</strong>
                  <span>PROBABILITY</span>
                </div>
              </div>

              <div className="predict-result-label">
                <h3>{result.label}</h3>
                <p>Predicted placement outcome</p>
              </div>

              <div className="predict-meter">
                <div>
                  <span>Placement probability</span>
                  <strong>{percent}%</strong>
                </div>
                <div className="predict-meter-track">
                  <span style={{ width: `${percent}%` }}></span>
                </div>
              </div>

              <div className="predict-result-details">
                <div>
                  <span>Model version</span>
                  <strong>{result.model_version || 'N/A'}</strong>
                </div>

                <div>
                  <span>Analysis status</span>
                  <strong className="predict-success">Completed</strong>
                </div>
              </div>

              <button
                className="predict-reset"
                type="button"
                onClick={() => {
                  setResult(null);
                  setError('');
                }}
              >
                ↻ Generate another prediction
              </button>
            </div>
          )}
        </article>
      </section>

      {/* HOW IT WORKS */}
      <section className="predict-how">
        <div className="predict-how-heading">
          <div>
            <span className="predict-section-label">THE PROCESS</span>
            <h2>How it works</h2>
          </div>
          <p>From your profile to an AI-generated insight.</p>
        </div>

        <div className="predict-how-grid">
          <article className="predict-how-card">
            <span className="predict-how-number">01</span>
            <div>⌘</div>
            <h3>Input your data</h3>
            <p>Provide your academic and technical profile.</p>
          </article>

          <article className="predict-how-card">
            <span className="predict-how-number">02</span>
            <div>✧</div>
            <h3>ML processing</h3>
            <p>Your data is sent to the trained ML prediction model.</p>
          </article>

          <article className="predict-how-card">
            <span className="predict-how-number">03</span>
            <div>◈</div>
            <h3>Get insights</h3>
            <p>View the placement probability returned by the model.</p>
          </article>
        </div>
      </section>

      <footer className="predict-footer">
        <span>Campus Connect <i>·</i> Placement Predictor</span>
        <p>
          Demo project. Predictions are experimental and should not be
          used for actual hiring or placement decisions.
        </p>
      </footer>
    </main>
  );
}
