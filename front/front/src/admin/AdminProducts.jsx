import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const AdminProducts = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [products, setProducts] = useState([]);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get(`${API_URL}/products`);
      setProducts(data?.data?.products || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur chargement produits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="admin-content">
      <div className="admin-card">
        <div className="admin-card__header">
          <h2>Produits</h2>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="admin-btn" onClick={() => navigate("/admin/products/new")}>
              + Ajouter
            </button>
            <button className="admin-btn" onClick={fetchProducts} disabled={loading}>
              {loading ? "Chargement..." : "Rafraîchir"}
            </button>
          </div>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <div className="admin-table">
          <div className="admin-table__row admin-table__head">
            <span>Nom</span>
            <span>Catégorie</span>
            <span>Prix</span>
            <span>Best</span>
            <span>Créé</span>
          </div>
          {products.map((p) => (
            <div className="admin-table__row" key={p._id}>
              <span>{p.name}</span>
              <span>{p.category}</span>
              <span>${p.price}</span>
              <span>{p.bestseller ? "Oui" : "Non"}</span>
              <span>{new Date(p.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
          {!products.length && !loading && <div className="admin-empty">Aucun produit</div>}
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;

