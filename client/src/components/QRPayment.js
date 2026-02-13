import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';
import toast from 'react-hot-toast';
import '../styles/QRPayment.css';

const QRPayment = ({ cart, onSuccess, onCancel }) => {
    const [qrData, setQrData] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [amount, setAmount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState('pending'); // pending, processing, completed

    useEffect(() => {
        generateQRCode();
    }, []);

    const generateQRCode = async () => {
        try {
            setLoading(true);
            const { data } = await axios.post('/api/v1/product/qr/generate', {
                cart
            });

            if (data.success) {
                setQrData(data.qrData);
                setTransactionId(data.transactionId);
                setAmount(data.amount);
            }
            setLoading(false);
        } catch (error) {
            console.log(error);
            toast.error('Failed to generate QR code');
            setLoading(false);
        }
    };

    const handleVerifyPayment = async () => {
        try {
            setLoading(true);
            setPaymentStatus('processing');

            // Simulate payment verification (in real app, this would check with payment gateway)
            const { data } = await axios.post('/api/v1/product/qr/verify', {
                cart,
                transactionId
            });

            if (data.success) {
                setPaymentStatus('completed');
                toast.success('Payment completed successfully!');
                setTimeout(() => {
                    onSuccess();
                }, 1500);
            }
            setLoading(false);
        } catch (error) {
            console.log(error);
            toast.error('Payment verification failed');
            setPaymentStatus('pending');
            setLoading(false);
        }
    };

    return (
        <div className="qr-payment-container">
            <div className="qr-payment-card">
                <h3 className="qr-title">Scan QR Code to Pay</h3>

                {loading && paymentStatus === 'pending' ? (
                    <div className="qr-loading">
                        <div className="spinner"></div>
                        <p>Generating QR Code...</p>
                    </div>
                ) : (
                    <>
                        <div className="qr-code-wrapper">
                            {qrData && (
                                <QRCodeSVG
                                    value={qrData}
                                    size={256}
                                    level="H"
                                    includeMargin={true}
                                />
                            )}
                        </div>

                        <div className="payment-details">
                            <div className="detail-row">
                                <span className="label">Amount:</span>
                                <span className="value">${amount.toFixed(2)}</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Transaction ID:</span>
                                <span className="value transaction-id">{transactionId}</span>
                            </div>
                        </div>

                        <div className="payment-instructions">
                            <p>📱 Scan this QR code with your payment app</p>
                            <p className="instruction-note">
                                For testing: Click "Simulate Payment" below
                            </p>
                        </div>

                        {paymentStatus === 'processing' && (
                            <div className="processing-status">
                                <div className="spinner"></div>
                                <p>Verifying payment...</p>
                            </div>
                        )}

                        {paymentStatus === 'completed' && (
                            <div className="success-status">
                                <span className="success-icon">✓</span>
                                <p>Payment Successful!</p>
                            </div>
                        )}

                        {paymentStatus === 'pending' && (
                            <div className="qr-actions">
                                <button
                                    className="btn btn-success btn-verify"
                                    onClick={handleVerifyPayment}
                                    disabled={loading}
                                >
                                    {loading ? 'Processing...' : 'Simulate Payment'}
                                </button>
                                <button
                                    className="btn btn-secondary btn-cancel"
                                    onClick={onCancel}
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default QRPayment;
