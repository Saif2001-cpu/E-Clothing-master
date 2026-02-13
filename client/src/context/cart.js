import { useState, useContext, createContext, useEffect } from "react"
import { useAuth } from "./auth";

const CartContext = createContext();

const CartProvider = ({ children }) => {

    const [cart, setCart] = useState([]);
    const [auth] = useAuth();

    // Helper function to get user-specific cart key
    const getCartKey = () => {
        return auth?.user?._id ? `cart_${auth.user._id}` : 'cart_guest';
    };

    // Load cart from localStorage when component mounts or user changes
    useEffect(() => {
        const cartKey = getCartKey();
        let existingCartItem = localStorage.getItem(cartKey);

        if (existingCartItem) {
            setCart(JSON.parse(existingCartItem));
        } else {
            setCart([]);
        }
    }, [auth?.user?._id]); // Re-run when user ID changes (login/logout)

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        if (auth?.user?._id) {
            const cartKey = getCartKey();
            localStorage.setItem(cartKey, JSON.stringify(cart));
        } else {
            // For guest users, still save to guest cart
            localStorage.setItem('cart_guest', JSON.stringify(cart));
        }
    }, [cart, auth?.user?._id]);

    return (
        <CartContext.Provider value={[cart, setCart]}>
            {children}
        </CartContext.Provider>
    );
};

//custom hook
const useCart = () => useContext(CartContext);

export { useCart, CartProvider };