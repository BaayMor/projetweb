import React, { useEffect, useState } from "react";
import axios from "axios";
import "./admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const AdminOrders = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get(`${API_URL}/orders`);
      setOrders(data?.data?.orders || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur chargement commandes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="admin-content">
      <div className="admin-card">
        <div className="admin-card__header">
          <h2>Commandes</h2>
          <button className="admin-btn" onClick={fetchOrders} disabled={loading}>
            {loading ? "Chargement..." : "Rafraîchir"}
          </button>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <div className="admin-table">
          <div className="admin-table__row admin-table__head">
            <span>ID</span>
            <span>Client</span>
            <span>Status</span>
            <span>Total</span>
            <span>Date</span>
          </div>
          {orders.map((o) => (
            <div className="admin-table__row" key={o._id}>
              <span>{o._id}</span>
              <span>{o.user?.email || "N/A"}</span>
              <span>{o.status}</span>
              <span>${o.total}</span>
              <span>{new Date(o.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
          {!orders.length && !loading && <div className="admin-empty">Aucune commande</div>}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;

