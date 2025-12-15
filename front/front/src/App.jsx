import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/navbar/navbar';
import Home from './components/pages/home/home';
import Footer from './components/Footer/footer';
import Cart from './components/pages/cart/cart';
import PlaceOrder from './components/pages/placeOrder/placeOrder';
import LoginPopup from './components/LoginPopup/loginpopup';
import AdminLayout from './admin/AdminLayout';
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';
import AdminProductForm from './admin/AdminProductForm';
import RequireAdmin from './admin/RequireAdmin';

const App = () => {
    const [showLogin, setShowLogin] = useState(false);
    const location = useLocation();
    const isAdminRoute = location.pathname.startsWith('/admin');
    
    return (
        <>
            {showLogin ? <LoginPopup setShowLogin={setShowLogin} /> : <></>}
            <div className='app'>
                {!isAdminRoute && <Navbar setShowLogin={setShowLogin} />}
                <Routes>
                    <Route path='/' element={<Home />} />
                    <Route path='/cart' element={<Cart />} />
                    <Route path='/order' element={<PlaceOrder />} />
                    <Route path='/admin/login' element={<AdminLogin />} />
                    <Route
                        path='/admin/*'
                        element={
                            <RequireAdmin>
                                <AdminLayout />
                            </RequireAdmin>
                        }
                    >
                        <Route index element={<AdminDashboard />} />
                        <Route path='products' element={<AdminProducts />} />
                        <Route path='products/new' element={<AdminProductForm />} />
                        <Route path='orders' element={<AdminOrders />} />
                    </Route>
                </Routes>
                {!isAdminRoute && <Footer />}
            </div>
            <ToastContainer position="top-right" autoClose={2500} />
        </>
    );
};

export default App;