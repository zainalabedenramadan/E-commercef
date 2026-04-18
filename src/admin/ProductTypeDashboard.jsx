import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import '../Css/admin css/producttypedashboard.css';

function ProductTypeDashboard() {
  const [types, setTypes] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({ name: '', company: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [cookies] = useCookies(['access_token']);
  const token = cookies.access_token;

  useEffect(() => {
    fetchTypes();
    fetchCompanies();
  }, []);

  const fetchTypes = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://127.0.0.1:8000/api/product-types/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTypes(res.data.results || []);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    const res = await axios.get('http://127.0.0.1:8000/api/companies/', {
      headers: { Authorization: `Bearer ${token}` },
    });
    setCompanies(res.data.results || []);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: form.name,
      company: Number(form.company),
    };

    const url = editingId
      ? `http://127.0.0.1:8000/api/product-types/${editingId}/`
      : `http://127.0.0.1:8000/api/product-types/`;

    const method = editingId ? axios.put : axios.post;

    await method(url, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });

    setForm({ name: '', company: '' });
    setEditingId(null);
    fetchTypes();
  };

  const handleEdit = (t) => {
    setEditingId(t.id);
    setForm({
      name: t.name,
      company: String(t.company),
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف هذا النوع؟')) return;

    await axios.delete(`http://127.0.0.1:8000/api/product-types/${id}/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchTypes();
  };

  const getCompanyName = (id) => {
    return companies.find((c) => c.id === id)?.name || '—';
  };
return (
  <div className="amazon-dashboard">

    <h2 className="amazon-title">🏷️ إدارة أنواع المنتجات</h2>

    <div className="amazon-card">

      {loading && (
        <div className="amazon-loading">⏳ Loading...</div>
      )}

      <form className="amazon-form" onSubmit={handleSubmit}>
        <input
          className="amazon-input"
          name="name"
          placeholder="اسم النوع"
          value={form.name}
          onChange={handleChange}
        />

        <select
          className="amazon-select"
          name="company"
          value={form.company}
          onChange={handleChange}
        >
          <option value="">اختر الشركة</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          className="amazon-btn-primary"
          type="submit"
        >
          {editingId ? 'تحديث' : 'إضافة'}
        </button>
      </form>

      {/* الجدول */}
      <div className="amazon-table-wrapper">
        <table className="amazon-table">
          <thead>
            <tr>
              <th>النوع</th>
              <th>الشركة</th>
              <th>تحكم</th>
            </tr>
          </thead>

          <tbody>
            {types.map((t) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td>{getCompanyName(t.company)}</td>
                <td>
                  <button
                    className="amazon-btn-edit"
                    onClick={() => handleEdit(t)}
                  >
                    تعديل
                  </button>

                  <button
                    className="amazon-btn-delete"
                    onClick={() => handleDelete(t.id)}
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

export default ProductTypeDashboard;