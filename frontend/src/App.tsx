import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Booking from './pages/Booking';
import Header from './components/Header';
import Footer from './components/Footer';
import Webshop from './pages/Webshop';
import Cart from './pages/Cart';
import { useState, useEffect, useRef} from 'react'; 
import Admin from './pages/Admin';


export default function App() {
  const formRef = useRef<HTMLFormElement>(null);

  const [cart, setCart] = useState<any[]>(() => {
    const savedCart = localStorage.getItem('styleline_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('styleline_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: any) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(item => item.id === product.id);

      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });

    setNotification(`"${product.name}" added to cart!`);
    setTimeout(() => {
      setNotification(null);
    }, 2500);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Router>
      <div style={{ position: 'relative' }}>
        
        {}
        {notification && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: 'rgb(87, 66, 78)',
            color: '#f1eff4',
            padding: '15px 25px',
            borderRadius: '8px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontWeight: 'bold',
          }}>
            🛒 {notification}
          </div>
        )}

        {}
        <Header
          title="StyleLine"
          slogan="Where Passion Meets Professional Style"
          imageBackground="index/header1.jpg"
          totalItems={totalItems} 
        />

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/booking" element={<Booking />} />
            
            <Route 
              path="/webshop" 
              element={<Webshop addToCart={addToCart} totalItems={totalItems} />} 
            />

            <Route 
              path="/cart" 
              element={<Cart cart={cart} setCart={setCart} />} 
            />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>

        <Footer />

      </div>
    </Router>
  );
 
}