# Backend API Integration Reference
## Padachinho REST API Documentation

---

## 1. Product APIs

### `GET /api/products`
Retrieves a filtered list of footwear products.

- **Query Parameters:**
  - `q` *(string, optional)*: Keyword search across title, description, category, and colors.
  - `category` *(string, optional)*: Filter by category (`sneakers`, `loafers`, `formal`, `boots`).
  - `filter` *(string, optional)*: Filter by tag (`deals`, `bestseller`, `new`).
  - `includeArchived` *(boolean, optional)*: Include inactive inventory (admin only).

- **Sample Response (200 OK):**
```json
{
  "success": true,
  "count": 6,
  "products": [
    {
      "id": "prod-1",
      "name": "Classic Leather Sneaker",
      "slug": "classic-leather-sneaker",
      "price": 2490,
      "originalPrice": 2990,
      "discountPercent": 17,
      "rating": 4.8,
      "sizes": ["39", "40", "41", "42"],
      "inStock": true
    }
  ]
}
```

---

## 2. Order Placement API

### `POST /api/orders`
Submits a new order for guest or registered customers.

- **Request Body:**
```json
{
  "customer": {
    "name": "Tanvir Ahmed",
    "phone": "01712345678",
    "email": "tanvir@example.com",
    "division": "Dhaka",
    "district": "Dhaka",
    "address": "House 10, Road 4, Sector 3, Uttara",
    "notes": "Call before delivery"
  },
  "items": [
    {
      "id": "prod-1",
      "name": "Classic Leather Sneaker",
      "price": 2490,
      "size": "42",
      "quantity": 1,
      "image": "/shose4.png"
    }
  ],
  "financials": {
    "subtotal": 2490,
    "deliveryCharge": 70,
    "discount": 249,
    "coupon": "PADACHINHO10",
    "finalTotal": 2311
  },
  "paymentMethod": "cod"
}
```

- **Sample Response (201 Created):**
```json
{
  "success": true,
  "orderId": "PAD-2026-9812",
  "guestTrackingToken": "a4f89b91c20e43d1a084c892b1a82f",
  "message": "Order placed successfully! Cash on Delivery confirmed."
}
```

---

## 3. Order Tracking API

### `GET /api/orders/[id]?token=...`
Queries order progress and dispatch timeline.

- **Sample Response (200 OK):**
```json
{
  "success": true,
  "order": {
    "orderId": "PAD-2026-9812",
    "status": "Shipped",
    "delivery": {
      "courierName": "Steadfast Courier",
      "trackingNumber": "ST-8891023",
      "estimatedDays": "24 - 48 Hours"
    },
    "payment": {
      "status": "Pending",
      "method": "Cash on Delivery"
    }
  }
}
```
