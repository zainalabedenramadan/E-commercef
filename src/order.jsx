import React, { useEffect, useState } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Loading from "./Loading";
import "../src/Css/OrderList.css";

function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({});
  const [cookies] = useCookies([
    "access_token",
    "role",
  ]);

  const token = cookies.access_token;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        // جلب الطلبات
        const ordersRes = await axios.get(
          "http://127.0.0.1:8000/api/orders/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // جلب بيانات البروفايل للمستخدم الحالي
        const profileRes = await axios.get(
          "http://127.0.0.1:8000/api/profile/me/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(ordersRes.data.results || []);
        setProfile(profileRes.data || {});
      } catch (err) {
        console.error("❌ خطأ في جلب البيانات:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handlePay = async (orderId) => {
    setLoading(true);

    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/api/orders/${orderId}/pay/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const redirectUrl = res.data.session_url;

      if (redirectUrl) {
        window.location.href = redirectUrl;
      } else {
        alert("✅ تم الدفع ولكن لم يتم توفير رابط التحويل");
      }
    } catch (err) {
      console.error(err);
      alert("❌ حدث خطأ أثناء محاولة الدفع");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToBack = () => {
    const isAdmin = cookies.role;

    navigate("/company", {
      state: { isAdmin },
    });
  };

  if (loading) {
    return (
      <>
        <Header />
        <Loading />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <div className="order-list-container">
        <h2 className="order-list-title">
          📦 قائمة الطلبات
        </h2>

        <h3 style={{ marginBottom: "20px" }}>
          👤 العميل: {profile?.full_name || "غير متوفر"}
        </h3>

        {orders.length === 0 ? (
          <p className="no-orders">
            لا توجد طلبات حتى الآن.
          </p>
        ) : (
          <div className="order-table-wrapper">
            <table className="order-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>العميل</th>
                  <th>تاريخ الطلب</th>
                  <th>الحالة</th>
                  <th>صورة المنتج الأول</th>
                  <th>الإجراء</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order, index) => (
                  <tr
                    key={order.id}
                    className={
                      index % 2 === 0
                        ? "even-row"
                        : "odd-row"
                    }
                  >
                    <td>{order.id}</td>

                    <td>
                      {profile?.full_name || "غير متوفر"}
                    </td>

                    <td>
                      {order.send_at || "—"}
                    </td>

                    <td
                      className={
                        order.pending_status === "p"
                          ? "pending"
                          : "completed"
                      }
                    >
                      {order.pending_status === "p"
                        ? "قيد الانتظار"
                        : "مكتمل"}
                    </td>

                    <td>
                      {order.items?.length > 0 ? (
                        <img
                          src={`http://127.0.0.1:8000${order.items[0].product.image}`}
                          alt={
                            order.items[0].product.name
                          }
                          className="product-avatar"
                        />
                      ) : (
                        <span className="no-product">
                          لا توجد منتجات
                        </span>
                      )}
                    </td>

                    <td>
                      {order.pending_status ===
                        "p" && (
                        <button
                          className="pay-btn"
                          onClick={() =>
                            handlePay(order.id)
                          }
                        >
                          💳 دفع
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="back-btn-wrapper">
          <button
            className="back-btn"
            onClick={handleGoToBack}
          >
            العودة
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default OrderList;