<div align="center">

# Latte & Olive Bistro — Restaurant Management System

**Full-Stack Restaurant Operations, Online Ordering, Table Reservation & Analytics Platform**

![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-A67C52?style=for-the-badge&logo=react&logoColor=white)
![CSS3](https://img.shields.io/badge/Styling-Custom%20CSS3-C8A986?style=for-the-badge&logo=css3&logoColor=4A3728)
![Django](https://img.shields.io/badge/Backend-Django%206%20%2B%20DRF-6F7F5F?style=for-the-badge&logo=django&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-4A3728?style=for-the-badge&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-SimpleJWT%20RBAC-A67C52?style=for-the-badge)

</div>

---

## Overview

**Latte & Olive Bistro** is a complete, full-stack **Restaurant Management System** built with **Django REST Framework** and **React.js**. It streamlines daily restaurant operations for administrators and kitchen staff while delivering an intuitive, warm, and responsive dining experience for customers.

From browsing **34+ curated dishes across 10 culinary categories** (including authentic **Bangladeshi Specials & Street Food**) to booking **special-occasion dining tables with interior previews**, tracking **5-stage live order progress**, and generating **printable itemized bills**, every workflow is backed by strict server-side validation and role-based access control.

---

## Screenshots

| Home & Hero Showcase | Menu & Bangladeshi Specials |
| :---: | :---: |
| <img width="100%" alt="Home Page" src="https://github.com/user-attachments/assets/83445117-d0dc-49bc-8781-4673c19ecbbb" /> | <img width="100%" alt="Menu Page" src="https://github.com/user-attachments/assets/e8d6d944-b4cb-40bc-a115-b3f029007513" /> |

| Table Reservations & Special Occasions | Admin Dashboard & Operations |
| :---: | :---: |
| <img width="100%" alt="Table Reservations" src="https://github.com/user-attachments/assets/8eca5d2c-10ca-4fca-bc75-0dfbb7d47c21" /> | <img width="100%" alt="Admin Dashboard" src="https://github.com/user-attachments/assets/b7658f8a-b954-41a1-a544-0912982459df" /> |

| Full Menu View | Special Occasion Packages |
| :---: | :---: |
| <img width="100%" alt="Menu View" src="screenshots/menu.png" /> | <img width="100%" alt="Reservations View" src="screenshots/reservations.png" /> |

| Home Showcase | Login Page |
| :---: | :---: |
| <img width="100%" alt="Home View" src="screenshots/home.png" /> | <img width="100%" alt="Login View" src="screenshots/login.png" /> |

---

## Tech Stack & Architecture

| Layer | Technology Used | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | **React 19**, **Vite**, **React Router DOM** | Multi-page SPA with role-protected routes & automatic scroll restoration |
| **Styling & Icons** | **Custom CSS3**, **Playfair Display**, **Plus Jakarta Sans**, **Lucide Icons** | Responsive grids, modal dialogs, print-friendly bills & warm light-brown theme |
| **HTTP Client** | **Axios** | Centralized API client with automatic JWT Bearer token interceptor |
| **Backend API** | **Python 3.12**, **Django 6.1**, **Django REST Framework** | RESTful endpoints, backend price/total calculation & business rule enforcement |
| **Authentication** | **SimpleJWT** (`djangorestframework-simplejwt`) | Secure password hashing & JWT access/refresh tokens for Admin, Staff & Customer |
| **Database** | **SQLite** (`db.sqlite3`) | Relational schema with 10 models (Users, Categories, Dishes, Tables, Cart, Orders, Payments, Reservations) |
| **Media & Imagery** | **Pillow** + **Curated Culinary & Interior Photography** | Supports both local image uploads and high-resolution dish/interior URLs |

---

## Core Capabilities & Modules

1. **Authentication & Role-Based Access Control (RBAC)**:
   - Supports **Admin (Restaurant Manager)**, **Staff (Kitchen & Service)**, and **Customer** roles.
   - Protected frontend routes (`ProtectedRoute`) and DRF API permissions (`IsAdminRole`, `IsAdminOrStaffRole`, `IsAdminOrReadOnly`).
2. **Food Category & Menu Management (34+ Dishes, 10 Categories)**:
   - Includes **Bangladeshi Specials** (*Old Dhaka Kacchi Biryani, Shahi Morog Polao, Beef Bhuna & Khichuri, Shorshe Ilish, Dhakaiya Beef Tehari*), **Bangladeshi Street & Drinks** (*Fuchka Platter, Chotpoti, Beef Shingara, Mint Borhani, Bogura Mishti Doi*), **Wood-Fired Pizza**, **Gourmet Burgers**, **Pasta & Risotto**, **Rice & Grill Platters**, **Salads & Bowls**, **Crafted Drinks**, and **Artisan Desserts**.
   - Every dish includes **Prep Time**, **Spice Level**, **Availability Status**, **Culinary Authenticity Promise**, and **Related Dishes**.
3. **Interactive Table Management & Special Occasion Reservations (`/reservations`)**:
   - Customers can browse **12 restaurant tables with interior zone photos** (*Window Alcove, Garden Patio, Private Velvet Booth, Candlelight Corner, Royal Banquet Table*).
   - Advance table booking with **Special Occasion** (*Birthday, Anniversary, Candlelight Date, Family Gathering, Business Dinner*) and **Decoration Theme** (*Birthday Balloons & Cake Setup, Romantic Rose & Candlelight, Royal Golden Table*).
4. **Shopping Cart & Secure Checkout (`/cart`, `/checkout`)**:
   - Add, increment/decrement, remove, or clear cart items.
   - Subtotals and order totals are **calculated strictly on the backend** with unit prices snapshotted at purchase time.
   - Visual table selector for Dine-In or Takeaway and payment method selection (**Cash**, **Card**, **Mobile Banking**).
5. **Order Management, Billing & Live Tracking (`/orders`, `/orders/:id`)**:
   - **5-Step Live Order Progress Bar**: `Pending` → `Confirmed` → `Preparing` → `Ready` → `Completed` (or `Cancelled`).
   - Printable itemized bill/invoice with simulated **Pay Now** workflow.
6. **Admin Operations Dashboard & Sales Reports (`/admin`, `/admin/reports`)**:
   - Live KPIs: **Total Sales**, **Today's Revenue**, **Total Orders**, **Today's Orders**, **Pending Payments**, **Available Tables**, **Menu Dishes**, and **Customers**.
   - Visual **Orders Pipeline Chart**, **Table Occupancy Breakdown**, **Revenue by Category**, **Collected Payments by Method**, and **Top-Selling Dishes** (excluding cancelled orders).
7. **Dedicated Staff Kitchen Portal**:
   - Staff accounts access a focused portal to manage incoming orders, update preparation statuses, confirm reservations, and process payments.

---

## Screenshots

| Home Page | Full Menu & Bangladeshi Specials |
| :---: | :---: |
| ![Home Page](screenshots/home.png) | ![Menu Page](screenshots/menu.png) |

| Special Occasion Table Reservations | Login Page |
| :---: | :---: |
| ![Reservations Page](screenshots/reservations.png) | ![Login Page](screenshots/login.png) |

---

## REST API Endpoints

| Method | Endpoint | Purpose | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register/` | Register a new customer account | Public |
| `POST` | `/api/login/` | Authenticate & obtain JWT tokens | Public |
| `GET/PUT` | `/api/profile/` | View or update user profile | Authenticated |
| `GET/POST` | `/api/categories/` | List or create food categories | Public read / Admin write |
| `PUT/DELETE` | `/api/categories/:id/` | Update or delete category | Admin |
| `GET/POST` | `/api/foods/` | List available dishes or create dish | Public read / Admin write |
| `GET/PUT/DELETE` | `/api/foods/:id/` | Dish details, update or delete | Public read / Admin write |
| `GET/POST` | `/api/tables/` | List or add restaurant tables | Public read / Admin write |
| `PUT/PATCH/DELETE` | `/api/tables/:id/` | Update table info/status or delete | Admin |
| `GET/POST` | `/api/reservations/` | View permitted or create reservation | Authenticated |
| `PATCH` | `/api/reservations/:id/status/` | Confirm, complete or cancel booking | Admin / Staff |
| `GET` | `/api/cart/` | View current user's shopping cart | Authenticated |
| `POST` | `/api/cart/add/` | Add available food item to cart | Authenticated |
| `PATCH/DELETE` | `/api/cart/items/:id/` | Update quantity or remove item | Authenticated |
| `DELETE` | `/api/cart/clear/` | Clear all items from cart | Authenticated |
| `GET/POST` | `/api/orders/` | List permitted orders or place order | Authenticated |
| `GET` | `/api/orders/:id/` | View order details & bill | Owner / Admin / Staff |
| `PATCH` | `/api/orders/:id/status/` | Update order preparation status | Admin / Staff |
| `GET` | `/api/payments/` | List permitted billing records | Authenticated |
| `POST` | `/api/payments/:id/pay/` | Complete simulated payment | Owner / Admin / Staff |
| `GET` | `/api/customers/` | List registered customers & spend | Admin |
| `GET` | `/api/dashboard/` | Dashboard & sales report analytics | Admin |

---

## How to Run Locally

### 1. Backend Setup (Django + SQLite)
```powershell
cd backend
python -m venv venv
.\venv\Scripts\pip.exe install -r requirements.txt
.\venv\Scripts\python.exe manage.py migrate
.\venv\Scripts\python.exe manage.py seed_data
.\venv\Scripts\python.exe manage.py runserver
```
Backend server runs at: **http://127.0.0.1:8000**

### 2. Frontend Setup (React + Vite)
Open a new terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.


