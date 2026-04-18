import React, { useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useCookies } from "react-cookie";
import "../src/Css/RegisterForm.css";

function RegisterForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [, setCookie] = useCookies(["access_token", "refresh_token"]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const showMessage = useCallback((text, type = "error") => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(""), 5000);
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const email = formData.email.trim();
      const password = formData.password;
      const confirmPassword = formData.confirmPassword;

      if (!email || !password || !confirmPassword) {
        showMessage("❌ يرجى تعبئة جميع الحقول.");
        return;
      }

      if (password !== confirmPassword) {
        showMessage("❌ كلمة المرور وتأكيدها غير متطابقين.");
        return;
      }

      setLoading(true);

      try {
        const { data } = await axios.post(
          "http://127.0.0.1:8000/register/",
          { email, password }
        );

        setCookie("access_token", data.access, { path: "/" });
        setCookie("refresh_token", data.refresh, { path: "/" });

        showMessage("✅ تم التسجيل بنجاح!", "success");

        setTimeout(() => {
          navigate("/company");
        }, 1000);
      } catch (error) {
        showMessage("❌ فشل الاتصال بالخادم أو البيانات غير صحيحة.");
      } finally {
        setLoading(false);
      }
    },
    [formData, navigate, setCookie, showMessage]
  );

  return (
    <div className="register-container" dir="rtl">

      {message && (
        <div className={`alert ${messageType}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
         <h2>تسجيل مستخدم جديد</h2>
        <input
          type="email"
          name="email"
          placeholder="البريد الإلكتروني"
          value={formData.email}
          onChange={handleChange}
          disabled={loading}
        />

        <input
          type="password"
          name="password"
          placeholder="كلمة المرور"
          value={formData.password}
          onChange={handleChange}
          disabled={loading}
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="تأكيد كلمة المرور"
          value={formData.confirmPassword}
          onChange={handleChange}
          disabled={loading}
        />

        <button type="submit" disabled={loading}>
          {loading ? "جاري التسجيل..." : "تسجيل"}
        </button>

        {/* 👇 الجديد */}
        <p className="register-text">
          لديك حساب بالفعل؟
          <span onClick={() => navigate("/login")}>
            تسجيل الدخول
          </span>
        </p>
      </form>
    </div>
  );
}

export default RegisterForm;