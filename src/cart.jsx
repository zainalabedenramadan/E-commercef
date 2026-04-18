import React, { useState, useEffect } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";
import "./Css/cart.css";

function CartButton() {
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [cookies] = useCookies(["access_token"]);
  const token = cookies.access_token;

  useEffect(() => {
    const fetchCarts = async () => {
      if (!token) {
        setError("يجب تسجيل الدخول لعرض السلة.");
        setInitialLoading(false);
        return;
      }

      setInitialLoading(true);
      setError("");

      try {
        const response = await axios.get(
          "http://127.0.0.1:8000/api/cart/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          }
        );

        setCarts(Array.isArray(response.data) ? response.data : []);
      } catch (fetchError) {
        setError(
          fetchError.response?.data?.detail ||
            "فشل جلب بيانات السلة. حاول مرة أخرى لاحقاً"
        );
      } finally {
        setInitialLoading(false);
      }
    };

    fetchCarts();
  }, [token]);

  const handleCreateCart = async () => {
    if (!token) {
      setError("يجب تسجيل الدخول أولاً لإنشاء سلة.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/cart/",
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      setCarts((prev) => [response.data, ...prev]);
      setMessage("✅ تم إنشاء السلة بنجاح.");
    } catch (createError) {
      setError(
        createError.response?.data?.detail ||
          "فشل إنشاء السلة. حاول مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalCarts = carts.length;
  const latestCart = carts[0]?.cartcode || "لا يوجد سلة بعد";

  return (
    <div className="cart-page">
      <section className="cart-hero">
        <div className="cart-heading">
          <p className="cart-label">سلة التسوق</p>
          <h1 className="cart-title">إدارة السلات بسرعة واحترافية</h1>
          <p className="cart-subtitle">
            راجع السلات الحالية وأنشئ سلة جديدة بنقرة واحدة. هذا القسم مصمم ليظهر الحالة الديناميكية بوضوح ويعمل بشكل ممتاز على جميع الشاشات.
          </p>
        </div>

        <button
          type="button"
          className="cart-action-btn"
          onClick={handleCreateCart}
          disabled={loading}
        >
          {loading ? "جارٍ الإنشاء..." : "إنشاء سلة جديدة"}
        </button>
      </section>

      <div className="cart-summary">
        <article className="cart-card">
          <span className="card-title">عدد السلات</span>
          <strong>{totalCarts}</strong>
        </article>
        <article className="cart-card">
          <span className="card-title">آخر سلة</span>
          <strong>{latestCart}</strong>
        </article>
      </div>

      {(message || error) && (
        <div className={`cart-alert ${error ? "error" : "success"}`}>
          {error || message}
        </div>
      )}

      <section className="cart-list-panel">
        <div className="cart-list-header">
          <div>
            <h2>السلات النشطة</h2>
            <p>تحديث تلقائي عند إنشاء سلة جديدة.</p>
          </div>
          <span className="cart-badge">{totalCarts} عنصر</span>
        </div>

        {initialLoading ? (
          <div className="cart-empty state-loading">جاري تحميل السلات...</div>
        ) : totalCarts > 0 ? (
          <div className="cart-grid">
            {carts.map((cart, index) => (
              <article key={cart.cartcode || index} className="cart-card-item">
                <div className="cart-item-row">
                  <span className="item-label">رقم السلة</span>
                  <strong>{cart.cartcode || "غير متوفر"}</strong>
                </div>
                <div className="cart-item-row">
                  <span className="item-label">الحالة</span>
                  <span className="item-value">نشط</span>
                </div>
                {cart.created_at && (
                  <div className="cart-item-row">
                    <span className="item-label">تاريخ الإنشاء</span>
                    <span className="item-value">{new Date(cart.created_at).toLocaleDateString("ar-EG")}</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="cart-empty">
            <h3>لا توجد سلات حتى الآن</h3>
            <p>اضغط على زر "إنشاء سلة جديدة" لبدء تتبع السلات بسرعة.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default CartButton;
