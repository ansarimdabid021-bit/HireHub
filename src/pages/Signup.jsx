
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Auth.css";

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "candidate",
  });

  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setMessage("Please complete all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await fetch(
        "https://hirehub-backend-3-dm2k.onrender.com/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
            role: formData.role,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage(
          data.message || "Unable to create your account. Please try again."
        );
        return;
      }

      // Signup response must contain both token and user.
      if (!data.token || !data.user) {
        setMessage(
          "Account created, but authentication details were not received. Please sign in."
        );
        return;
      }

      // Save authentication details for Profile Setup.
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Open optional profile setup after signup.
      navigate("/profile-setup", {
        state: {
          user: data.user,
        },
        replace: true,
      });
    } catch (error) {
      console.error("Signup error:", error);
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        {/* LEFT BRANDING PANEL */}
        <section className="auth-hero">
          <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">H</span>
            <span>HireHub</span>
          </Link>

          <div className="auth-hero-content">
            <span className="auth-eyebrow">
              BUILD YOUR FUTURE WITH HIREHUB
            </span>

            <h1>
              Great careers
              <br />
              begin with
              <br />
              <span>one step.</span>
            </h1>

            <p>
              Create your free account to discover new opportunities,
              connect with employers, and take control of your career.
            </p>

            <div className="auth-feature-list">
              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Discover jobs tailored to your career goals
              </div>

              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Apply for jobs and track your applications
              </div>

              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Build your professional profile
              </div>
            </div>
          </div>

          <div className="auth-hero-footer">
            <span className="auth-footer-dot" />
            Start today. Build your tomorrow.
          </div>
        </section>

        {/* RIGHT SIGNUP PANEL */}
        <section className="auth-content">
          <div className="auth-mobile-brand">
            <Link to="/" className="auth-brand">
              <span className="auth-brand-icon">H</span>
              <span>HireHub</span>
            </Link>
          </div>

          <div className="auth-form-wrapper">
            <div className="auth-form-heading">
              <span className="auth-step-label">GET STARTED FOR FREE</span>

              <h2>Create your account</h2>

              <p>
                Join HireHub and take the next step in your career.
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="signup-name">Full name</label>

                <input
                  id="signup-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="signup-email">Email address</label>

                <input
                  id="signup-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="signup-password">Password</label>

                <div className="auth-password-wrapper">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="At least 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="signup-confirm-password">
                  Confirm password
                </label>

                <div className="auth-password-wrapper">
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="signup-role">I want to join as</label>

                <select
                  id="signup-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="candidate">Job Seeker</option>
                  <option value="recruiter">Recruiter</option>
                </select>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create my account"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>

              {message && (
                <p
                  className="auth-message"
                  role="status"
                  aria-live="polite"
                >
                  {message}
                </p>
              )}
            </form>

            <div className="auth-switch">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </div>

            <p className="auth-terms">
              By creating an account, you agree to HireHub's terms and policies.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Signup;
