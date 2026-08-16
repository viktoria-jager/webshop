import { useState, useEffect } from 'react';
import { useSearchParams, NavLink } from 'react-router-dom';

const API_URL = "http://localhost:3000";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category?: string;
  image?: string;
}

interface WebshopProps {
  addToCart: (product: Product) => void;
  totalItems: number;
}

export default function Webshop({ addToCart, totalItems }: WebshopProps) {
  const [SearchParams] = useSearchParams();
  const categoryFilter = SearchParams.get('category') || '';

  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Error by fetching products:", err);
        setProducts([]);
      });
  }, []);

  const filteredProducts = categoryFilter
    ? products.filter((p) => p.category === categoryFilter)
    : products;

  return (
    <div className="webshop-container">
      <div className="webshop-header">
        <h2>Products</h2>
        <NavLink to="/cart" className="cart-summary">
          Cart: {totalItems} items
        </NavLink>
      </div>

      <div className="product-grid">
        {Array.isArray(filteredProducts) &&
          filteredProducts.map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-image-wrapper">
                <img
                  src={
                    product.image
                      ? `${API_URL}/uploads/${product.image}`
                      : 'https://placehold.co/300x250?text=No+Image'
                  }
                  alt={product.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/300x250?text=No+Image';
                  }}
                />
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <div className="product-footer">
                  <span className="product-price">{product.price} €</span>

                  <button className="add-to-cart-btn" onClick={() => addToCart(product)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}