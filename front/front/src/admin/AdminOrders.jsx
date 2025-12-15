import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "./admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const AdminOrders = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [editingOrder, setEditingOrder] = useState(null);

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

  const handleDelete = async (orderId, orderUser) => {
    if (
      !window.confirm(
        `Êtes-vous sûr de vouloir supprimer la commande de "${orderUser}" ?`
      )
    ) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/orders/${orderId}`);
      toast.success("Commande supprimée");
      fetchOrders(); // Rafraîchir la liste
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Erreur lors de la suppression";
      toast.error(msg);
    }
  };

  const handleEdit = (order) => {
    setEditingOrder({
      ...order,
      status: order.status || "pending",
    });
  };

  const handleSaveEdit = async () => {
    if (!editingOrder) return;

    try {
      const updateData = {
        status: editingOrder.status,
        notes: editingOrder.notes || "",
        deliveryAddress: editingOrder.deliveryAddress || "",
      };

      await axios.patch(`${API_URL}/orders/${editingOrder._id}`, updateData);
      toast.success("Commande modifiée");
      setEditingOrder(null);
      fetchOrders();
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Erreur lors de la modification";
      toast.error(msg);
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
          <button
            className="admin-btn"
            onClick={fetchOrders}
            disabled={loading}
          >
            {loading ? "Chargement..." : "Rafraîchir"}
          </button>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}

        {/* Modal d'édition des commandes */}
        {editingOrder && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Modifier la commande</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveEdit();
                }}
              >
                <label>
                  Status
                  <select
                    value={editingOrder.status}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        status: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="pending">En attente</option>
                    <option value="processing">En cours</option>
                    <option value="shipped">Expédiée</option>
                    <option value="delivered">Livrée</option>
                    <option value="cancelled">Annulée</option>
                  </select>
                </label>
                <label>
                  Notes
                  <textarea
                    value={editingOrder.notes || ""}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        notes: e.target.value,
                      })
                    }
                    placeholder="Notes optionnelles..."
                  />
                </label>
                <label>
                  Adresse de livraison
                  <textarea
                    value={editingOrder.deliveryAddress || ""}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        deliveryAddress: e.target.value,
                      })
                    }
                    placeholder="Adresse de livraison..."
                  />
                </label>
                <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
                  <button type="submit" className="admin-btn">
                    Sauvegarder
                  </button>
                  <button
                    type="button"
                    className="admin-btn"
                    onClick={() => setEditingOrder(null)}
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
            <span>ID</span>
            <span>Client</span>
            <span>Status</span>
            <span>Total</span>
            <span>Date</span>
            <span>Actions</span>
          </div>
          {orders.map((o) => (
            <div className="admin-table__row" key={o._id}>
              <span>{o._id.substring(0, 8)}...</span>
              <span>{o.user?.email || "N/A"}</span>
              <span>{o.status}</span>
              <span>${o.total}</span>
              <span>{new Date(o.createdAt).toLocaleDateString()}</span>
              <span style={{ display: "flex", gap: "4px" }}>
                <button
                  className="action-btn edit-btn"
                  onClick={() => handleEdit(o)}
                  title="Modifier"
                >
                  ✏️
                </button>
                <button
                  className="action-btn delete-btn"
                  onClick={() =>
                    handleDelete(o._id, o.user?.email || "Utilisateur")
                  }
                  title="Supprimer"
                >
                  🗑️
                </button>
              </span>
            </div>
          ))}
          {!orders.length && !loading && (
            <div className="admin-empty">Aucune commande</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
