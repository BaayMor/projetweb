import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [pRes, oRes, uRes] = await Promise.all([
        axios.get(`${API_URL}/products`),
        axios.get(`${API_URL}/orders`),
        axios.get(`${API_URL}/users`),
      ]);
      setProducts(pRes?.data?.data?.products || []);
      setOrders(oRes?.data?.data?.orders || []);
      setUsers(uRes?.data?.data?.users || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur chargement données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const stats = useMemo(
    () => ({
      products: products.length,
      orders: orders.length,
      users: users.length,
      revenue: orders.reduce((sum, o) => sum + (o.total || 0), 0),
    }),
    [products, orders, users]
  );

  return (
    <div className="admin-content">
      <div className="admin-card">
        <div className="admin-card__header">
          <h2>Dashboard admin</h2>
          <button className="admin-btn" onClick={fetchAll} disabled={loading}>
            {loading ? "Chargement..." : "Rafraîchir"}
          </button>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <div className="admin-grid-2">
          <div className="admin-card">
            <h3>Produits</h3>
            <p>{stats.products}</p>
          </div>
          <div className="admin-card">
            <h3>Commandes</h3>
            <p>{stats.orders}</p>
          </div>
          <div className="admin-card">
            <h3>Utilisateurs</h3>
            <p>{stats.users}</p>
          </div>
          <div className="admin-card">
            <h3>Revenus (total commandes)</h3>
            <p>${stats.revenue.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <h3>Derniers produits</h3>
        </div>
        <div className="admin-table">
          <div className="admin-table__row admin-table__head">
            <span>Nom</span>
            <span>Catégorie</span>
            <span>Prix</span>
            <span>Best</span>
          </div>
          {products.slice(0, 5).map((p) => (
            <div className="admin-table__row" key={p._id}>
              <span>{p.name}</span>
              <span>{p.category}</span>
              <span>${p.price}</span>
              <span>{p.bestseller ? "Oui" : "Non"}</span>
            </div>
          ))}
          {!products.length && <div className="admin-empty">Aucun produit</div>}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <h3>Dernières commandes</h3>
        </div>
        <div className="admin-table">
          <div className="admin-table__row admin-table__head">
            <span>ID</span>
            <span>Client</span>
            <span>Status</span>
            <span>Total</span>
          </div>
          {orders.slice(0, 5).map((o) => (
            <div className="admin-table__row" key={o._id}>
              <span>{o._id}</span>
              <span>{o.user?.email || "N/A"}</span>
              <span>{o.status}</span>
              <span>${o.total}</span>
            </div>
          ))}
          {!orders.length && <div className="admin-empty">Aucune commande</div>}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <h3>Utilisateurs récents</h3>
        </div>
        <div className="admin-table">
          <div className="admin-table__row admin-table__head">
            <span>Nom</span>
            <span>Email</span>
            <span>Rôle</span>
          </div>
          {users.slice(0, 5).map((u) => (
            <div className="admin-table__row" key={u._id}>
              <span>{u.name}</span>
              <span>{u.email}</span>
              <span>{u.role}</span>
            </div>
          ))}
          {!users.length && <div className="admin-empty">Aucun utilisateur</div>}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

