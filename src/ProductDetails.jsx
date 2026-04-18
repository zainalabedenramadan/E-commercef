import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCookies } from "react-cookie";
import Header from "./Header";
import Footer from "./Footer";
import "../src/Css/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [selectedCartId, setSelectedCartId] = useState(null);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cookies] = useCookies(["access_token"]);
  const [justCreatedCart, setJustCreatedCart] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    axios
      .get(`http://127.0.0.1:8000/api/products/${id}/`)
      .then((res) => setProduct(res.data))
      .catch((err) => console.error("خطأ في جلب تفاصيل المنتج:", err));
  }, [id]);

  useEffect(() => {
    const token = cookies.access_token;
    if (!token) return;

    const fetchUserAndCart = async () => {
      try {
        const userResponse = await axios.get("http://127.0.0.1:8000/mee/", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        const userEmail = userResponse.data.email;

        const cartResponse = await axios.get(
          "http://127.0.0.1:8000/api/cart/",
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        const userCarts = cartResponse.data.results.filter(
          (cart) => cart.user === userEmail
        );

        if (userCarts.length > 0) {
          setSelectedCartId(userCarts[0].cartcode);
          setJustCreatedCart(userCarts[0]);
        }
      } catch (err) {
        console.error("خطأ في جلب بيانات المستخدم أو السلة:", err);
      }
    };

    fetchUserAndCart();
  }, [cookies.access_token]);

  const increaseQuantity = () => setQuantity((q) => q + 1);
  const decreaseQuantity = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  const handleAddToCart = async () => {
    const token = cookies.access_token;
    if (!token) {
      alert("❌ يجب تسجيل الدخول أولاً");
      return;
    }
    setIsLoading(true);


    try {
      let cartId = selectedCartId;

      if (!cartId) {
        const createResponse = await axios.post(
          "http://127.0.0.1:8000/api/cart/",
          {},
          { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
        );
        cartId = createResponse.data.cartcode;
        setSelectedCartId(cartId);
        setJustCreatedCart(createResponse.data);
      }

      await axios.post(
        `http://127.0.0.1:8000/api/cart/${cartId}/additems/`,
        { product_id: product.id, quantity },
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
      );
    } catch (err) {
      console.error("❌ خطأ أثناء التعامل مع السلة أو إضافة المنتج:", err);
      setError("حدث خطأ أثناء إضافة المنتج للسلة.");
    }
    finally {
    setIsLoading(false);
  }
  };

  const handleViewOrders = () => navigate("/orders");

  if (!product) {
    return (
      <>
        <Header />
        <div className="product-loading">
          <p>جارٍ تحميل تفاصيل المنتج...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <div className="product-details-container">
        {/* Left - Product Image */}
        <div className="product-image-section">
          <img src={product.image} alt={product.name} />
        </div>

        {/* Right - Product Info */}
        <div className="product-info-section">
          <h1 className="product-title">{product.name.split("-")[1]}</h1>

          <div className="product-price">
            <strong>السعر:</strong> ${product.price} 
          </div>

          <div className="quantity-control">
            <button onClick={decreaseQuantity} disabled={quantity <= 1}>
              -
            </button>
            <span>{quantity}</span>
            <button onClick={increaseQuantity}>+</button>
          </div>

          <div className="product-additional-info">
            <div className="info-box">
              <strong>الوصف:</strong> {product.content}
            </div>
            <div className="info-box">
              <strong>النوع:</strong> {product.producttype}
            </div>
            <div className="info-box">
              <strong>الشركة:</strong> {product.company_name}
            </div>
          </div>

          <div className="buttons-container">
<button
  className="btn primary"
  onClick={handleAddToCart}
  disabled={isLoading}
>
  {isLoading ? <span className="spinner"></span> : "إضافة إلى السلة"}
</button>
            {selectedCartId && (
              <button
                className="btn success"
                onClick={() => navigate(`/cart/${selectedCartId}`)}
              >
                عرض محتويات السلة
              </button>
            )}
            <button className="btn warning" onClick={handleViewOrders}>
              عرض الطلبات
            </button>
          </div>

          {error && <div className="alert error">{error}</div>}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default ProductDetails;