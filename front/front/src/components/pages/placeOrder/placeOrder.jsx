import React, { useContext, useMemo, useState } from 'react';
import './placeOrder.css';
import axios from 'axios';
import { StoreContext } from '../../../context/StoreContext';
import { useAuth } from '../../../context/AuthContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { cartItems, foodList, getTotalCartAmount } = useContext(StoreContext);
  const { isAuthenticated } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const orderItems = useMemo(() => {
    return Object.entries(cartItems).flatMap(([productId, qty]) => {
      if (qty > 0) {
        const product = foodList.find((p) => p._id === productId);
        const price = product?.price ?? 0;
        return [{ product: productId, quantity: qty, price }];
      }
      return [];
    });
  }, [cartItems, foodList]);

  const total = useMemo(() => {
    const delivery = getTotalCartAmount() === 0 ? 0 : 2;
    return (getTotalCartAmount ? getTotalCartAmount() : 0) + delivery;
  }, [getTotalCartAmount, cartItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Connectez-vous pour passer commande");
      return;
    }
    if (!orderItems.length) {
      toast.error("Panier vide");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/orders`, { items: orderItems });
      toast.success("Commande créée");
      navigate("/"); // retour au home
    } catch (error) {
      const msg = error?.response?.data?.message || "Erreur commande";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <form className='place-order' onSubmit={handleSubmit}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input type="text" placeholder='First Name' required />
          <input type="text" placeholder='Last Name' required />
        </div>
        <input type="email" placeholder='Email Address' required />
        <input type="text" placeholder='Street Address' required />
        <div className="multi-fields">
          <input type="text" placeholder='City' required />
          <input type="text" placeholder='State' required />
        </div>
        <div className="multi-fields">
          <input type="text" placeholder='Zip Code' required />
          <input type="text" placeholder='Country' required />
        </div>
        <input type="text" placeholder='Phone Number' required />
      </div>
      <div className="place-order-right">
        <div className='cart-total'>
          <h2>Cart Totals</h2>
          <div>
               <div className='cart-total-details'>
                    <p>Subtotal</p>
                    <p>${getTotalCartAmount ? getTotalCartAmount() : 0}</p>
                  </div>
                  <hr />
                  <div className='cart-total-details'>
                    <p>Delivery Fee</p>
                    <p>${getTotalCartAmount()===0 ? 0 : 2}</p>
                  </div>
                  <hr />
                  <div className='cart-total-details'>
                    <b>Total</b>
                    <b>${total}</b>
                  </div>
          </div>
          <button type="submit" disabled={submitting}>
            {submitting ? "Processing..." : "PROCEED TO PAYMENT"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;