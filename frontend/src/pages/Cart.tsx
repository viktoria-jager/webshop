import { NavLink } from 'react-router-dom';

const API_URL = "http://localhost:3000";

export interface CartItem {
  id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CartProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
}

export default function Cart({ cart, setCart }: CartProps) {
  
  const updateQuantity = (id: number, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: number, name: string) => {
    if (window.confirm(`Are you sure you want to remove "${name}" from your cart?`)) {
      setCart((prevCart) => prevCart.filter((item) => item.id !== id));
    }
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="webshop-container">
        <div className="webshop-header">
          <h2>Your Cart is Empty</h2>
        </div>
        <p>Check out our products!</p>
        <NavLink to="/webshop" className="add-to-cart-btn">
          Back to Webshop
        </NavLink>
      </div>
    );
  }

  const checkout = () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const editedCart = cart.map((item) => ({
      productId: item.id,
      quantity: item.quantity
    }));

    fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ items: editedCart })
    })
      .then(res => {
        if (!res.ok) {
          throw new Error("Failed to create order");
        }
        return res.json();
      })
      .then(() => {
        setCart([]);
        localStorage.removeItem('cart');
        alert("Order placed successfully! 🎉");
      })
      .catch(err => {
        console.error("Error during checkout:", err);
        alert("There was an error placing your order. Please try again.");
      });
  };

  return (
    <div className="webshop-container">
      <div className="webshop-header">
        <h2>Shopping Cart</h2>
      </div>

      <div className="cart-list">
        {cart.map((item) => (
          <div key={item.id} className="cart-item">
            
            <div className="cart-item-info">
              <img 
                src={item.image ? `${API_URL}/uploads/${item.image}` : 'https://placehold.co/300x250?text=No+Image'} 
                alt={item.name} 
                className="cart-item-image"
              />
              <div>
                <h3 className="cart-item-name">{item.name}</h3>
                <p className="cart-item-description">{item.description}</p>
                <span className="cart-item-price">{item.price} € / db</span>
              </div>
            </div>

            <div className="cart-quantity-control">
              <button className="cart-btn-qty" onClick={() => updateQuantity(item.id, -1)}>-</button>
              <span>{item.quantity}</span>
              <button className="cart-btn-qty" onClick={() => updateQuantity(item.id, 1)}>+</button>
            </div>

            <div className="cart-item-total">
              <span className="cart-subtotal-price">
                {(item.price * item.quantity).toFixed(2)} €
              </span>
              <button 
                className="cart-btn-delete" 
                onClick={() => removeFromCart(item.id, item.name)}>✕ Delete</button>
            </div>

          </div>
        ))} 
      </div>

      <div className="cart-footer-summary">
        <div className="cart-total-title">
          Total price: <span className="cart-total-amount">{totalPrice.toFixed(2)} €</span>
        </div>
        <button className="add-to-cart-btn" onClick={checkout}>
          Checkout
        </button>
      </div>
    </div>
  );
}