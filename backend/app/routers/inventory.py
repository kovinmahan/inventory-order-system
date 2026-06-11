from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])

LOW_STOCK_THRESHOLD = 10


@router.get("/", response_model=List[schemas.InventoryItem])
def get_inventory(db: Session = Depends(get_db)):
    products = db.query(models.Product).order_by(models.Product.stock_quantity.asc()).all()
    result = []
    for product in products:
        if product.stock_quantity == 0:
            stock_status = "Out of Stock"
        elif product.stock_quantity <= LOW_STOCK_THRESHOLD:
            stock_status = "Low Stock"
        else:
            stock_status = "In Stock"
        result.append(
            schemas.InventoryItem(
                id=product.id,
                name=product.name,
                sku=product.sku,
                stock_quantity=product.stock_quantity,
                price=product.price,
                status=stock_status,
            )
        )
    return result


@router.get("/summary", response_model=schemas.InventorySummary)
def get_summary(db: Session = Depends(get_db)):
    total_products = db.query(models.Product).count()
    total_customers = db.query(models.Customer).count()
    total_orders = db.query(models.Order).count()
    out_of_stock = db.query(models.Product).filter(models.Product.stock_quantity == 0).count()
    low_stock = (
        db.query(models.Product)
        .filter(models.Product.stock_quantity > 0, models.Product.stock_quantity <= LOW_STOCK_THRESHOLD)
        .count()
    )
    products = db.query(models.Product).all()
    total_inventory_value = sum(p.price * p.stock_quantity for p in products)

    return schemas.InventorySummary(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        out_of_stock=out_of_stock,
        low_stock=low_stock,
        total_inventory_value=round(total_inventory_value, 2),
    )
