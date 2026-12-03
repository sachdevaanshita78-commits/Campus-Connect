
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
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">N</div>
          <div>
            <h2>NextStep<span>.</span></h2>
            <small>AI CAREER INTELLIGENCE</small>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <a href="#overview" className="nav-item">
            <span>◫</span>
            Overview
          </a>

          <a href="#predict" className="nav-item active">
            <span>✳</span>
            Placement Predictor
          </a>

          <a href="#how-it-works" className="nav-item">
            <span>⌘</span>
            How it works
          </a>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">✦</div>
            <h3>Powered by AI</h3>
            <p>Making career insights easier to understand.</p>
          </div>

          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <h4>Student Workspace</h4>
              <small>Personal dashboard</small>
            </div>
            <span className="profile-dot"></span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar" id="overview">
          <div>
            <div className="breadcrumb">
              Workspace <span>/</span> AI Predictor
            </div>
            <h2>Placement Intelligence</h2>
          </div>

          <div className="topbar-right">
            <div className="system-status">
              <span className="status-dot"></span>
              ML ENGINE READY
            </div>
            <div className="top-avatar">S</div>
          </div>
        </header>

        {/* INTRO */}
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <span>✦</span> AI-POWERED CAREER INSIGHTS
            </div>

            <h1>
              Your potential,
              <br />
              <span>decoded by AI.</span>
            </h1>

            <p>
              Explore your placement probability using your academic
              performance, practical experience, projects and coding skills.
            </p>

            <div className="hero-tags">
              <span>✦ Machine Learning</span>
              <span>◈ Instant Prediction</span>
              <span>⌁ Data Driven</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="orbit orbit-three"></div>
            <div className="core">
              <span>AI</span>
              <small>ENGINE</small>
            </div>
            <div className="floating-chip chip-one">CGPA ↗</div>
            <div className="floating-chip chip-two">ML ✦</div>
            <div className="floating-chip chip-three">DATA</div>
          </div>
        </section>

        {/* STATS */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Academic Performance</span>
              <span className="stat-icon purple">✦</span>
            </div>
            <h3>CGPA</h3>
            <p>Measured on a 10-point scale</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Practical Experience</span>
              <span className="stat-icon blue">⌘</span>
            </div>
            <h3>Internships</h3>
            <p>Real-world industry exposure</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Project Experience</span>
              <span className="stat-icon pink">◈</span>
            </div>
            <h3>Projects</h3>
            <p>Practical implementation skills</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Technical Ability</span>
              <span className="stat-icon green">⌁</span>
            </div>
            <h3>Coding Score</h3>
            <p>Measured out of 100</p>
          </div>
        </section>

        {/* PREDICTION AREA */}
        <section className="workspace-grid" id="predict">

          {/* INPUT FORM */}
          <div className="panel input-panel">
            <div className="panel-heading">
              <div>
                <div className="section-kicker">01 / YOUR PROFILE</div>
                <h2>Build your profile</h2>
                <p>Enter your details to generate a prediction.</p>
              </div>
              <div className="heading-icon">✧</div>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="field">
                <div className="field-heading">
                  <label htmlFor="cgpa">Academic CGPA</label>
                  <span>0 – 10</span>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">✦</span>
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
                  <span className="input-unit">/ 10</span>
                </div>
                <small>Your current academic performance</small>
              </div>

              <div className="field">
                <div className="field-heading">
                  <label htmlFor="internships">Internships</label>
                  <span>WHOLE NUMBER</span>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">⌘</span>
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
                  <span className="input-unit">COUNT</span>
                </div>
                <small>Completed internships and experience</small>
              </div>

              <div className="field">
                <div className="field-heading">
                  <label htmlFor="projects">Projects</label>
                  <span>WHOLE NUMBER</span>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">◈</span>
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
                  <span className="input-unit">COUNT</span>
                </div>
                <small>Technical and practical projects</small>
              </div>

              <div className="field">
                <div className="field-heading">
                  <label htmlFor="coding_score">Coding Score</label>
                  <span>0 – 100</span>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">⌁</span>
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
                  <span className="input-unit">/ 100</span>
                </div>
                <small>Your coding assessment score</small>
              </div>

              {error && (
                <div className="error-message" role="alert">
                  <span>!</span>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="predict-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Analysing your profile...
                  </>
                ) : (
                  <>
                    Generate Prediction
                    <span>↗</span>
                  </>
                )}
              </button>

              <p className="form-footnote">
                ✦ Your inputs are sent to the connected ML prediction service.
              </p>
            </form>
          </div>

          {/* RESULTS PANEL */}
          <div className="panel result-panel">
            <div className="panel-heading">
              <div>
                <div className="section-kicker">02 / AI ANALYSIS</div>
                <h2>Prediction results</h2>
                <p>Your placement insights will appear here.</p>
              </div>
              <div className="result-live">
                <span></span> LIVE
              </div>
            </div>

            {!result ? (
              <div className="empty-result">
                <div className="empty-graphic">
                  <div className="empty-ring ring-one"></div>
                  <div className="empty-ring ring-two"></div>
                  <div className="empty-center">✧</div>
                </div>

                <h3>Ready to analyse?</h3>
                <p>
                  Complete your profile and run the AI prediction
                  to discover your placement probability.
                </p>

                <div className="empty-steps">
                  <div><span>01</span> Enter your details</div>
                  <div><span>02</span> Run the prediction</div>
                  <div><span>03</span> Explore your result</div>
                </div>
              </div>
            ) : (
              <div className="prediction-result">
                <div className="result-badge">
                  ✦ PREDICTION GENERATED
                </div>

                <div
                  className="probability-ring"
                  style={{
                    '--progress': `${percent * 3.6}deg`,
                  }}
                >
                  <div className="probability-inner">
                    <strong>{percent}%</strong>
                    <span>PROBABILITY</span>
                  </div>
                </div>

                <div className="result-label">
                  <h3>{result.label}</h3>
                  <p>Predicted placement outcome</p>
                </div>

                <div className="result-meter">
                  <div className="meter-heading">
                    <span>Placement probability</span>
                    <strong>{percent}%</strong>
                  </div>
                  <div className="meter-track">
                    <div
                      className="meter-fill"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>

                <div className="result-details">
                  <div>
                    <span>Model version</span>
                    <strong>{result.model_version || 'N/A'}</strong>
                  </div>
                  <div>
                    <span>Analysis status</span>
                    <strong className="success-text">Completed</strong>
                  </div>
                </div>

                <button
                  className="reset-button"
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
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section" id="how-it-works">
          <div className="how-heading">
            <div>
              <div className="section-kicker">THE PROCESS</div>
              <h2>How it works</h2>
            </div>
            <p>From your profile to an AI-generated insight.</p>
          </div>

          <div className="how-grid">
            <div className="how-card">
              <span className="how-number">01</span>
              <div className="how-icon">⌘</div>
              <h3>Input your data</h3>
              <p>Provide your academic and technical profile.</p>
            </div>

            <div className="how-card">
              <span className="how-number">02</span>
              <div className="how-icon">✧</div>
              <h3>ML processing</h3>
              <p>Your data is sent to the trained ML prediction model.</p>
            </div>

            <div className="how-card">
              <span className="how-number">03</span>
              <div className="how-icon">◈</div>
              <h3>Get insights</h3>
              <p>View the placement probability returned by the model.</p>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="footer">
          <div>NextStep<span>.</span> <small>AI CAREER INTELLIGENCE</small></div>
          <p>
            Demo project · Predictions are experimental and should not
            be used for actual hiring or placement decisions.
          </p>
        </footer>

      </main>
    </div>
  );
}
