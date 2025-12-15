import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const AdminProducts = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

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

  const handleDelete = async (productId, productName) => {
    if (
      !window.confirm(`Êtes-vous sûr de vouloir supprimer "${productName}" ?`)
    ) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/products/${productId}`);
      toast.success("Produit supprimé");
      fetchProducts(); // Rafraîchir la liste
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Erreur lors de la suppression";
      toast.error(msg);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct({
      ...product,
      imagesText: Array.isArray(product.images)
        ? product.images.join(", ")
        : "",
    });
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;

    try {
      const updateData = {
        name: editingProduct.name,
        description: editingProduct.description,
        price: Number(editingProduct.price),
        category: editingProduct.category,
        bestseller: editingProduct.bestseller,
        images: editingProduct.imagesText
          .split(",")
          .map((img) => img.trim())
          .filter(Boolean),
      };

      await axios.patch(
        `${API_URL}/products/${editingProduct._id}`,
        updateData
      );
      toast.success("Produit modifié");
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Erreur lors de la modification";
      toast.error(msg);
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
            <button
              className="admin-btn"
              onClick={() => navigate("/admin/products/new")}
            >
              + Ajouter
            </button>
            <button
              className="admin-btn"
              onClick={fetchProducts}
              disabled={loading}
            >
              {loading ? "Chargement..." : "Rafraîchir"}
            </button>
          </div>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}

        {/* Modal d'édition */}
        {editingProduct && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Modifier le produit</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveEdit();
                }}
              >
                <label>
                  Nom
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </label>
                <label>
                  Description
                  <textarea
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: e.target.value,
                      })
                    }
                    required
                  />
                </label>
                <label>
                  Prix
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: e.target.value,
                      })
                    }
                    required
                  />
                </label>
                <label>
                  Catégorie
                  <input
                    type="text"
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value,
                      })
                    }
                    required
                  />
                </label>
                <label>
                  Images (URLs séparées par des virgules)
                  <input
                    type="text"
                    value={editingProduct.imagesText}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        imagesText: e.target.value,
                      })
                    }
                  />
                </label>
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={editingProduct.bestseller}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        bestseller: e.target.checked,
                      })
                    }
                  />
                  Bestseller
                </label>
                <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
                  <button type="submit" className="admin-btn">
                    Sauvegarder
                  </button>
                  <button
                    type="button"
                    className="admin-btn"
                    onClick={() => setEditingProduct(null)}
                    style={{ backgroundColor: "#6b7280" }}
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="admin-table">
          <div className="admin-table__row admin-table__head">
            <span>Nom</span>
            <span>Catégorie</span>
            <span>Prix</span>
            <span>Best</span>
            <span>Créé</span>
            <span>Actions</span>
          </div>
          {products.map((p) => (
            <div className="admin-table__row" key={p._id}>
              <span>{p.name}</span>
              <span>{p.category}</span>
              <span>${p.price}</span>
              <span>{p.bestseller ? "Oui" : "Non"}</span>
              <span>{new Date(p.createdAt).toLocaleDateString()}</span>
              <span style={{ display: "flex", gap: "4px" }}>
                <button
                  className="action-btn edit-btn"
                  onClick={() => handleEdit(p)}
                  title="Modifier"
                >
                  ✏️
                </button>
                <button
                  className="action-btn delete-btn"
                  onClick={() => handleDelete(p._id, p.name)}
                  title="Supprimer"
                >
                  🗑️
                </button>
              </span>
            </div>
          ))}
          {!products.length && !loading && (
            <div className="admin-empty">Aucun produit</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;
