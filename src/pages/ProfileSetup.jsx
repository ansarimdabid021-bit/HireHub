
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../Auth.css";

const API_URL = "https://hirehub-backend-3-dm2k.onrender.com/api";

function ProfileSetup() {
  const location = useLocation();
  const navigate = useNavigate();

  const signupUser = location.state?.user || {};

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();

  const user = { ...storedUser, ...signupUser };

  const [formData, setFormData] = useState({
    phone: "",
    location: "",
    course: "",
    college: "",
    educationStatus: "",
    currentYear: "",
    graduationYear: "",
    skills: "",
    experience: "Fresher",
    about: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSkip = () => {
    navigate("/", { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage(
        "Please sign in first. Your account has been created; sign in to save your profile."
      );
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          phone: formData.phone.trim(),
          location: formData.location.trim(),
          course: formData.course.trim(),
          college: formData.college.trim(),
          educationStatus: formData.educationStatus,
          currentYear: formData.currentYear.trim(),
          graduationYear: formData.graduationYear.trim(),
          skills: formData.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
          experience: formData.experience,
          about: formData.about.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Unable to save your profile.");
        return;
      }

      const currentUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...currentUser,
          profileCompleted: data.profile?.profileCompleted ?? true,
        })
      );

      navigate("/", { replace: true });
    } catch (error) {
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-hero">
          <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">H</span>
            <span>HireHub</span>
          </Link>

          <div className="auth-hero-content">
            <span className="auth-eyebrow">YOUR CAREER PROFILE</span>

            <h1>
              Let employers
              <br />
              discover your
              <br />
              <span>potential.</span>
            </h1>

            <p>
              Add your education, skills and experience to help
              employers understand your professional background.
            </p>

            <div className="auth-feature-list">
              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Highlight your skills and education
              </div>

              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Keep your information in one place
              </div>

              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Update your profile whenever you want
              </div>
            </div>
          </div>

          <div className="auth-hero-footer">
            <span className="auth-footer-dot" />
            Every career starts somewhere.
          </div>
        </section>

        <section className="auth-content">
          <div className="auth-mobile-brand">
            <Link to="/" className="auth-brand">
              <span className="auth-brand-icon">H</span>
              <span>HireHub</span>
            </Link>
          </div>

          <div className="auth-form-wrapper">
            <div className="auth-form-heading">
              <span className="auth-step-label">OPTIONAL PROFILE SETUP</span>
              <h2>Build your profile</h2>
              <p>
                {user.name ? `Welcome, ${user.name}! ` : ""}
                Complete these details now or skip and do it later.
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="profile-phone">Phone number</label>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="profile-location">Current location</label>
                <input
                  id="profile-location"
                  name="location"
                  type="text"
                  placeholder="City, state"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="profile-course">Course / Qualification</label>
                <input
                  id="profile-course"
                  name="course"
                  type="text"
                  placeholder="e.g. BCA"
                  value={formData.course}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="profile-college">College / University</label>
                <input
                  id="profile-college"
                  name="college"
                  type="text"
                  placeholder="Enter your college name"
                  value={formData.college}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="profile-education-status">
                  Education status
                </label>
                <select
                  id="profile-education-status"
                  name="educationStatus"
                  value={formData.educationStatus}
                  onChange={handleChange}
                >
                  <option value="">Select status</option>
                  <option value="Pursuing">Currently pursuing</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="auth-field">
                <label htmlFor="profile-current-year">
                  Current year / semester
                </label>
                <input
                  id="profile-current-year"
                  name="currentYear"
                  type="text"
                  placeholder="e.g. Final year"
                  value={formData.currentYear}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="profile-graduation-year">
                  Graduation year
                </label>
                <input
                  id="profile-graduation-year"
                  name="graduationYear"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 2027"
                  value={formData.graduationYear}
                  onChange={handleChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="profile-skills">Skills</label>
                <input
                  id="profile-skills"
                  name="skills"
                  type="text"
                  placeholder="React, JavaScript, MongoDB"
                  value={formData.skills}
                  onChange={handleChange}
                />
                <small>Separate skills with commas.</small>
              </div>

              <div className="auth-field">
                <label htmlFor="profile-experience">Experience</label>
                <select
                  id="profile-experience"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                >
                  <option value="Fresher">Fresher</option>
                  <option value="Experienced">Experienced</option>
                </select>
              </div>

              <div className="auth-field">
                <label htmlFor="profile-about">About you</label>
                <textarea
                  id="profile-about"
                  name="about"
                  placeholder="Briefly describe your career goals and strengths"
                  value={formData.about}
                  onChange={handleChange}
                  rows={4}
                  maxLength={1000}
                />
              </div>

              {message && (
                <p className="auth-message" role="status" aria-live="polite">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Saving profile..." : "Save profile"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>

              <button
                type="button"
                className="auth-submit-btn"
                onClick={handleSkip}
                disabled={loading}
                style={{
                  marginTop: "10px",
                  background: "transparent",
                  color: "inherit",
                  border: "1px solid currentColor",
                }}
              >
                Skip for now
              </button>
            </form>

            <p className="auth-terms">
              You can add or update your profile details later.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ProfileSetup;
