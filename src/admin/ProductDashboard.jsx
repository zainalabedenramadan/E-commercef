import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import '../Css/admin css/productdashboard.css';

function ProductDashboard() {
  const [products, setProducts] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    content: '',
    image: null,
    product_type: '',
    imagePreview: null,
  });

  const [editingId, setEditingId] = useState(null);
  const [cookies] = useCookies(['access_token']);
  const token = cookies.access_token;

  useEffect(() => {
    fetchProducts();
    fetchTypes();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://127.0.0.1:8000/api/products/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data.results || []);
    } finally {
      setLoading(false);
    }
  };

  const fetchTypes = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/product-types/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTypes(res.data.results || []);
    } catch (e) {
      console.log(e);
    }
  };

  const handleChange = (e) => {
    const { name, value, files, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value,
    }));

    if (type === 'file') {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({
          ...prev,
          imagePreview: reader.result,
        }));
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append('name', form.name);
    data.append('price', form.price);
    data.append('description', form.description);
    data.append('content', form.content);
    data.append('product_type', form.product_type);
    if (form.image) data.append('image', form.image);

    const url = editingId
      ? `http://127.0.0.1:8000/api/productsput/${editingId}/`
      : `http://127.0.0.1:8000/api/products/`;

    const method = editingId ? axios.put : axios.post;

    try {
      setLoading(true);

      await method(url, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setForm({
        name: '',
        price: '',
        description: '',
        content: '',
        image: null,
        product_type: '',
        imagePreview: null,
      });

      setEditingId(null);
      fetchProducts();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      price: p.price,
      description: p.description,
      content: p.content,
      image: null,
      product_type: p.product_type,
      imagePreview: p.image,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف المنتج؟')) return;

    await axios.delete(`http://127.0.0.1:8000/api/products/${id}/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchProducts();
  };

  const getTypeName = (id) => {
    return types.find((t) => t.id === id)?.name || '—';
  };
return (
  <div className="amazon-dashboard">

    <h2 className="amazon-title">🛒 إدارة المنتجات</h2>

    {/* الفورم */}
    <div className="amazon-card">

      {loading && (
        <div className="amazon-loading">⏳ Loading...</div>
      )}

      <form className="amazon-form" onSubmit={handleSubmit}>
        <input
          className="amazon-input"
          name="name"
          placeholder="اسم المنتج"
          value={form.name}
          onChange={handleChange}
        />

        <input
          className="amazon-input"
          name="price"
          type="number"
          placeholder="السعر"
          value={form.price}
          onChange={handleChange}
        />

        <select
          className="amazon-select"
          name="product_type"
          value={form.product_type}
          onChange={handleChange}
        >
          <option value="">اختر التصنيف</option>
          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <textarea
          className="amazon-textarea"
          name="description"
          placeholder="الوصف"
          value={form.description}
          onChange={handleChange}
        />

        <textarea
          className="amazon-textarea"
          name="content"
          placeholder="المحتوى"
          value={form.content}
          onChange={handleChange}
        />

        <input
          className="amazon-file-input amazon-full"
          type="file"
          name="image"
          onChange={handleChange}
        />

        {form.imagePreview && (
          <img
            className="amazon-preview-image"
            src={form.imagePreview}
            alt="preview"
          />
        )}

        <button
          className="amazon-btn-primary amazon-full"
          type="submit"
        >
          {editingId ? 'تحديث المنتج' : 'إضافة المنتج'}
        </button>
      </form>
    </div>

    {/* الجدول */}
    <div className="amazon-card">
      <div className="amazon-table-wrapper">
        <table className="amazon-table">
          <thead>
            <tr>
              <th>اسم</th>
              <th>سعر</th>
              <th>صورة</th>
              <th>تصنيف</th>
              <th>تحكم</th>
            </tr>
          </thead>

          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.price}</td>
                <td>
                  {p.image && (
                    <img
                      className="amazon-product-image"
                      src={p.image}
                      alt=""
                    />
                  )}
                </td>
                <td>{getTypeName(p.product_type)}</td>
                <td>
                  <button
                    className="amazon-btn-edit"
                    onClick={() => handleEdit(p)}
                  >
                    تعديل
                  </button>

                  <button
                    className="amazon-btn-delete"
                    onClick={() => handleDelete(p.id)}
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

  </div>
);
}

export default ProductDashboard;