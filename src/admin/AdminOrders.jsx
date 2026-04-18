import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import '../Css/admin css/adminorder.css';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [cookies] = useCookies(['access_token']);
  const token = cookies.access_token;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/orders/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.results || []);
      setSelectedOrders([]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectOrder = (id) => {
    setSelectedOrders((prev) =>
      prev.includes(id)
        ? prev.filter((orderId) => orderId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map((order) => order.id));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedOrders.length === 0) {
      alert('يرجى تحديد طلب واحد على الأقل');
      return;
    }

    if (!window.confirm('هل أنت متأكد من حذف الطلبات المحددة؟')) return;

    try {
      await Promise.all(
        selectedOrders.map((id) =>
          axios.delete(`http://127.0.0.1:8000/api/orders/${id}/`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      );

      fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;

    await axios.delete(`http://127.0.0.1:8000/api/orders/${id}/`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchOrders();
  };

  const statusLabels = {
    p: 'قيد الانتظار',
    C: 'مكتمل',
    f: 'فشل',
  };

  const calculateTotalPrice = (items) => {
    if (!Array.isArray(items)) return 0;

    return items
      .reduce(
        (total, item) =>
          total + Number(item.product?.price || 0) * item.quantity,
        0
      )
      .toFixed(2);
  };

  return (
    <div className="amazon-dashboard">
      <h2 className="amazon-title">📦 إدارة الطلبات</h2>

      <button
        className="amazon-btn-delete"
        onClick={handleDeleteSelected}
        style={{ marginBottom: '15px' }}
      >
        حذف المحدد
      </button>

      <div className="amazon-card">
        <div className="amazon-table-wrapper">
          <table className="amazon-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={
                      orders.length > 0 &&
                      selectedOrders.length === orders.length
                    }
                    onChange={handleSelectAll}
                  />
                </th>
                <th>رقم الطلب</th>
                <th>المالك</th>
                <th>الحالة</th>
                <th>تاريخ الاستقبال</th>
                <th>تاريخ الإرسال</th>
                <th>الإجمالي</th>
                <th>تحكم</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(order.id)}
                      onChange={() => handleSelectOrder(order.id)}
                    />
                  </td>

                  <td>{order.id}</td>
                  <td>{order.ownername}</td>

                  <td
                    className={`amazon-status amazon-status-${order.pending_status}`}
                  >
                    {statusLabels[order.pending_status]}
                  </td>

                  <td>{order.complete_at || '—'}</td>
                  <td>{order.send_at || '—'}</td>
                  <td>${calculateTotalPrice(order.items)}</td>

                  <td>
                    <button
                      className="amazon-btn-delete"
                      onClick={() => handleDelete(order.id)}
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

export default AdminOrders;