import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import '../Css/admin css/admin.css';

function UserDashboard() {
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);

  const [form, setForm] = useState({
    email: '',
    user_type: 'user',
    password: '',
    confirm_password: '',
  });

  const [cookies] = useCookies(['access_token']);
  const token = cookies.access_token;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/users/', {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(res.data.results || []);
    } catch (err) {
      console.error(err);
      setUsers([]);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirm_password) {
      alert('كلمات المرور غير متطابقة!');
      return;
    }

    const payload = {
      email: form.email,
      user_type: form.user_type,
    };

    if (form.password) payload.password = form.password;

    try {
      if (editingUserId) {
        await axios.put(
          `http://127.0.0.1:8000/api/users/${editingUserId}/`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          `http://127.0.0.1:8000/api/users/`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      setEditingUserId(null);
      setForm({
        email: '',
        user_type: 'user',
        password: '',
        confirm_password: '',
      });

      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (user) => {
    setEditingUserId(user.id);
    setForm({
      email: user.email,
      user_type: user.user_type,
      password: '',
      confirm_password: '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد؟')) return;

    await axios.delete(`http://127.0.0.1:8000/api/users/${id}/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchUsers();
  };

return (
  <div className="amazon-dashboard">

    {/* الفورم */}
    <div className="amazon-card">
      <h2 className="amazon-title">إدارة المستخدمين</h2>

      <form className="amazon-form" onSubmit={handleSubmit}>
        <input
          className="amazon-input"
          name="email"
          type="email"
          placeholder="البريد الإلكتروني"
          value={form.email}
          onChange={handleChange}
          required
        />

        <select
          className="amazon-select"
          name="user_type"
          value={form.user_type}
          onChange={handleChange}
        >
          <option value="user">مستخدم</option>
          <option value="admin">مدير</option>
        </select>

        <input
          className="amazon-input"
          name="password"
          type="password"
          placeholder="كلمة المرور"
          value={form.password}
          onChange={handleChange}
        />

        <input
          className="amazon-input"
          name="confirm_password"
          type="password"
          placeholder="تأكيد كلمة المرور"
          value={form.confirm_password}
          onChange={handleChange}
        />

        <button className="amazon-btn-primary" type="submit">
          {editingUserId ? 'تحديث' : 'إضافة مستخدم'}
        </button>
      </form>
    </div>

    {/* الجدول */}
    <div className="amazon-card">
      <h3 className="amazon-subtitle">قائمة المستخدمين</h3>

      <div className="amazon-table-wrapper">
        <table className="amazon-table">
          <thead>
            <tr>
              <th>البريد</th>
              <th>النوع</th>
              <th>تحكم</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td>
                <td>{u.user_type === 'admin' ? 'مدير' : 'مستخدم'}</td>
                <td>
                  <button
                    className="amazon-btn-edit"
                    onClick={() => handleEdit(u)}
                  >
                    تعديل
                  </button>

                  <button
                    className="amazon-btn-delete"
                    onClick={() => handleDelete(u.id)}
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

export default UserDashboard;