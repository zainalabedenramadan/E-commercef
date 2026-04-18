import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useCookies } from "react-cookie";
import Loading from "./Loading";
import Header from "./Header";
import Footer from "./Footer";

import "../src/Css/comp.css";

function CompanyForm() {
  const [companies, setCompanies] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [displayedProducts, setDisplayedProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [cookies] = useCookies(["access_token"]);
  const [message, setMessage] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [isResizing, setIsResizing] = useState(false);

  const fetchCompanies = async () => {
    setLoading(true);

    const token = cookies.access_token;
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await axios.get("http://127.0.0.1:8000/api/companies/", {
        headers,
        withCredentials: true,
      });

      setCompanies(res.data.results);

      let arr = [];
      res.data.results.forEach((company) => {
        company.product_types.forEach((type) => {
          arr = [...arr, ...type.products];
        });
      });

      arr = arr.sort(() => Math.random() - 0.5);

      setAllProducts(arr);
      setDisplayedProducts(arr);
    } catch (err) {
      console.error(err);
      setMessage("❌ حدث خطأ أثناء تحميل الشركات.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [cookies]);

  const handleSearch = async () => {
    if (!search.trim()) {
      setDisplayedProducts(allProducts);
      return;
    }

    setLoading(true);

    try {
      const token = cookies.access_token;

      const res = await axios.get(
        `http://127.0.0.1:8000/api/products/?search=${search}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      setDisplayedProducts(res.data.results);
    } catch (err) {
      console.error(err);
      setDisplayedProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async () => {
    if (!imageFile) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      const token = cookies.access_token;

      const res = await axios.post(
        "http://127.0.0.1:8000/upload-image/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      setDisplayedProducts(res.data.products);
    } catch (err) {
      console.error(err);
      setMessage("❌ حدث خطأ أثناء البحث بالصورة.");
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (productId) => {
    navigate(`/product/${productId}`);
  };

  // Sidebar resize logic
  const startResize = () => {
    setIsResizing(true);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;

      let newWidth = e.clientX;

      if (newWidth < 150) newWidth = 150;
      if (newWidth > 500) newWidth = 500;

      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  return (
    <>
      <Header />

      <div className="page-container">
        {/* Sidebar */}
        <aside className="sidebar" style={{ width: sidebarWidth }}>
          <h2 className="sidebar-title">الشركات</h2>

          <div className="sidebar-scroll">
            {companies.map((company, index) => (
              <div key={company.id} className="company-card">
                <button
                  className="company-btn"
                  onClick={() =>
                    setOpenDropdown(
                      openDropdown === index ? null : index
                    )
                  }
                >
                  <span className="company-name">
                    {company.name}
                  </span>

                  <span className="arrow">
                    {openDropdown === index ? "▲" : "▼"}
                  </span>
                </button>

                {openDropdown === index && (
                  <div className="dropdown">
                    {company.product_types.map((type) => (
                      <div
                        key={type.id}
                        className="dropdown-item"
                        onClick={() => {
                          setDisplayedProducts(type.products);
                          setOpenDropdown(null);
                        }}
                      >
                        {type.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* resize handle */}
          <div
            className="resize-handle"
            onMouseDown={startResize}
          />
        </aside>

        {/* Main Content */}
        <main className="main-content" >
          {/* Search Bar */}
          <div className="search-bar-container">
            <div className="search-bar">
              <input
                type="text"
                placeholder="ابحث باسم المنتج أو الرقم"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleSearch()
                }
              />

              <button onClick={handleSearch}>بحث</button>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImageFile(e.target.files[0])
                }
              />

              <button
                onClick={handleImageUpload}
                disabled={!imageFile}
              >
                بحث بصورة
              </button>
            </div>
          </div>

          {message && <p className="error">{message}</p>}

          {/* Loading OR Products */}
          {loading ? (
            <Loading />
          ) : (
            <div className="products-grid">
              {displayedProducts.length > 0 ? (
                displayedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="product-card"
                  >
                    <div className="product-image">
                      <img
                        src={
                          product.image ||
                          "/placeholder.png"
                        }
                        alt={product.name}
                      />
                    </div>

                    <h3>
                      {product.name.split("-")[1] ||
                        product.name}
                    </h3>

                    <button
                      onClick={() =>
                        handleNavigate(product.id)
                      }
                    >
                      عرض التفاصيل
                    </button>
                  </div>
                ))
              ) : (
                <p className="empty">
                  لا توجد منتجات للعرض
                </p>
              )}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </>
  );
}

export default CompanyForm;