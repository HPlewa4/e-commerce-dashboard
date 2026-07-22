from pydantic import BaseModel
from typing import List, Optional

class ProductCreate(BaseModel):
    sku: str
    name: str
    price: float
    stock_quantity: int

class ProductUpdate(BaseModel):
    sku: Optional[str] = None
    name: Optional[str] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None

class CustomerCreate(BaseModel):
    email: str
    password: str
    full_name: str

class PasswordUpdate(BaseModel):
    new_password: str

class OrderItemRequest(BaseModel):
    product_id: int
    quantity: int

class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItemRequest]

class OrderStatusUpdate(BaseModel):
    status: str

class LoginRequest(BaseModel):
    email: str
    password: str