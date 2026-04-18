import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../src/Css/loginform.css";

function LoginForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [messageSeverity, setMessageSeverity] = useState("error");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setMessageSeverity("error");
      setMessage("❌ من فضلك أدخل البريد الإلكتروني وكلمة المرور.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/request-otp/",
        {
          email: formData.email,
          password: formData.password,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (res.data.detail === "OTP sent to your email") {
        setMessageSeverity("success");
        setMessage("✅ تم إرسال OTP إلى بريدك الإلكتروني!");

        setTimeout(() => {
          navigate("/otp", { state: { email: formData.email } });
        }, 1000);
      } else {
        setMessageSeverity("error");
        setMessage("❌ فشل إرسال OTP. تحقق من البيانات.");
      }
    } catch (error) {
      setMessageSeverity("error");
      setMessage(error.response?.data?.detail || "❌ حدث خطأ أثناء تسجيل الدخول.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">

        <h2 className="login-title">Sign-In</h2>

        {message && (
          <div className={`alert ${messageSeverity}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">

          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="example@email.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="********"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <div className="spinner-btn">
           Loading...
                <div className="spinner"></div>
              </div>
            ) : (
              "Sign-In"
            )}
          </button>

          <button
            type="button"
            className="register-link"
            onClick={() => navigate("/register")}
            disabled={loading}
          >
            Create new account
          </button>

        </form>
      </div>
    </div>
  );
}

export default LoginForm;