import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useCookies } from "react-cookie";
import "../src/Css/logout.css";

function Logout() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const [cookies, , removeCookies] = useCookies([
    "access_token",
    "refresh_token",
  ]);

  const token = cookies.access_token;

  const handleLogout = async () => {
    setLoading(true);
    setMessage("");

    try {
      await axios.post(
        "http://127.0.0.1:8000/logout/",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      sessionStorage.removeItem("session_id");

      removeCookies("access_token", {
        path: "/",
      });

      removeCookies("refresh_token", {
        path: "/",
      });

      setMessage(
        "✅ تم تسجيل الخروج بنجاح!"
      );

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      setMessage(
        "❌ فشل تسجيل الخروج"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="logout-container">
      <button
        className="logout-btn"
        onClick={handleLogout}
        disabled={loading}
      >
        {loading
          ? "جاري تسجيل الخروج..."
          : "تسجيل الخروج"}
      </button>

      {message && (
        <div className="logout-message">
          {message}
        </div>
      )}
    </div>
  );
}

export default Logout;
