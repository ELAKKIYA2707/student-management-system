
import { useNavigate } from "react-router-dom";
import "./Landing.css";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">

      <nav className="landing-navbar">
        <div className="landing-brand">
          <div className="brand-icon">
            <span>🎓</span>
          </div>
          <span>EduManage</span>
        </div>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <button onClick={() => navigate("/login")}>
            Admin Login
          </button>
        </div>
      </nav>

      <main className="landing-hero" id="home">

        <div className="hero-content">
          <span className="hero-tag">
            STUDENT MANAGEMENT SYSTEM
          </span>

          <h1>
            Manage Students.
            <br />
            <span>Simplify Education.</span>
          </h1>

          <p>
            A smarter way to manage student information,
            academic activities, attendance and performance
            — all in one place.
          </p>

          <div className="hero-buttons">
            <button
              className="get-started-btn"
              onClick={() => navigate("/login")}
            >
              Get Started <span>→</span>
            </button>

            <a href="#about" className="learn-more-btn">
              Learn More
            </a>
          </div>

          <div className="hero-features">
            <div>
              <span>✓</span> Student Records
            </div>
            <div>
              <span>✓</span> Attendance Tracking
            </div>
            <div>
              <span>✓</span> Academic Reports
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle"></div>

          <div className="education-card main-card">
            <div className="education-icon">🎓</div>
            <h3>Learning & Growth</h3>
            <p>Building a better academic experience</p>
          </div>

          <div className="floating-card floating-top">
            <span>📚</span>
            <div>
              <strong>Organized</strong>
              <small>Student Records</small>
            </div>
          </div>

          <div className="floating-card floating-bottom">
            <span>📊</span>
            <div>
              <strong>Smart Reports</strong>
              <small>Academic Progress</small>
            </div>
          </div>
        </div>

      </main>

      <section className="landing-about" id="about">
        <h2>Everything in One Place</h2>
        <p>
          Manage your institution's academic activities
          through one simple and organized platform.
        </p>

        <div className="feature-cards">
          <div className="feature-card">
            <span>👨‍🎓</span>
            <h3>Student Management</h3>
            <p>Maintain student profiles and academic records.</p>
          </div>

          <div className="feature-card">
            <span>📅</span>
            <h3>Attendance</h3>
            <p>Track and manage daily student attendance.</p>
          </div>

          <div className="feature-card">
            <span>📈</span>
            <h3>Academic Reports</h3>
            <p>Monitor student performance and progress.</p>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <p>© 2026 EduManage. Student Management System.</p>
      </footer>

    </div>
  );
}

export default Landing;
