import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

const API_URL = "http://localhost:8000";

interface User { id: number; email: string; full_name: string; }
interface Product { id: number; sku: string; name: string; price: number; stock_quantity: number; }
interface Order { id: number; order_date: string; status: string; total_amount: number; email: string; }

function AdminApp() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'users' | 'products' | 'orders'>('products');
  const [adminName, setAdminName] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    
    if (!storedUser) {
      navigate("/");
      return;
    }

    const parsedUser = JSON.parse(storedUser);

    if (parsedUser.role !== "admin") {
      navigate("/"); 
      return;
    }

    setAdminName(parsedUser.name);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="app-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Admin Dashboard</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span>Welcome, {adminName}</span>
          <button onClick={handleLogout} className="btn btn-danger btn-sm">Logout</button>
        </div>
      </div>
      
      <div className="nav-tabs">
        <button className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>Users</button>
        <button className={`nav-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>Products</button>
        <button className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>Orders</button>
      </div>

      <div className="content-area">
        {activeTab === 'users' && <UsersManager />}
        {activeTab === 'products' && <ProductsManager />}
        {activeTab === 'orders' && <OrdersManager />}
      </div>
    </div>
  );
}

function UsersManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState({ email: '', full_name: '', password: '' });
  
  const [editingPassId, setEditingPassId] = useState<number | null>(null);
  const [newPassInput, setNewPassInput] = useState("");

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_URL}/users/`);
      const data = await res.json();
      setUsers(data);
    } catch (e) { console.error(e); }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`${API_URL}/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });
    setNewUser({ email: '', full_name: '', password: '' });
    fetchUsers();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete user? This will delete all their orders too.")) return;
    await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
    fetchUsers();
  };

  const handleUpdatePassword = async (id: number) => {
    if (!newPassInput) return;
    await fetch(`${API_URL}/users/${id}/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ new_password: newPassInput }),
    });
    alert("Password updated successfully");
    setEditingPassId(null);
    setNewPassInput("");
  };

  return (
    <div>
      <div className="card">
        <h3>Add New User</h3>
        <form onSubmit={handleAddUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '2rem' }}>
          <input placeholder="Email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required />
          <input placeholder="Full Name" value={newUser.full_name} onChange={e => setNewUser({...newUser, full_name: e.target.value})} required />
          <input placeholder="Password" type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} required />
          <button type="submit" className="btn btn-primary">Add</button>
        </form>
      </div>

      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Actions</th></tr></thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.full_name}</td>
              <td>{u.email}</td>
              <td>
                <button onClick={() => handleDelete(u.id)} className="btn btn-danger btn-sm">Delete</button>
                <button onClick={() => { setEditingPassId(u.id); setNewPassInput(""); }} className="btn btn-primary btn-sm">Change Password</button>
                
                {}
                {editingPassId === u.id && (
                  <div style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
                    <input 
                      type="password" 
                      placeholder="New Password" 
                      value={newPassInput} 
                      onChange={e => setNewPassInput(e.target.value)}
                      style={{ padding: '4px' }}
                    />
                    <button onClick={() => handleUpdatePassword(u.id)} className="btn btn-success btn-sm">Save</button>
                    <button onClick={() => setEditingPassId(null)} className="btn btn-secondary btn-sm">Cancel</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({ sku: '', name: '', price: 0, stock_quantity: 0 });
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products/`);
      const data = await res.json();
      setProducts(data);
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      await fetch(`${API_URL}/products/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      setEditingId(null);
    } else {
      await fetch(`${API_URL}/products/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    }

    setFormData({ sku: '', name: '', price: 0, stock_quantity: 0 });
    fetchProducts();
  };

  const handleEditClick = (p: Product) => {
    setEditingId(p.id);
    setFormData({ sku: p.sku, name: p.name, price: p.price, stock_quantity: p.stock_quantity });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ sku: '', name: '', price: 0, stock_quantity: 0 });
  };

  const handleDelete = async (id: number) => {
    if(!window.confirm("Delete product?")) return;
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
    fetchProducts();
  };

  return (
    <div>
      <div className="card">
        <h3>{editingId ? "Edit Product" : "Add Product"}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto auto', gap: '2rem' }}>
          <input placeholder="SKU" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} required />
          <input placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          <input type="number" placeholder="Price" value={formData.price} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} required />
          <input type="number" placeholder="Stock" value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: parseInt(e.target.value)})} required />
          
          <button type="submit" className={`btn ${editingId ? 'btn-success' : 'btn-primary'}`}>
            {editingId ? "Update" : "Add"}
          </button>
          
          {editingId && (
            <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">Cancel</button>
          )}
        </form>
      </div>

      <table>
        <thead><tr><th>SKU</th><th>Name</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.sku}</td>
              <td>{p.name}</td>
              <td>${p.price}</td>
              <td>{p.stock_quantity}</td>
              <td>
                <button onClick={() => handleEditClick(p)} className="btn btn-primary btn-sm">Edit</button>
                <button onClick={() => handleDelete(p.id)} className="btn btn-danger btn-sm">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [newOrder, setNewOrder] = useState({ customer_id: '', product_id: '', quantity: 1 });

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders/`);
      const data = await res.json();
      setOrders(data);
    } catch (e) { console.error(e); }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      customer_id: parseInt(newOrder.customer_id),
      items: [{ product_id: parseInt(newOrder.product_id), quantity: newOrder.quantity }]
    };
    await fetch(`${API_URL}/orders/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    fetchOrders();
  };

  const handleDelete = async (id: number) => {
    if(!window.confirm("Delete Order?")) return;
    await fetch(`${API_URL}/orders/${id}`, { method: 'DELETE' });
    fetchOrders();
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    await fetch(`${API_URL}/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchOrders();
  };

  return (
    <div>
      <div className="card">
        <h3>Create Quick Order</h3>
        <form onSubmit={handleCreateOrder} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '2rem' }}>
          <input placeholder="Customer ID" value={newOrder.customer_id} onChange={e => setNewOrder({...newOrder, customer_id: e.target.value})} required />
          <input placeholder="Product ID" value={newOrder.product_id} onChange={e => setNewOrder({...newOrder, product_id: e.target.value})} required />
          <input type="number" placeholder="Quantity" value={newOrder.quantity} onChange={e => setNewOrder({...newOrder, quantity: parseInt(e.target.value)})} required />
          <button type="submit" className="btn btn-primary">Create</button>
        </form>
      </div>

      <table>
        <thead><tr><th>ID</th><th>Date</th><th>Customer</th><th>Status</th><th>Total</th><th>Actions</th></tr></thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{new Date(o.order_date).toLocaleDateString()}</td>
              <td>{o.email}</td>
              <td>
                <select 
                  value={o.status} 
                  onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  style={{ padding: '5px' }}
                >
                  <option value="NEW">NEW</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="DELIVERED">DELIVERED</option>
                </select>
              </td>
              <td>${o.total_amount}</td>
              <td>
                <button onClick={() => handleDelete(o.id)} className="btn btn-danger btn-sm">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminApp;