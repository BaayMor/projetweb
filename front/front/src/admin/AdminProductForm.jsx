import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const AdminProductForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    bestseller: false,
    images: "",
  });
  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();

      // Ajouter les champs du produit
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", Number(form.price));
      formData.append("category", form.category);
      formData.append("bestseller", form.bestseller);

      // Si des fichiers sont sélectionnés, les ajouter au FormData
      if (selectedFiles.length > 0) {
        selectedFiles.forEach((file) => {
          formData.append("images", file);
        });
      } else if (form.images) {
        // Sinon, utiliser les URLs saisies manuellement
        const imageUrls = form.images
          .split(",")
          .map((i) => i.trim())
          .filter(Boolean);
        formData.append("images", JSON.stringify(imageUrls));
      }

      await axios.post(`${API_URL}/products`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Produit créé");
      navigate("/admin/products");
    } catch (err) {
      const msg = err?.response?.data?.message || "Erreur création produit";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-content">
      <div className="admin-card">
        <div className="admin-card__header">
          <h2>Ajouter un produit</h2>
          <button
            className="admin-btn"
            onClick={() => navigate("/admin/products")}
          >
            Retour à la liste
          </button>
        </div>
        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            Nom
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>
          <div className="admin-grid-2">
            <label>
              Prix
              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Catégorie
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <h4>Images du produit</h4>
            <label>
              Uploader des images locales (recommandé)
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                style={{ marginTop: "8px" }}
              />
              {selectedFiles.length > 0 && (
                <div
                  style={{ marginTop: "8px", fontSize: "14px", color: "#666" }}
                >
                  {selectedFiles.length} fichier(s) sélectionné(s)
                </div>
              )}
            </label>

            <p style={{ margin: "8px 0", fontSize: "14px", color: "#666" }}>
              OU
            </p>

            <label>
              URLs d'images (séparées par des virgules)
              <input
                type="text"
                name="images"
                placeholder="https://... , https://..."
                value={form.images}
                onChange={handleChange}
                disabled={selectedFiles.length > 0}
              />
            </label>
          </div>
          <label className="admin-checkbox">
            <input
              type="checkbox"
              name="bestseller"
              checked={form.bestseller}
              onChange={handleChange}
            />
            Bestseller
          </label>
          <button className="admin-btn" type="submit" disabled={loading}>
            {loading ? "En cours..." : "Créer"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminProductForm;
