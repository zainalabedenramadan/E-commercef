import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import { useNavigate } from 'react-router-dom';
import '../Css/admin css/admincart.css';

const AdminCarts = () => {
  const [carts, setCarts] = useState([]);
  const [filteredCarts, setFilteredCarts] = useState([]);
  const [search, setSearch] = useState('');

  // 🔥 بحث داخل كل سلة (حسب cartcode)
  const [itemSearch, setItemSearch] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cookies] = useCookies(['access_token']);
  const navigate = useNavigate();

  useEffect(() => {
    const token = cookies.access_token;

    if (!token) {
      setError('❌ يجب تسجيل الدخول كأدمن');
      setLoading(false);
      return;
    }

    axios
      .get('http://127.0.0.1:8000/api/cart/', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const data = res.data.results || [];
        setCarts(data);
        setFilteredCarts(data);
        setLoading(false);
      })
      .catch(() => {
        setError('حدث خطأ أثناء جلب السلال');
        setLoading(false);
      });
  }, [cookies.access_token]);

  // 🔍 بحث المستخدم (عام)
  const handleSearchUser = () => {
    if (!search.trim()) {
      setFilteredCarts(carts);
      return;
    }

    const filtered = carts.filter((cart) =>
      cart.user?.toLowerCase().includes(search.toLowerCase())
    );

    setFilteredCarts(filtered);
  };

  // 🔍 تحديث بحث المنتجات داخل السلة
  const handleItemSearch = (cartcode, value) => {
    setItemSearch((prev) => ({
      ...prev,
      [cartcode]: value,
    }));
  };

  const handleRemoveItem = (cartcode, itemId) => {
    const token = cookies.access_token;

    axios
      .delete(
        `http://127.0.0.1:8000/api/cart/${cartcode}/removeitem/${itemId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(() => {
        setCarts((prev) =>
          prev.map((cart) =>
            cart.cartcode === cartcode
              ? {
                  ...cart,
                  items: cart.items.filter((i) => i.id !== itemId),
                }
              : cart
          )
        );
      });
  };

  const handleDeleteCart = (cartcode) => {
    const token = cookies.access_token;

    axios
      .delete(
        `http://127.0.0.1:8000/api/cart/${cartcode}/deletecart/`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(() => {
        setCarts((prev) =>
          prev.filter((c) => c.cartcode !== cartcode)
        );
        setFilteredCarts((prev) =>
          prev.filter((c) => c.cartcode !== cartcode)
        );
      });
  };

  if (loading) return <div className="loader">⏳ Loading...</div>;
  if (error) return <div className="error">{error}</div>;
return (
  <div className="amazon-dashboard">

    <h2 className="amazon-title">🛒 قائمة السلال (إدارة)</h2>

    {/* البحث العام */}
    <div className="amazon-search-box">
      <input
        className="amazon-input"
        placeholder="ابحث باسم المستخدم..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button
        className="amazon-btn-primary"
        onClick={handleSearchUser}
      >
        بحث
      </button>

      <button
        className="amazon-btn-delete"
        onClick={() => {
          setSearch('');
          setFilteredCarts(carts);
        }}
      >
        إلغاء
      </button>
    </div>

    {/* كل السلال */}
    <div className="amazon-carts-wrapper">
      {filteredCarts.length === 0 ? (
        <p className="amazon-empty">لا توجد نتائج</p>
      ) : (
        filteredCarts.map((cart) => {
          const productSearch = itemSearch[cart.cartcode] || '';

          const filteredItems = cart.items.filter((item) =>
            item.product.name
              ?.toLowerCase()
              .includes(productSearch.toLowerCase())
          );

          return (
            <div className="amazon-card" key={cart.cartcode}>

              <div className="amazon-cart-info">
                <strong>المستخدم:</strong> {cart.user} <br />
                <strong>رقم السلة:</strong> {cart.cartcode}
              </div>

              {/* بحث داخل السلة */}
              <div className="amazon-search-box">
                <input
                  className="amazon-input"
                  placeholder="ابحث عن منتج داخل السلة..."
                  value={productSearch}
                  onChange={(e) =>
                    handleItemSearch(cart.cartcode, e.target.value)
                  }
                />

                <button
                  className="amazon-btn-delete"
                  onClick={() =>
                    handleItemSearch(cart.cartcode, '')
                  }
                >
                  إلغاء
                </button>
              </div>

              <div className="amazon-table-wrapper">
                <table className="amazon-table">
                  <thead>
                    <tr>
                      <th>الصورة</th>
                      <th>المنتج</th>
                      <th>الشركة</th>
                      <th>الكمية</th>
                      <th>السعر</th>
                      <th>الإجمالي</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <img
                            className="amazon-product-image"
                            src={item.product.image}
                            alt=""
                          />
                        </td>

                        <td>{item.product.name}</td>
                        <td>{item.product.company_name}</td>
                        <td>{item.quantity}</td>
                        <td>{item.product.price}</td>
                        <td>{item.Sub_total}</td>

                        <td>
                          <button
                            className="amazon-btn-delete"
                            onClick={() =>
                              handleRemoveItem(cart.cartcode, item.id)
                            }
                          >
                            حذف
                          </button>

                          {item.product?.id && (
                            <button
                              className="amazon-btn-primary"
                              onClick={() =>
                                navigate(`/product/${item.product.id}`)
                              }
                            >
                              تعديل
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="amazon-total">
                💰 المجموع: {cart.grand_total}
              </div>

              <button
                className="amazon-btn-delete"
                onClick={() => handleDeleteCart(cart.cartcode)}
              >
                حذف السلة بالكامل
              </button>
            </div>
          );
        })
      )}
    </div>
  </div>
);
};

export default AdminCarts;