import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import '../Css/admin css/companyDashboard.css';

function CompanyDashboard() {
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({ name: '' });
  const [editingId, setEditingId] = useState(null);

  const [cookies] = useCookies(['access_token']);
  const token = cookies.access_token;

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/companies/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCompanies(res.data.results || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setForm({ name: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = editingId
      ? `http://127.0.0.1:8000/api/companies/${editingId}/`
      : `http://127.0.0.1:8000/api/companies/`;

    const method = editingId ? axios.put : axios.post;

    try {
      await method(url, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setForm({ name: '' });
      setEditingId(null);
      fetchCompanies();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (company) => {
    setForm({ name: company.name });
    setEditingId(company.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف الشركة؟')) return;

    await axios.delete(
      `http://127.0.0.1:8000/api/companies/${id}/`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchCompanies();
  };
return (
  <div className="amazon-dashboard">

    <div className="amazon-card">
      <h2 className="amazon-title">🏢 إدارة الشركات</h2>

      <form className="amazon-form" onSubmit={handleSubmit}>
        <input
          className="amazon-input"
          type="text"
          placeholder="اسم الشركة"
          value={form.name}
          onChange={handleChange}
          required
        />

        <button className="amazon-btn-primary" type="submit">
          {editingId ? 'تحديث' : 'إضافة'}
        </button>
      </form>

      {/* الجدول */}
      <div className="amazon-table-wrapper">
        <table className="amazon-table">
          <thead>
            <tr>
              <th>اسم الشركة</th>
              <th>تحكم</th>
            </tr>
          </thead>

          <tbody>
            {companies.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>

                <td>
                  <button
                    className="amazon-btn-edit"
                    onClick={() => handleEdit(c)}
                  >
                    تعديل
                  </button>

                  <button
                    className="amazon-btn-delete"
                    onClick={() => handleDelete(c.id)}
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

export default CompanyDashboard;