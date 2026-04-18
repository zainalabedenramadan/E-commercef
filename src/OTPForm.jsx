import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCookies } from "react-cookie";
import axios from "axios";
import Loading from "./Loading";
import "../src/Css/OTPForm.css";

function OTPForm() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const [otp, setOtp] = useState(Array(6).fill(""));
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState("");
  const [loading, setLoading] = useState(false);

  const [resendTimer, setResendTimer] = useState(30);
  const [resendLoading, setResendLoading] = useState(false);

  const inputsRef = useRef([]);

  const [, setCookies] = useCookies([
    "access_token",
    "refresh_token",
    "role",
  ]);

  // إدخال رقم واحد فقط
  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // الانتقال التلقائي
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  // الرجوع عند الحذف
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  // timer لإعادة الإرسال
  useEffect(() => {
    if (resendTimer <= 0) return;

    const interval = setInterval(() => {
      setResendTimer((t) => t - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [resendTimer]);

  // إعادة إرسال OTP
  const handleResend = async () => {
    if (resendTimer > 0 || !email) return;

    try {
      setResendLoading(true);
      setMessage("");

      await axios.post(
        "http://127.0.0.1:8000/api/login/resend-otp/",
        { email },
        { withCredentials: true }
      );

      setSeverity("success");
      setMessage("✅ تم إرسال رمز جديد إلى بريدك الإلكتروني");
      setResendTimer(30);
    } catch (err) {
      setSeverity("error");
      setMessage(err.response?.data?.detail || "❌ فشل إرسال الرمز");
    } finally {
      setResendLoading(false);
    }
  };

  // التحقق
  const handleSubmit = async (e) => {
    e.preventDefault();

    const code = otp.join("");

    if (code.length !== 6) {
      setSeverity("error");
      setMessage("❌ الرجاء إدخال رمز OTP كامل");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await axios.post(
        "http://127.0.0.1:8000/api/login/verify-otp/",
        { otp: code, email },
        { withCredentials: true }
      );

      const { access, refresh } = res.data;

      setCookies("access_token", access, { path: "/" });
      setCookies("refresh_token", refresh, { path: "/" });

      setSeverity("success");
      setMessage("✅ تم التحقق بنجاح");

      setTimeout(() => navigate("/company"), 1000);
    } catch (err) {
      setSeverity("error");
      setMessage(err.response?.data?.detail || "❌ خطأ في التحقق");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="otp-wrapper">
      <div className="otp-card">

        <div className="otp-badge">OTP</div>

        <h2 className="otp-title">Verification Code</h2>

        <p className="otp-description">
          أدخل الرمز المرسل إلى بريدك الإلكتروني للمتابعة
        </p>

        <p className="otp-email">{email}</p>

        {message && (
          <div className={`alert ${severity}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="otp-inputs">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputsRef.current[i] = el)}
                type="tel"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className="otp-input"
              />
            ))}
          </div>

          <button type="submit" className="otp-button" disabled={loading}>
            {loading ? (
              <div className="spinner-btn">
                <div className="spinner"></div>
                جاري التحقق...
              </div>
            ) : (
              "تأكيد الكود"
            )}
          </button>

        </form>

        <div className="otp-footer">
          <span>لم يصلك الكود؟</span>

          <button
            className="otp-resend"
            onClick={handleResend}
            disabled={resendTimer > 0 || resendLoading}
          >
            {resendLoading
              ? "جاري الإرسال..."
              : resendTimer > 0
              ? `إعادة الإرسال بعد ${resendTimer}s`
              : "إعادة إرسال"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default OTPForm;