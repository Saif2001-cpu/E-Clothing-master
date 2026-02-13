import React, { useState } from "react";
import Layout from "./../../components/Layout/Layout";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import "../../styles/AuthStyles.css";
import { useAuth } from "../../context/auth";
import GoogleLoginButton from "../../components/GoogleLoginButton";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [auth, setAuth] = useAuth();
    const [loginMode, setLoginMode] = useState("user"); // 'user' or 'admin'

    const navigate = useNavigate();
    const location = useLocation();

    // form function
    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submitting login request with email:", email, "and password:", password);
        try {
            const res = await axios.post("/api/v1/auth/login", {
                email,
                password,
            });
            if (res && res.data.success) {
                toast.success(res.data && res.data.message);
                setAuth({
                    ...auth,
                    user: res.data.user,
                    token: res.data.token,
                });
                localStorage.setItem("auth", JSON.stringify(res.data));
                navigate(location.state || "/");
            } else {
                toast.error(res.data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error("Something went wrong");
        }
    };

    return (
        <Layout title="Login - StyleHub">
            <div className="form-container">
                <div className="login-tabs">
                    <button
                        className={`tab-btn ${loginMode === 'user' ? 'active' : ''}`}
                        onClick={() => setLoginMode('user')}
                    >
                        👤 User Login
                    </button>
                    <button
                        className={`tab-btn ${loginMode === 'admin' ? 'active' : ''}`}
                        onClick={() => setLoginMode('admin')}
                    >
                        🔐 Admin Login
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <h4 className="title">
                        {loginMode === 'user' ? 'USER LOGIN' : 'ADMIN LOGIN'}
                    </h4>

                    {loginMode === 'user' ? (
                        <>
                            <GoogleLoginButton />
                            <div className="mt-3 text-center">
                                <p>Please login with your Google account.</p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="mb-3">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="form-control"
                                    id="exampleInputEmail1"
                                    placeholder="Enter Your Email "
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="form-control"
                                    id="exampleInputPassword1"
                                    placeholder="Enter Your Password"
                                    required
                                />
                            </div>

                            <button type="submit" className="btn btn-primary">
                                ADMIN LOGIN
                            </button>
                        </>
                    )}
                </form>
            </div>
        </Layout>
    );
};

export default Login;