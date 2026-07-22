import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css"; 

const API_URL = "http://localhost:8000";

interface User {
  user_id: number;
  email: string;
  name: string;
  role: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  stock_quantity: number;
}

interface CartItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
}

interface Order {
  id: number;
  order_date: string;
  status: string;
  total_amount: number;
}

export default function CustomerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]); 
  const [message, setMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState<any[] | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      navigate("/");
      return;
    }
    
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    
    fetchProducts();
    fetchOrders(parsedUser.user_id);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products/`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Error fetching products");
    }
  };

  const fetchOrders = async (userId: number) => {
    try {
      const res = await fetch(`${API_URL}/users/${userId}/orders`);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Error fetching history");
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.product_id === product.id);
      if (existing) {
        return prev.map(p =>
          p.product_id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { product_id: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const updateQty = (product_id: number, qty: number) => {
    if (qty <= 0) {
      setCart(cart.filter(i => i.product_id !== product_id));
    } else {
      setCart(cart.map(i => i.product_id === product_id ? { ...i, quantity: qty } : i));
    }
  };

  const submitOrder = async () => {
    if (!user || cart.length === 0) return;

    const payload = {
      customer_id: user.user_id,
      items: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity }))
    };

    try {
      const res = await fetch(`${API_URL}/orders/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Order failed");
      }

      setMessage("Order placed successfully!");
      setCart([]);
      
      fetchProducts();
      fetchOrders(user.user_id);

      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      setMessage(err.message || "Failed to place order.");
    }
  };

  const viewOrderDetails = async (orderId: number) => {
    if (selectedOrderId === orderId) {
      setSelectedOrderId(null);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/items`);
      const data = await res.json();
      setSelectedOrderItems(data);
      setSelectedOrderId(orderId);
    } catch (err) {
      console.error("Failed to load details");
    }
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (!user) return null;

  return (
    <div className="app-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Welcome, {user.name}</h1>
        <button onClick={handleLogout} className="btn btn-danger btn-sm">Logout</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h2>Available Products</h2>
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #444', background: '#222', color: '#fff', width: '200px' }}
            />
          </div>

          <table>
            <thead>
              <tr><th>Name</th><th>Price</th><th>Stock</th><th>Action</th></tr>
            </thead>
            <tbody>
              {products
                .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>${p.price}</td>
                  <td>{p.stock_quantity}</td>
                  <td>
                    <button 
                      className="btn btn-primary btn-sm" 
                      onClick={() => addToCart(p)}
                      disabled={p.stock_quantity === 0}
                      style={{ opacity: p.stock_quantity === 0 ? 0.5 : 1 }}
                    >
                      {p.stock_quantity === 0 ? "Out of Stock" : "Add"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 style={{ marginTop: '40px' }}>Order History</h2>
          {orders.length === 0 ? <p>No past orders found.</p> : (
            <table>
              <thead>
                <tr><th>Order ID</th><th>Date</th><th>Status</th><th>Total</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <React.Fragment key={o.id}>
                    <tr>
                      <td>#{o.id}</td>
                      <td>{new Date(o.order_date).toLocaleDateString()}</td>
                      <td>
                        <span style={{ 
                          padding: '4px 8px', borderRadius: '4px', fontSize: '0.9em',
                          backgroundColor: o.status === 'NEW' ? '#fff3cd' : '#d4edda',
                          color: o.status === 'NEW' ? '#856404' : '#155724'
                        }}>
                          {o.status}
                        </span>
                      </td>
                      <td>${o.total_amount}</td>
                      <td>
                        <button className="btn btn-sm btn-primary" onClick={() => viewOrderDetails(o.id)}>
                          {selectedOrderId === o.id ? "Hide" : "Items"}
                        </button>
                      </td>
                    </tr>
                    
                    {selectedOrderId === o.id && selectedOrderItems && (
                      <tr>
                        <td colSpan={5} style={{ backgroundColor: '#2d2d2d', padding: '15px' }}>
                          <strong>Items in Order #{o.id}:</strong>
                          <ul style={{ listStyle: 'none', padding: 0, marginTop: '10px' }}>
                            {selectedOrderItems.map((item, idx) => (
                              <li key={idx} style={{ borderBottom: '1px solid #444', padding: '5px 0', display: 'flex', justifyContent: 'space-between' }}>
                                <span>{item.quantity}x {item.product_name}</span>
                                <span>at ${item.unit_price} each = <strong>${item.line_total}</strong></span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div>
          <div className="card" style={{ position: 'sticky', top: '20px' }}>
            <h2>Your Cart</h2>
            {cart.length === 0 ? <p>Cart is empty</p> : (
              <>
                <table>
                  <thead>
                    <tr><th>Item</th><th>Qty</th><th>Cost</th></tr>
                  </thead>
                  <tbody>
                    {cart.map(i => (
                      <tr key={i.product_id}>
                        <td>{i.name}</td>
                        <td>
                          <input
                            type="number"
                            value={i.quantity}
                            onChange={e => updateQty(i.product_id, parseInt(e.target.value))}
                            style={{ width: '50px' }}
                          />
                        </td>
                        <td>${(i.price * i.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ marginTop: '15px', borderTop: '1px solid #444', paddingTop: '10px' }}>
                  <h3>Total: ${total.toFixed(2)}</h3>
                  <button className="btn btn-success" style={{ width: '100%' }} onClick={submitOrder}>
                    Place Order
                  </button>
                </div>
              </>
            )}
            {message && (
              <div style={{ 
                marginTop: '15px', padding: '10px', borderRadius: '4px', textAlign: 'center',
                backgroundColor: message.includes('success') ? '#d4edda' : '#f8d7da',
                color: message.includes('success') ? '#155724' : '#721c24'
              }}>
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}