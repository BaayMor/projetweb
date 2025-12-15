import React, { useState } from 'react';
import './loginpopup.css';
import { assets } from '../../assets/frontend_assets/assets';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const LoginPopup = ({ setShowLogin }) => {
    const [currState, setCurrState] = useState("Login");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const { login, signup } = useAuth();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (currState === "Login") {
                await login(form.email, form.password);
                toast.success("Connecté");
            } else {
                await signup(form.name, form.email, form.password);
                toast.success("Compte créé");
            }
            setShowLogin(false);
        } catch (error) {
            const msg = error?.response?.data?.message || "Erreur de connexion";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className='login-popup'>
            <form className='login-popup-container' onSubmit={handleSubmit}>
                <div className='login-popup-title'>
                    <h2>{currState}</h2>
                    <img 
                        onClick={() => setShowLogin(false)} 
                        src={assets.cross_icon} 
                        alt="Fermer" 
                    />
                </div>
                <div className='login-popup-inputs'>
                    {currState==="Login" ? null :(
                        <input
                            type="text"
                            name="name"
                            placeholder='Enter your name'
                            required
                            value={form.name}
                            onChange={handleChange}
                        />
                    )}
                    <input
                        type="email"
                        name="email"
                        placeholder='Enter your email'
                        required
                        value={form.email}
                        onChange={handleChange}
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder='Enter your password'
                        required
                        value={form.password}
                        onChange={handleChange}
                    />
                </div>
                <button type="submit" disabled={loading}>
                    {loading ? "..." : currState === "Sign Up" ? "Create account" : "Login"}
                </button>
                <div className="login-popup-condition">
                    <input type="checkbox" required />
                    <p>By continuing, I agree to the terms of use & privacy policy.</p>
                </div>
                {currState === "Login" 
                    ? <p>Already have an account? <span onClick={() => setCurrState("Sign Up")}>Sign Up here</span></p>
                    : <p>Don't have an account? <span onClick={() => setCurrState("Login")}>Login here</span></p>
                }
            </form>
        </div>
    );
};

export default LoginPopup;