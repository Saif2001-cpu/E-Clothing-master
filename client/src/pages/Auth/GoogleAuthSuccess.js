import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/auth';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout/Layout';

const GoogleAuthSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [auth, setAuth] = useAuth();

    useEffect(() => {
        const token = searchParams.get('token');
        const userStr = searchParams.get('user');

        if (token && userStr) {
            try {
                const user = JSON.parse(decodeURIComponent(userStr));

                // Set auth context
                setAuth({
                    user,
                    token
                });

                // Store in localStorage
                localStorage.setItem('auth', JSON.stringify({
                    user,
                    token
                }));

                toast.success('Login successful!');

                // Redirect to home or dashboard
                setTimeout(() => {
                    navigate('/');
                }, 1000);
            } catch (error) {
                console.error('Error parsing user data:', error);
                toast.error('Authentication failed');
                navigate('/login');
            }
        } else {
            toast.error('Authentication failed');
            navigate('/login');
        }
    }, [searchParams, navigate, setAuth]);

    return (
        <Layout>
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '60vh',
                flexDirection: 'column',
                gap: '20px'
            }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <h3>Completing login...</h3>
            </div>
        </Layout>
    );
};

export default GoogleAuthSuccess;
