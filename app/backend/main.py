from fastapi import FastAPI, Depends, HTTPException, Body
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, Session
from fastapi.middleware.cors import CORSMiddleware
import os
import hashlib
from db import get_db
from models import *

app = FastAPI(
    title="Retail Order & Inventory Manager",
    description="Retail order, product inventory, and customer management API.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.post("/login/", tags=["Auth"])
def login(creds: LoginRequest, db: Session = Depends(get_db)):
    admin_email = os.getenv("ADMIN_EMAIL")
    admin_pass = os.getenv("ADMIN_PASSWORD")

    if admin_email and creds.email == admin_email and creds.password == admin_pass:
        return {
            "message": "Admin login successful",
            "role": "admin",
            "redirect_url": "http://localhost:3000/admin",
            "user_id": 0,
            "name": "Administrator",
            "email": admin_email
        }

    hashed_pw = hashlib.md5(creds.password.encode()).hexdigest()

    sql = text("SELECT id, full_name, email FROM customers WHERE email = :email AND password_hash = :pw")
    user = db.execute(sql, {"email": creds.email, "pw": hashed_pw}).fetchone()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "message": "Login successful",
        "role": "customer",
        "redirect_url": "http://localhost:3000/customer",
        "user_id": user.id,
        "name": user.full_name,
        "email": user.email
    }


@app.get("/users/", tags=["Users"])
def list_users(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT id, email, full_name, created_at FROM customers ORDER BY id")).fetchall()
    return [row._asdict() for row in result]

@app.post("/register/", tags=["Auth"])
def register_user(user: CustomerCreate, db: Session = Depends(get_db)):

    hashed_pw = hashlib.md5(user.password.encode()).hexdigest()

    try:
        sql = text("""
            INSERT INTO customers (email, password_hash, full_name) 
            VALUES (:email, :pw, :name) 
            RETURNING id, email, full_name
        """)
        result = db.execute(sql, {
            "email": user.email, 
            "pw": hashed_pw, 
            "name": user.full_name
        }).fetchone()

        db.commit()
        return result._asdict()

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="Registration failed: Email might already exist.")

@app.put("/users/{user_id}/password", tags=["Users"])
def update_password(user_id: int, pw: PasswordUpdate, db: Session = Depends(get_db)):
    hashed = hashlib.md5(pw.new_password.encode()).hexdigest()
    res = db.execute(text("UPDATE customers SET password_hash = :pw WHERE id = :id RETURNING id"), 
                     {"pw": hashed, "id": user_id}).fetchone()
    db.commit()
    if not res: raise HTTPException(404, "User not found")
    return {"message": "Password updated"}

@app.delete("/users/{user_id}", tags=["Users"])
def delete_user(user_id: int, db: Session = Depends(get_db)):
    res = db.execute(text("DELETE FROM customers WHERE id = :id RETURNING id"), {"id": user_id}).fetchone()
    db.commit()
    if not res: raise HTTPException(404, "User not found")
    return {"message": "User deleted"}

@app.get("/users/{user_id}/orders", tags=["Orders"])
def get_user_orders(user_id: int, db: Session = Depends(get_db)):
    sql = text("SELECT id, order_date, status, total_amount FROM orders WHERE customer_id = :cid ORDER BY id DESC")
    result = db.execute(sql, {"cid": user_id}).fetchall()
    return [row._asdict() for row in result]


@app.get("/products/", tags=["Products"])
def list_products(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT * FROM products ORDER BY id")).fetchall()
    return [row._asdict() for row in result]

@app.post("/products/", tags=["Products"])
def create_product(p: ProductCreate, db: Session = Depends(get_db)):
    sql = text("INSERT INTO products (sku, name, price, stock_quantity) VALUES (:sku, :name, :price, :stock) RETURNING id")
    try:
        res = db.execute(sql, {"sku": p.sku, "name": p.name, "price": p.price, "stock": p.stock_quantity}).fetchone()
        db.commit()
        return {"id": res.id, **p.dict()}
    except Exception as e:
        db.rollback()
        raise HTTPException(400, str(e))

@app.put("/products/{product_id}", tags=["Products"])
def update_product(product_id: int, p: ProductUpdate, db: Session = Depends(get_db)):
    fields = []
    values = {"id": product_id}
    if p.sku: fields.append("sku=:sku"); values["sku"]=p.sku
    if p.name: fields.append("name=:name"); values["name"]=p.name
    if p.price is not None: fields.append("price=:price"); values["price"]=p.price
    if p.stock_quantity is not None: fields.append("stock_quantity=:stock"); values["stock"]=p.stock_quantity
    
    if not fields: raise HTTPException(400, "No fields")
    
    sql = text(f"UPDATE products SET {', '.join(fields)} WHERE id = :id RETURNING id")
    res = db.execute(sql, values).fetchone()
    db.commit()
    if not res: raise HTTPException(404, "Product not found")
    return {"message": "Product updated"}

@app.delete("/products/{product_id}", tags=["Products"])
def delete_product(product_id: int, db: Session = Depends(get_db)):
    try:
        res = db.execute(text("DELETE FROM products WHERE id = :id RETURNING id"), {"id": product_id}).fetchone()
        db.commit()
        if not res: raise HTTPException(404, "Product not found")
        return {"message": "Product deleted"}
    except:
        db.rollback()
        raise HTTPException(400, "Cannot delete product (likely in existing orders)")


@app.get("/orders/", tags=["Orders"])
def list_orders(db: Session = Depends(get_db)):
    sql = text("""
        SELECT o.id, o.order_date, o.status, o.total_amount, c.email 
        FROM orders o JOIN customers c ON o.customer_id = c.id 
        ORDER BY o.id DESC
    """)
    result = db.execute(sql).fetchall()
    return [row._asdict() for row in result]


@app.post("/orders/", tags=["Orders"])
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    try:
        res = db.execute(text("INSERT INTO orders (customer_id, status, total_amount) VALUES (:cid, 'NEW', 0) RETURNING id"), 
                         {"cid": order.customer_id}).fetchone()
        oid = res.id
        total = 0
        
        for item in order.items:
            prod = db.execute(text("SELECT price, stock_quantity FROM products WHERE id=:pid"), {"pid": item.product_id}).fetchone()
            
            if not prod: 
                raise HTTPException(404, f"Product {item.product_id} missing")
            
            if prod.stock_quantity < item.quantity:
                raise HTTPException(400, f"Not enough stock for Product {item.product_id}")
            
            line_total = prod.price * item.quantity
            total += line_total
            
            db.execute(text("INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (:oid, :pid, :qty, :price)"),
                       {"oid": oid, "pid": item.product_id, "qty": item.quantity, "price": prod.price})
            
            db.execute(text("UPDATE products SET stock_quantity = stock_quantity - :qty WHERE id = :pid"),
                       {"qty": item.quantity, "pid": item.product_id})
        
        db.execute(text("UPDATE orders SET total_amount = :total WHERE id = :id"), {"total": total, "id": oid})
        db.commit()
        return {"order_id": oid, "total": total}

    except HTTPException as he:
        db.rollback()
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(500, str(e))

@app.put("/orders/{order_id}/status", tags=["Orders"])
def update_order_status(order_id: int, status_update: OrderStatusUpdate, db: Session = Depends(get_db)):
    res = db.execute(text("UPDATE orders SET status = :status WHERE id = :id RETURNING id"), 
                     {"status": status_update.status, "id": order_id}).fetchone()
    db.commit()
    if not res: raise HTTPException(404, "Order not found")
    return {"message": "Status updated"}

@app.delete("/orders/{order_id}", tags=["Orders"])
def delete_order(order_id: int, db: Session = Depends(get_db)):
    try:
        items = db.execute(text("SELECT product_id, quantity FROM order_items WHERE order_id = :oid"), {"oid": order_id}).fetchall()
        
        for item in items:
            db.execute(text("UPDATE products SET stock_quantity = stock_quantity + :qty WHERE id = :pid"),
                       {"qty": item.quantity, "pid": item.product_id})

        res = db.execute(text("DELETE FROM orders WHERE id = :id RETURNING id"), {"id": order_id}).fetchone()
        
        if not res:
            raise HTTPException(404, "Order not found")

        db.commit()
        return {"message": "Order deleted"}

    except Exception as e:
        db.rollback()
        raise HTTPException(500, str(e))

@app.get("/orders/{order_id}/items", tags=["Orders"])
def get_order_items_view(order_id: int, db: Session = Depends(get_db)):
    sql = text("SELECT product_name, quantity, unit_price, line_total FROM v_order_details WHERE order_id = :oid")
    result = db.execute(sql, {"oid": order_id}).fetchall()
    return [row._asdict() for row in result]
