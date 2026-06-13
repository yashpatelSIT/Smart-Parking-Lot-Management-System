# ValetSmart | Smart Parking Lot Management System

ValetSmart is a modern, responsive, full-stack Smart Parking Lot Management System. It automates key parking operations including vehicle entry (automatic slot allocation), exit (dynamic fee calculation), real-time dashboards, historical transaction logs, and administrative pricing/infrastructure settings.

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS v4, Lucide Icons, CSS Glassmorphism.
- **Backend**: Java 17, Spring Boot 3.3.0, Spring Data JPA, Hibernate, JSR-380 Validation.
- **Database**: 
  - **H2 Database** (In-Memory, default profile for instant local launch).
  - **MySQL Database** (Production profile, configurable via env variables).

---

## 🚀 Local Running Instructions

You can run both the frontend and backend locally with zero database setup required (using the built-in seed-initialized H2 database).

### 1. Run the Spring Boot Backend
Ensure you have **Java 17** installed.

Open a terminal in the `/backend` folder:
```bash
# On Windows PowerShell
.\mvnw.cmd spring-boot:run

# On Linux / macOS
./mvnw spring-boot:run
```

The backend server will bootstrap on port **8080**.
- **REST Base URL**: `http://localhost:8080/api`
- **H2 Console**: Visit `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:parkingdb`, Username: `sa`, Password: `password`)

> [!NOTE]
> On startup, the backend automatically seeds the database with 3 Floors (each containing 12 spots categorized for Cars, Bikes, and Trucks), default pricing rules, 3 active parking tickets, and 3 historical transactions. This lets you test the dashboard immediately.

---

### 2. Run the React Frontend
Ensure you have **Node.js** installed (v18+ recommended).

Open a terminal in the `/frontend` folder:
```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

The development server will launch on port **5173** (or the next available port).
- **Frontend URL**: `http://localhost:5173`
- Vite is configured to proxy `/api` calls directly to `http://localhost:8080` to avoid CORS issues.

---

## 🌐 Deployment (Hosting on Vercel)

Please refer to the detailed [Deployment Guide](file:///C:/Users/yashp/.gemini/antigravity/scratch/smart-parking-system/DEPLOYMENT.md) for full steps.

In short, because Vercel is static-only:
1. Deploy the **MySQL Database** to Railway, TiDB Cloud, or Aiven.
2. Deploy the **Spring Boot Backend** to Railway, Render, or Koyeb. Set `SPRING_PROFILES_ACTIVE=mysql` and add your database credentials as environment variables.
3. Deploy the **React Frontend** to **Vercel** with the environment variable `VITE_API_URL` pointing to your deployed backend API URL.

---

## 📊 REST API Documentation

### 1. Ticket Operations
- **POST** `/api/tickets/entry`: Check-in vehicle.
  - Body: `{ "vehicleNumber": "KA-01-AB-1234", "vehicleType": "CAR" }`
- **POST** `/api/tickets/exit`: Calculate fee, check-out vehicle, and free slot.
  - Body: `{ "ticketNumber": "TKT-12345" }` or `{ "vehicleNumber": "KA-01-AB-1234" }`
- **GET** `/api/tickets/search`: Search active/historical tickets.
  - Query Param: `?query=KA-01-AB-1234`
- **GET** `/api/tickets/active`: Get all currently parked tickets.
- **GET** `/api/tickets/history`: Get all completed transactions.

### 2. Dashboard & Stats
- **GET** `/api/dashboard/summary`: Floor-wise and vehicle-wise real-time occupancy breakdown.
- **GET** `/api/dashboard/analytics`: Quick counts, top floor, dominant category, and revenue reports.

### 3. Administrative Settings
- **GET** `/api/admin/pricing-rates`: List hourly rates.
- **PUT** `/api/admin/pricing-rates`: Modify hourly pricing rates.
- **POST** `/api/admin/floors`: Add a floor (creates 12 default spots).
  - Body: `{ "floorNumber": 4 }`
- **POST** `/api/admin/spots`: Add a custom spot.
  - Body: `{ "floorNumber": 1, "spotNumber": 15, "spotType": "CAR" }`
