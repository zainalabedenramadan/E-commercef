import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCookies } from "react-cookie";
import Header from "./Header";
import Footer from "./Footer";
import Loading from "./Loading";
import "../src/Css/add.css";

function CartDetails() {
  const { cartcode } = useParams();
  const [cart, setCart] = useState(null);
  const [error, setError] = useState(null);
  const [cookies] = useCookies(["access_token"]);
  const navigate = useNavigate();

  const [editingItemId, setEditingItemId] = useState(null);
  const [editedQuantity, setEditedQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      const token = cookies.access_token;
      if (!token) return;

      setLoading(true);

      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/api/cart/${cartcode}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        setCart(res.data);
      } catch {
        setError("لا يمكن جلب تفاصيل السلة حالياً.");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [cartcode, cookies.access_token]);

  const handleRemoveItem = async (itemId) => {
    const token = cookies.access_token;
    if (!token) return;

    setLoading(true);

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/cart/${cartcode}/removeitem/${itemId}/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setCart((prev) => {
        const updated = prev.items.filter((i) => i.id !== itemId);
        const total = updated.reduce((sum, i) => sum + i.Sub_total, 0);

        return {
          ...prev,
          items: updated,
          grand_total: total,
        };
      });
    } catch {
      alert("❌ حدث خطأ أثناء الحذف");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId) => {
    const token = cookies.access_token;
    if (!token) return;

    setLoading(true);

    try {
      await axios.post(
        `http://127.0.0.1:8000/api/cart/${cartcode}/updateitem/${productId}/`,
        { quantity: editedQuantity },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      setCart((prevCart) => {
        const updated = prevCart.items.map((item) =>
          item.product.id === productId
            ? {
                ...item,
                quantity: editedQuantity,
                Sub_total: editedQuantity * item.product.price,
              }
            : item
        );

        const total = updated.reduce((sum, i) => sum + i.Sub_total, 0);

        return {
          ...prevCart,
          items: updated,
          grand_total: total,
        };
      });

      setEditingItemId(null);
    } catch {
      alert("❌ خطأ أثناء تعديل الكمية");
    } finally {
      setLoading(false);
    }
  };

  const handleConvertToOrder = async () => {
    const token = cookies.access_token;
    if (!token) return;

    setLoading(true);

    try {
      await axios.post(
        `http://127.0.0.1:8000/api/orders/`,
        { cart_id: cartcode },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      navigate("/orders");
    } catch {
      alert("❌ فشل تحويل السلة إلى طلب");
    } finally {
      setLoading(false);
    }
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

  if (!cart) {
    return (
      <>
        <Header />
        <div className="empty">لا توجد بيانات للسلة</div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <div className="cart-container">
        <h2 className="cart-title">🛒 تفاصيل السلة</h2>

        {cart.items?.length > 0 ? (
          cart.items.map((item) => (
            <div key={item.id} className="cart-item">
              <img
                src={item.product.image}
                alt={item.product.name}
                className="product-image-add"
              />

              <div className="product-info">
                <div className="product-details-box">
                  <h3 className="product-name">
                    {item.product.name.split("-")[1] ||
                      item.product.name}
                  </h3>

                  <p className="product-line">
                    <strong>الشركة:</strong>{" "}
                    {item.product.company_name}
                  </p>

                  <p className="product-line">
                    <strong>الكمية:</strong> {item.quantity}
                  </p>

                  <p className="product-line">
                    <strong>السعر:</strong>{" "}
                    $ {item.product.price}
                  </p>

                  <p className="subtotal">
                    <strong>المجموع:</strong>{" "}
                   $ {item.Sub_total} 
                  </p>
                </div>

                <div className="buttons">
                  <button
                    className="btn view"
                    onClick={() =>
                      navigate(`/product/${item.product.id}`)
                    }
                  >
                    🔍 عرض المنتج
                  </button>

                  <button
                    className="btn edit"
                    onClick={() => {
                      setEditingItemId(item.id);
                      setEditedQuantity(item.quantity);
                    }}
                  >
                    ✏️ تعديل الكمية
                  </button>

                  <button
                    className="btn delete"
                    onClick={() =>
                      handleRemoveItem(item.id)
                    }
                  >
                    🗑️ حذف
                  </button>
                </div>

                {editingItemId === item.id && (
                  <div className="edit-section">
                    <input
                      type="number"
                      min="1"
                      value={editedQuantity}
                      onChange={(e) =>
                        setEditedQuantity(
                          Math.max(1, Number(e.target.value))
                        )
                      }
                    />

                    <div className="buttons">
                      <button
                        className="btn save"
                        onClick={() =>
                          handleUpdateQuantity(item.product.id)
                        }
                      >
                        💾 حفظ
                      </button>

                      <button
                        className="btn cancel"
                        onClick={() =>
                          setEditingItemId(null)
                        }
                      >
                        ❌ إلغاء
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="empty">السلة فارغة</p>
        )}

        <div className="total-box">
          💰 الإجمالي:$ {cart.grand_total}
        </div>

        <div className="bottom-buttons">
          <button
            className="btn back"
            onClick={() => navigate(-1)}
          >
            🔙 العودة
          </button>

          <button
            className="btn order"
            onClick={handleConvertToOrder}
          >
            🧾 تحويل السلة إلى طلب
          </button>
        </div>

        {error && <div className="error">{error}</div>}
      </div>

      <Footer />
    </>
  );
}

export default CartDetails;