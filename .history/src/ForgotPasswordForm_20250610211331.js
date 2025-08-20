import React, { useState } from "react";
import { Link } from "react-router-dom";
// Note: axios is imported but not used in the current version of the code.
// If you plan to connect to a backend for password reset, you'll need it.
// import axios from "axios"; 

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    // In a real application, you would send a request to your backend here
    // to initiate the password reset process (e.g., send an email with a reset link).
    console.log(`Sending reset request for: ${email}`);

    try {
      // Example of how you would integrate with a backend:
      // const response = await axios.post('/api/auth/forgot-password', { email });
      // setMessage(response.data.message || 'If an account with that email exists, a password reset link has been sent.');
      
      // Simulating a successful request for demonstration
      // In a real app, this would be part of the 'then' block of your axios call
      setMessage(
        "If an account with that email exists, a password reset link has been sent to your email."
      );
      setEmail(""); // Clear email field after submission
    } catch (err) {
      console.error("Forgot password error:", err);
      // You would typically get the error message from err.response.data.message
      setError("Failed to send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <div
        className="card shadow-lg p-5 border-0 rounded-4"
        style={{ maxWidth: "450px", width: "100%" }}
      >
        <div className="text-center mb-4">
          <h2 className="text-primary fw-bold">Forgot Password?</h2> {/* Translated from Umesahau Neno la Siri? */}
          <p className="text-muted">
            Enter your email below to receive a password reset link. {/* Translated from Ingiza barua pepe yako... */}
          </p>
        </div>

        {message && (
          <div className="alert alert-success text-center">{message}</div>
        )}
        {error && <div className="alert alert-danger text-center">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="emailInput" className="form-label">
              Email {/* Translated from Barua Pepe */}
            </label>
            <input
              type="email"
              className="form-control"
              id="emailInput"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="d-grid gap-2 mb-3">
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Sending... {/* Translated from Inatuma... */}
                </>
              ) : (
                "Send Reset Link" /* Translated from Tuma Kiungo cha Kuweka Upya */
              )}
            </button>
          </div>
          <div className="text-center">
            <Link to="/" className="text-decoration-none">
              Back to Login Page {/* Translated from Rudi kwenye Ukurasa wa Kuingia */}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPasswordForm;