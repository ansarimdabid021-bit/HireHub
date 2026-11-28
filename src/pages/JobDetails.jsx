import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import "./JobDetails.css";
import "./JobDetailsWizard.css";
import "../App.css";

const API_BASE = "https://hirehub-backend-3-dm2k.onrender.com/api";
const MAX_RESUME_SIZE = 5 * 1024 * 1024;

const INITIAL_APPLICANT = {
  name: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  education: "",
  college: "",
  graduationYear: "",
  experienceStatus: "Fresher",
  experienceDetails: "",
  skills: "",
  linkedin: "",
  portfolio: "",
  coverLetter: "",
};

function cleanText(value = "") {
  return String(value).replace(/^#{1,6}\s*/gm, "").trim();
}

function getJobValue(job, keys, fallback = "") {
  for (const key of keys) {
    if (
      job?.[key] !== undefined &&
      job?.[key] !== null &&
      job[key] !== ""
    ) {
      return job[key];
    }
  }
  return fallback;
}

function formatSalary(job) {
  const salary = getJobValue(
    job,
    ["salary", "salaryRange", "salary_range", "package"],
    ""
  );

  if (salary) return String(salary);

  const min = getJobValue(
    job,
    ["salaryMin", "salary_min", "minSalary"],
    ""
  );

  const max = getJobValue(
    job,
    ["salaryMax", "salary_max", "maxSalary"],
    ""
  );

  if (min && max) return `${min} - ${max}`;
  if (min || max) return String(min || max);

  return "Not disclosed";
}

function StepIcon({ children }) {
  return (
    <span className="jd-wizard-step-icon" aria-hidden="true">
      {children}
    </span>
  );
}

function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [applicant, setApplicant] = useState(INITIAL_APPLICANT);
  const [resume, setResume] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchJob() {
      setLoading(true);
      setError("");
      setJob(null);

      try {
        const response = await fetch(
          `${API_BASE}/jobs/${id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "This job could not be found."
              : "Unable to load job details. Please try again."
          );
        }

        const data = await response.json();
        const jobData = data.job || data.data || data;

        if (!jobData || typeof jobData !== "object") {
          throw new Error("Invalid job details received from server.");
        }

        setJob(jobData);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message ||
              "Unable to load job details. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchJob();

    return () => controller.abort();
  }, [id]);

  const jobTitle = getJobValue(
    job,
    ["title", "jobTitle", "job_title", "position"],
    "Job Opportunity"
  );

  const company = getJobValue(
    job,
    ["company", "companyName", "company_name", "employer"],
    "Company"
  );

  const location = getJobValue(
    job,
    ["location", "jobLocation", "job_location", "city"],
    "Location not specified"
  );

  const jobType = getJobValue(
    job,
    [
      "jobType",
      "job_type",
      "type",
      "employmentType",
      "employment_type",
    ],
    "Full Time"
  );

  const salary = formatSalary(job);

  const description = cleanText(
    getJobValue(
      job,
      [
        "description",
        "jobDescription",
        "job_description",
        "details",
      ],
      "The employer has not provided a job description yet."
    )
  );

  const requirements = getJobValue(
    job,
    ["requirements", "skills", "qualifications", "jobRequirements"],
    ""
  );

  const requirementsList = Array.isArray(requirements)
    ? requirements
    : String(requirements || "")
        .split(/\n|•|,/)
        .map((item) => item.replace(/^[-*]\s*/, "").trim())
        .filter(Boolean);

  const experience = getJobValue(
    job,
    ["experience", "experienceLevel", "experience_level"],
    "Not specified"
  );

  const workplace = getJobValue(
    job,
    ["workMode", "work_mode", "workplace", "remote"],
    ""
  );

  const postedDate = getJobValue(
    job,
    ["createdAt", "created_at", "postedAt", "posted_at"],
    ""
  );

  const companyInitial =
    String(company).trim().charAt(0).toUpperCase() || "H";

  function openApplicationForm() {
    setShowForm(true);
    setMessage("");
    setMessageType("");

    setTimeout(() => {
      document
        .getElementById("application-form")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setApplicant((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (messageType === "error") {
      setMessage("");
      setMessageType("");
    }
  }

  function handleResumeChange(event) {
    const file = event.target.files?.[0];

    setMessage("");
    setMessageType("");

    if (!file) {
      setResume(null);
      return;
    }

    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      setMessage("Please upload a PDF, DOC, or DOCX resume.");
      setMessageType("error");
      event.target.value = "";
      setResume(null);
      return;
    }

    if (file.size > MAX_RESUME_SIZE) {
      setMessage("Resume size must not exceed 10 MB.");
      setMessageType("error");
      event.target.value = "";
      setResume(null);
      return;
    }

    setResume(file);
  }

  function validateStep(targetStep = step) {
    const name = applicant.name.trim();
    const email = applicant.email.trim();
    const phone = applicant.phone.trim();

    if (targetStep === 1) {
      if (!name) return "Please enter your full name.";

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Please enter a valid email address.";
      }

      if (!/^[0-9+\-()\s]{7,20}$/.test(phone)) {
        return "Please enter a valid phone number.";
      }

      if (!applicant.city.trim()) {
        return "Please enter your city.";
      }
    }

    if (targetStep === 2) {
      if (!applicant.education.trim()) {
        return "Please select your highest qualification.";
      }

      if (!applicant.experienceStatus) {
        return "Please select your experience level.";
      }

      if (
        applicant.experienceStatus === "Experienced" &&
        !applicant.experienceDetails.trim()
      ) {
        return "Please add your work experience details.";
      }

      if (!applicant.skills.trim()) {
        return "Please enter your key skills.";
      }
    }

    if (targetStep === 3 && !resume) {
      return "Please upload your resume before continuing.";
    }

    return "";
  }

  function goNext() {
    const validationError = validateStep(step);

    if (validationError) {
      setMessage(validationError);
      setMessageType("error");
      return;
    }

    setMessage("");
    setMessageType("");
    setStep((current) => Math.min(4, current + 1));
  }

  function goBack() {
    setMessage("");
    setMessageType("");
    setStep((current) => Math.max(1, current - 1));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setMessageType("");

    const validationError =
      validateStep(1) ||
      validateStep(2) ||
      validateStep(3);

    if (validationError) {
      setMessage(validationError);
      setMessageType("error");

      if (validationError.toLowerCase().includes("resume")) {
        setStep(3);
      } else if (
        validationError.toLowerCase().includes("qualification") ||
        validationError.toLowerCase().includes("skills") ||
        validationError.toLowerCase().includes("experience")
      ) {
        setStep(2);
      } else {
        setStep(1);
      }

      return;
    }

    if (!job?._id && !job?.id) {
      setMessage(
        "Job information is missing. Please refresh the page."
      );
      setMessageType("error");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("name", applicant.name.trim());
      formData.append("email", applicant.email.trim());
      formData.append("phone", applicant.phone.trim());
      formData.append(
        "coverLetter",
        applicant.coverLetter.trim()
      );
      formData.append("jobId", job._id || job.id);
      formData.append("jobTitle", jobTitle);
      formData.append("company", company);
      formData.append("resume", resume);

      // Existing backend payload is preserved.
      // Other profile fields need backend support to be saved.

      const response = await fetch(
        `${API_BASE}/applications`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            "Your application could not be submitted."
        );
      }

      setMessage(
        result.message ||
          "Your application has been submitted successfully!"
      );
      setMessageType("success");
      setApplicant(INITIAL_APPLICANT);
      setResume(null);
      setStep(1);

      const resumeInput = document.getElementById("jd-resume");

      if (resumeInput) {
        resumeInput.value = "";
      }
    } catch (err) {
      setMessage(
        err.message || "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="job-details-page">
        <div className="jd-state-card">
          <div className="jd-spinner" />
          <h2>Loading job details</h2>
          <p>Getting the latest information for you...</p>
        </div>
      </main>
    );
  }

  if (error || !job) {
    return (
      <main className="job-details-page">
        <div className="jd-state-card jd-error-card">
          <div className="jd-state-icon">!</div>
          <h2>Job details unavailable</h2>
          <p>{error || "We couldn't find this job."}</p>
          <Link to="/jobs" className="jd-primary-link">
            <span aria-hidden="true">←</span> Back to Jobs
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="job-details-page">
      <div className="jd-container">
        <nav className="jd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/jobs">Find Jobs</Link>
          <span>/</span>
          <span className="jd-breadcrumb-current">Job Details</span>
        </nav>

        <section className="jd-hero-card">
          <div className="jd-hero-topline">
            <div className="jd-verified-label">
              <span className="jd-live-dot" />
              HIREHUB OPPORTUNITY
            </div>
            <span className="jd-featured-label">
              <span aria-hidden="true">✦</span> Career Opportunity
            </span>
          </div>

          <div className="jd-hero-main">
            <div className="jd-company-logo">
              {companyInitial}
            </div>

            <div className="jd-hero-title-group">
              <h1>{jobTitle}</h1>
              <p className="jd-company-name">
                <span aria-hidden="true">▦</span> {company}
              </p>
              <p className="jd-hero-description">
                Take the next step in your career with this opportunity.
              </p>
            </div>
          </div>

          <div className="jd-hero-meta">
            <div className="jd-meta-item">
              <span className="jd-meta-icon">⌖</span>
              <div>
                <span className="jd-meta-label">Location</span>
                <strong>{location}</strong>
              </div>
            </div>

            <div className="jd-meta-item">
              <span className="jd-meta-icon">₹</span>
              <div>
                <span className="jd-meta-label">Salary</span>
                <strong>{salary}</strong>
              </div>
            </div>

            <div className="jd-meta-item">
              <span className="jd-meta-icon">◷</span>
              <div>
                <span className="jd-meta-label">Employment</span>
                <strong>{jobType}</strong>
              </div>
            </div>
          </div>

          <div className="jd-hero-footer">
            <div className="jd-badge-group">
              <span className="jd-info-badge">✓ Job details</span>

              {workplace && (
                <span className="jd-info-badge">
                  {String(workplace)}
                </span>
              )}

              <span className="jd-info-badge">
                {experience === "Not specified"
                  ? "Experience varies"
                  : String(experience)}
              </span>
            </div>

            <button
              type="button"
              className="jd-apply-button"
              onClick={openApplicationForm}
            >
              Apply Now <span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>

        <div className="jd-content-grid">
          <div className="jd-main-column">
            <section className="jd-content-card">
              <div className="jd-section-heading">
                <div className="jd-section-icon">▤</div>
                <div>
                  <h2>About the Role</h2>
                  <p>Job overview and responsibilities</p>
                </div>
              </div>

              <div className="jd-description-text">
                {description
                  .split(/\n{2,}/)
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </div>
            </section>

            <section className="jd-content-card">
              <div className="jd-section-heading">
                <div className="jd-section-icon">✓</div>
                <div>
                  <h2>Requirements & Skills</h2>
                  <p>What the employer is looking for</p>
                </div>
              </div>

              {requirementsList.length > 0 ? (
                <ul className="jd-requirements-list">
                  {requirementsList.map((item, index) => (
                    <li key={`${index}-${item}`}>
                      <span className="jd-check-icon">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="jd-muted-text">
                  Specific requirements have not been provided by
                  the employer.
                </p>
              )}
            </section>

            <section
              className={`jd-application-card jd-wizard-card ${
                showForm ? "is-expanded" : ""
              }`}
              id="application-form"
            >
              <div className="jd-section-heading">
                <div className="jd-section-icon">✉</div>
                <div>
                  <h2>Apply for This Job</h2>
                  <p>Complete your application in four simple steps</p>
                </div>
              </div>

              {!showForm ? (
                <div className="jd-form-intro">
                  <div>
                    <h3>Ready to take the next step?</h3>
                    <p>
                      Prepare your details and resume. You can review
                      everything before submitting.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="jd-primary-button"
                    onClick={openApplicationForm}
                  >
                    Start Application <span>→</span>
                  </button>
                </div>
              ) : (
                <>
                  <div
                    className="jd-wizard-progress"
                    aria-label={`Step ${step} of 4`}
                  >
                    {[
                      { number: 1, label: "Personal" },
                      { number: 2, label: "Experience" },
                      { number: 3, label: "Resume" },
                      { number: 4, label: "Review" },
                    ].map((item) => (
                      <div
                        key={item.number}
                        className={`jd-wizard-progress-item ${
                          step === item.number ? "is-active" : ""
                        } ${
                          step > item.number ? "is-complete" : ""
                        }`}
                      >
                        <span className="jd-wizard-progress-number">
                          {step > item.number ? "✓" : item.number}
                        </span>
                        <span className="jd-wizard-progress-label">
                          {item.label}
                        </span>
                      </div>
                    ))}

                    <div className="jd-wizard-progress-track">
                      <span
                        style={{
                          width: `${((step - 1) / 3) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <form
                    className="jd-application-form jd-wizard-form"
                    onSubmit={handleSubmit}
                  >
                    {message && (
                      <div
                        className={`jd-alert ${
                          messageType === "success"
                            ? "jd-alert-success"
                            : "jd-alert-error"
                        }`}
                        role="status"
                        aria-live="polite"
                      >
                        <span>
                          {messageType === "success" ? "✓" : "!"}
                        </span>
                        {message}
                      </div>
                    )}

                    {messageType === "success" ? (
                      <div className="jd-wizard-success">
                        <div className="jd-wizard-success-icon">✓</div>
                        <h3>Application submitted!</h3>
                        <p>
                          Your application has been sent successfully.
                          You can explore more opportunities on HireHub.
                        </p>
                        <Link className="jd-primary-button" to="/jobs">
                          Explore More Jobs →
                        </Link>
                      </div>
                    ) : (
                      <>
                        {step === 1 && (
                          <div className="jd-wizard-panel">
                            <div className="jd-wizard-panel-heading">
                              <StepIcon>♙</StepIcon>
                              <div>
                                <h3>Personal information</h3>
                                <p>
                                  Tell the employer how to contact you.
                                </p>
                              </div>
                            </div>

                            <div className="jd-form-grid">
                              <div className="jd-form-field">
                                <label htmlFor="jd-name">
                                  Full Name <span className="jd-required">*</span>
                                </label>
                                <input
                                  id="jd-name"
                                  name="name"
                                  type="text"
                                  placeholder="Enter your full name"
                                  value={applicant.name}
                                  onChange={handleInputChange}
                                  autoComplete="name"
                                />
                              </div>

                              <div className="jd-form-field">
                                <label htmlFor="jd-email">
                                  Email Address <span className="jd-required">*</span>
                                </label>
                                <input
                                  id="jd-email"
                                  name="email"
                                  type="email"
                                  placeholder="you@example.com"
                                  value={applicant.email}
                                  onChange={handleInputChange}
                                  autoComplete="email"
                                />
                              </div>

                              <div className="jd-form-field">
                                <label htmlFor="jd-phone">
                                  Phone Number <span className="jd-required">*</span>
                                </label>
                                <input
                                  id="jd-phone"
                                  name="phone"
                                  type="tel"
                                  placeholder="Enter your phone number"
                                  value={applicant.phone}
                                  onChange={handleInputChange}
                                  autoComplete="tel"
                                />
                              </div>

                              <div className="jd-form-field">
                                <label htmlFor="jd-city">
                                  City <span className="jd-required">*</span>
                                </label>
                                <input
                                  id="jd-city"
                                  name="city"
                                  type="text"
                                  placeholder="Your current city"
                                  value={applicant.city}
                                  onChange={handleInputChange}
                                  autoComplete="address-level2"
                                />
                              </div>

                              <div className="jd-form-field jd-full-width">
                                <label htmlFor="jd-address">
                                  Current Address{" "}
                                  <span className="jd-optional">(Optional)</span>
                                </label>
                                <textarea
                                  id="jd-address"
                                  name="address"
                                  rows="2"
                                  placeholder="Area, city, state (optional)"
                                  value={applicant.address}
                                  onChange={handleInputChange}
                                  autoComplete="street-address"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {step === 2 && (
                          <div className="jd-wizard-panel">
                            <div className="jd-wizard-panel-heading">
                              <StepIcon>▤</StepIcon>
                              <div>
                                <h3>Education & experience</h3>
                                <p>
                                  Help the employer understand your
                                  background.
                                </p>
                              </div>
                            </div>

                            <div className="jd-form-grid">
                              <div className="jd-form-field">
                                <label htmlFor="jd-education">
                                  Highest Qualification{" "}
                                  <span className="jd-required">*</span>
                                </label>
                                <select
                                  id="jd-education"
                                  name="education"
                                  value={applicant.education}
                                  onChange={handleInputChange}
                                >
                                  <option value="">Select qualification</option>
                                  <option value="High School / 10th">High School / 10th</option>
                                  <option value="12th / Intermediate">12th / Intermediate</option>
                                  <option value="Diploma">Diploma</option>
                                  <option value="Bachelor's Degree">Bachelor's Degree</option>
                                  <option value="Master's Degree">Master's Degree</option>
                                  <option value="Other">Other</option>
                                </select>
                              </div>

                              <div className="jd-form-field">
                                <label htmlFor="jd-college">
                                  College / Institution{" "}
                                  <span className="jd-optional">(Optional)</span>
                                </label>
                                <input
                                  id="jd-college"
                                  name="college"
                                  type="text"
                                  placeholder="College or institution name"
                                  value={applicant.college}
                                  onChange={handleInputChange}
                                />
                              </div>

                              <div className="jd-form-field">
                                <label htmlFor="jd-graduation-year">
                                  Passing Year{" "}
                                  <span className="jd-optional">(Optional)</span>
                                </label>
                                <input
                                  id="jd-graduation-year"
                                  name="graduationYear"
                                  type="number"
                                  min="1950"
                                  max="2100"
                                  placeholder="e.g. 2026"
                                  value={applicant.graduationYear}
                                  onChange={handleInputChange}
                                />
                              </div>

                              <div className="jd-form-field">
                                <label htmlFor="jd-experience-status">
                                  Work Experience{" "}
                                  <span className="jd-required">*</span>
                                </label>
                                <select
                                  id="jd-experience-status"
                                  name="experienceStatus"
                                  value={applicant.experienceStatus}
                                  onChange={handleInputChange}
                                >
                                  <option value="Fresher">Fresher</option>
                                  <option value="Experienced">Experienced</option>
                                </select>
                              </div>

                              {applicant.experienceStatus === "Experienced" && (
                                <div className="jd-form-field jd-full-width">
                                  <label htmlFor="jd-experience-details">
                                    Experience Details{" "}
                                    <span className="jd-required">*</span>
                                  </label>
                                  <textarea
                                    id="jd-experience-details"
                                    name="experienceDetails"
                                    rows="3"
                                    placeholder="Role, company, duration and responsibilities"
                                    value={applicant.experienceDetails}
                                    onChange={handleInputChange}
                                  />
                                </div>
                              )}

                              <div className="jd-form-field jd-full-width">
                                <label htmlFor="jd-skills">
                                  Key Skills <span className="jd-required">*</span>
                                </label>
                                <textarea
                                  id="jd-skills"
                                  name="skills"
                                  rows="3"
                                  placeholder="e.g. MS Excel, communication, React, SQL"
                                  value={applicant.skills}
                                  onChange={handleInputChange}
                                />
                                <small>Separate your skills with commas.</small>
                              </div>
                            </div>
                          </div>
                        )}

                        {step === 3 && (
                          <div className="jd-wizard-panel">
                            <div className="jd-wizard-panel-heading">
                              <StepIcon>↑</StepIcon>
                              <div>
                                <h3>Resume & cover letter</h3>
                                <p>
                                  Upload a clear, up-to-date resume for
                                  the employer.
                                </p>
                              </div>
                            </div>

                            <div className="jd-resume-upload-box">
                              <div className="jd-resume-upload-icon">↑</div>
                              <h4>
                                {resume
                                  ? "Resume ready to upload"
                                  : "Upload your resume"}
                              </h4>
                              <p>
                                Choose a PDF, DOC, or DOCX file up to 5 MB.
                              </p>

                              <label
                                className="jd-resume-select-button"
                                htmlFor="jd-resume"
                              >
                                {resume ? "Choose a different file" : "Browse files"}
                              </label>

                              <input
                                className="jd-resume-input"
                                id="jd-resume"
                                name="resume"
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={handleResumeChange}
                              />

                              {resume && (
                                <div className="jd-resume-file">
                                  <span className="jd-resume-file-icon">▤</span>
                                  <div>
                                    <strong>{resume.name}</strong>
                                    <small>
                                      {(resume.size / (1024 * 1024)).toFixed(2)} MB
                                      {" · "}Ready to attach
                                    </small>
                                  </div>
                                  <button
                                    type="button"
                                    className="jd-remove-resume"
                                    onClick={() => {
                                      setResume(null);
                                      const input = document.getElementById("jd-resume");
                                      if (input) input.value = "";
                                    }}
                                    aria-label="Remove resume"
                                  >
                                    ×
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="jd-form-grid jd-wizard-extra-fields">
                              <div className="jd-form-field">
                                <label htmlFor="jd-linkedin">
                                  LinkedIn Profile{" "}
                                  <span className="jd-optional">(Optional)</span>
                                </label>
                                <input
                                  id="jd-linkedin"
                                  name="linkedin"
                                  type="url"
                                  placeholder="https://linkedin.com/in/your-profile"
                                  value={applicant.linkedin}
                                  onChange={handleInputChange}
                                />
                              </div>

                              <div className="jd-form-field">
                                <label htmlFor="jd-portfolio">
                                  Portfolio / Website{" "}
                                  <span className="jd-optional">(Optional)</span>
                                </label>
                                <input
                                  id="jd-portfolio"
                                  name="portfolio"
                                  type="url"
                                  placeholder="https://your-portfolio.com"
                                  value={applicant.portfolio}
                                  onChange={handleInputChange}
                                />
                              </div>

                              <div className="jd-form-field jd-full-width">
                                <label htmlFor="jd-cover-letter">
                                  Cover Letter{" "}
                                  <span className="jd-optional">(Optional)</span>
                                </label>
                                <textarea
                                  id="jd-cover-letter"
                                  name="coverLetter"
                                  rows="5"
                                  placeholder="Tell the employer why you are a good fit for this role..."
                                  value={applicant.coverLetter}
                                  onChange={handleInputChange}
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {step === 4 && (
                          <div className="jd-wizard-panel">
                            <div className="jd-wizard-panel-heading">
                              <StepIcon>✓</StepIcon>
                              <div>
                                <h3>Review your application</h3>
                                <p>
                                  Check your information before you submit.
                                </p>
                              </div>
                            </div>

                            <div className="jd-review-job-card">
                              <div className="jd-review-company-logo">
                                {companyInitial}
                              </div>
                              <div>
                                <strong>{jobTitle}</strong>
                                <span>{company} · {location}</span>
                                <small>{jobType} · {salary}</small>
                              </div>
                              <span className="jd-review-ready">
                                Ready to apply
                              </span>
                            </div>

                            <section className="jd-review-section">
                              <div className="jd-review-section-title">
                                <h4>Personal information</h4>
                                <button type="button" onClick={() => setStep(1)}>
                                  Edit
                                </button>
                              </div>

                              <div className="jd-review-grid">
                                <div>
                                  <span>Full name</span>
                                  <strong>{applicant.name || "—"}</strong>
                                </div>
                                <div>
                                  <span>Email</span>
                                  <strong>{applicant.email || "—"}</strong>
                                </div>
                                <div>
                                  <span>Phone</span>
                                  <strong>{applicant.phone || "—"}</strong>
                                </div>
                                <div>
                                  <span>City</span>
                                  <strong>{applicant.city || "—"}</strong>
                                </div>
                                <div className="jd-review-wide">
                                  <span>Address</span>
                                  <strong>{applicant.address || "Not provided"}</strong>
                                </div>
                              </div>
                            </section>

                            <section className="jd-review-section">
                              <div className="jd-review-section-title">
                                <h4>Education & experience</h4>
                                <button type="button" onClick={() => setStep(2)}>
                                  Edit
                                </button>
                              </div>

                              <div className="jd-review-grid">
                                <div>
                                  <span>Qualification</span>
                                  <strong>{applicant.education || "—"}</strong>
                                </div>
                                <div>
                                  <span>College / institution</span>
                                  <strong>{applicant.college || "Not provided"}</strong>
                                </div>
                                <div>
                                  <span>Passing year</span>
                                  <strong>{applicant.graduationYear || "Not provided"}</strong>
                                </div>
                                <div>
                                  <span>Experience</span>
                                  <strong>{applicant.experienceStatus}</strong>
                                </div>
                                <div className="jd-review-wide">
                                  <span>Experience details</span>
                                  <strong>{applicant.experienceDetails || "Not provided"}</strong>
                                </div>
                                <div className="jd-review-wide">
                                  <span>Key skills</span>
                                  <strong>{applicant.skills || "—"}</strong>
                                </div>
                              </div>
                            </section>

                            <section className="jd-review-section">
                              <div className="jd-review-section-title">
                                <h4>Resume & links</h4>
                                <button type="button" onClick={() => setStep(3)}>
                                  Edit
                                </button>
                              </div>

                              <div className="jd-review-resume">
                                <span className="jd-resume-file-icon">▤</span>
                                <div>
                                  <strong>{resume?.name || "No resume selected"}</strong>
                                  <small>
                                    {resume
                                      ? `${(resume.size / (1024 * 1024)).toFixed(2)} MB`
                                      : "A resume is required"}
                                  </small>
                                </div>
                                <span
                                  className={
                                    resume
                                      ? "jd-review-ready"
                                      : "jd-review-missing"
                                  }
                                >
                                  {resume ? "Attached" : "Missing"}
                                </span>
                              </div>

                              <div className="jd-review-grid jd-review-links">
                                <div>
                                  <span>LinkedIn</span>
                                  <strong>{applicant.linkedin || "Not provided"}</strong>
                                </div>
                                <div>
                                  <span>Portfolio</span>
                                  <strong>{applicant.portfolio || "Not provided"}</strong>
                                </div>
                                <div className="jd-review-wide">
                                  <span>Cover letter</span>
                                  <strong className="jd-review-cover-letter">
                                    {applicant.coverLetter || "Not provided"}
                                  </strong>
                                </div>
                              </div>
                            </section>

                            <label className="jd-confirmation-check">
                              <input type="checkbox" required />
                              <span>
                                I confirm that the information provided is
                                accurate to the best of my knowledge.
                              </span>
                            </label>
                          </div>
                        )}

                        <div className="jd-wizard-actions">
                          <button
                            type="button"
                            className="jd-cancel-button"
                            onClick={() => {
                              if (step === 1) {
                                setShowForm(false);
                                setMessage("");
                                setMessageType("");
                              } else {
                                goBack();
                              }
                            }}
                            disabled={submitting}
                          >
                            {step === 1 ? "Cancel" : "← Back"}
                          </button>

                          {step < 4 ? (
                            <button
                              type="button"
                              className="jd-primary-button"
                              onClick={goNext}
                            >
                              Continue <span>→</span>
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="jd-primary-button"
                              disabled={submitting}
                            >
                              {submitting
                                ? "Submitting..."
                                : "Submit Application"}
                              {!submitting && <span>✓</span>}
                            </button>
                          )}
                        </div>

                        <p className="jd-privacy-note">
                          Your details should be accurate. Please review your
                          application before submitting.
                        </p>
                      </>
                    )}
                  </form>
                </>
              )}
            </section>
          </div>

          <aside className="jd-sidebar">
            <section className="jd-sidebar-card jd-salary-card">
              <span className="jd-sidebar-eyebrow">COMPENSATION</span>
              <h2>{salary}</h2>
              <p>Salary as listed by the employer</p>
              <div className="jd-sidebar-divider" />

              <div className="jd-sidebar-detail">
                <span className="jd-detail-icon">⌖</span>
                <div>
                  <span>Location</span>
                  <strong>{location}</strong>
                </div>
              </div>

              <div className="jd-sidebar-detail">
                <span className="jd-detail-icon">◷</span>
                <div>
                  <span>Job Type</span>
                  <strong>{jobType}</strong>
                </div>
              </div>

              <div className="jd-sidebar-detail">
                <span className="jd-detail-icon">▤</span>
                <div>
                  <span>Experience</span>
                  <strong>{String(experience)}</strong>
                </div>
              </div>

              {postedDate && (
                <div className="jd-sidebar-detail">
                  <span className="jd-detail-icon">◷</span>
                  <div>
                    <span>Posted On</span>
                    <strong>
                      {Number.isNaN(Date.parse(postedDate))
                        ? String(postedDate)
                        : new Date(postedDate).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                    </strong>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="jd-sidebar-apply-button"
                onClick={openApplicationForm}
              >
                Apply for This Job <span>↗</span>
              </button>

              <p className="jd-sidebar-note">
                Make sure your resume is up to date before applying.
              </p>
            </section>

            <section className="jd-sidebar-card jd-company-card">
              <span className="jd-sidebar-eyebrow">HIRING COMPANY</span>

              <div className="jd-company-profile">
                <div className="jd-company-logo-small">
                  {companyInitial}
                </div>
                <div>
                  <h3>{company}</h3>
                  <p>Employer on HireHub</p>
                </div>
              </div>

              <div className="jd-company-trust">
                <span>✓</span>
                Review the job details carefully before applying.
              </div>
            </section>

            <div className="jd-help-card">
              <div className="jd-help-icon">?</div>
              <h3>Need help with your application?</h3>
              <p>
                Keep your contact information accurate and upload a
                readable resume.
              </p>
              <Link to="/jobs">Explore more jobs →</Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default JobDetails;