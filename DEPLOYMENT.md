# Deployment Guide: Smart Parking Lot Management System

This guide explains how to host the Smart Parking Lot Management System in a production environment. 

Because the system is a full-stack application with a **Java Spring Boot** backend, **MySQL** database, and a **React** frontend, it cannot be hosted entirely on Vercel (which only supports static frontends and serverless Node.js/Go/Python functions).

Instead, we deploy using a **decoupled architecture**:
1. **Database**: Hosted on a cloud MySQL provider (e.g., TiDB Cloud, Aiven, or Railway MySQL).
2. **Backend (Spring Boot API)**: Hosted on a container platform (e.g., Railway, Render, or Koyeb).
3. **Frontend (React)**: Hosted on **Vercel** and configured to query the deployed backend URL.

---

## Part 1: Deploying the MySQL Database

You can spin up a free-tier MySQL instance on several cloud platforms. We recommend **Railway** (which allows running MySQL alongside Spring Boot in one click) or **Aiven / TiDB Cloud**.

### Option A: Railway MySQL
1. Go to [Railway.app](https://railway.app) and create an account.
2. Click **New Project** -> **Provision MySQL**.
3. Railway will spin up a database and expose connection variables:
   - `MYSQLHOST`
   - `MYSQLPORT`
   - `MYSQLDATABASE`
   - `MYSQLUSER`
   - `MYSQLPASSWORD`
4. Copy these values to connect your backend.

---

## Part 2: Deploying the Spring Boot Backend

You can host the backend container on **Railway** or **Render**.

### Option A: Railway (Recommended)
1. Push your code repository to **GitHub**.
2. On your Railway dashboard, click **New Project** -> **Deploy from GitHub repo**.
3. Select your repository and specify the root directory as `/backend`.
4. Add the following **Environment Variables** in the Railway service settings:
   - `SPRING_PROFILES_ACTIVE=mysql` (This activates our production MySQL configuration in `application-mysql.properties`)
   - `MYSQL_HOST=${{MySQL.MYSQLHOST}}` (Binds Railway's MySQL hostname)
   - `MYSQL_PORT=${{MySQL.MYSQLPORT}}` (Binds Railway's MySQL port)
   - `MYSQL_DB=${{MySQL.MYSQLDATABASE}}`
   - `MYSQL_USER=${{MySQL.MYSQLUSER}}`
   - `MYSQL_PASSWORD=${{MySQL.MYSQLPASSWORD}}`
5. Railway will detect the `pom.xml`, build it using Java 17, run tests, and spin up the backend jar.
6. In the service settings, click **Generate Domain** to get a public URL (e.g. `https://smart-parking-backend.up.railway.app`).

### Option B: Render
1. Create an account on [Render](https://render.com).
2. Click **New** -> **Web Service** and link your GitHub repository.
3. Configure the service settings:
   - **Root Directory**: `backend`
   - **Build Command**: `./mvnw clean package -DskipTests`
   - **Start Command**: `java -jar target/smart-parking-system-0.0.1-SNAPSHOT.jar`
4. Add the Environment Variables:
   - `SPRING_PROFILES_ACTIVE=mysql`
   - `MYSQL_HOST`: (Your cloud MySQL host address)
   - `MYSQL_PORT`: `3306`
   - `MYSQL_DB`: `parking_db`
   - `MYSQL_USER`: (Your database username)
   - `MYSQL_PASSWORD`: (Your database password)
5. Generate a public service URL.

---

## Part 3: Deploying the React Frontend on Vercel

Once your backend is running and you have its public URL (e.g. `https://smart-parking-backend.up.railway.app`), you can deploy the React app to Vercel.

### Step 1: Update API Base URL configuration
Before deploying, we need to make sure the React application requests are sent to the production backend instead of using the local development proxy.

We can support this by creating an environment-based fetch utility, or by adding a `.env.production` file to our React frontend:

Create a file named `frontend/.env.production`:
```env
VITE_API_URL=https://your-backend-url.up.railway.app
```
(Replace this URL with the actual backend URL generated in Part 2).

Then, update your React component API calls to prefix with `import.meta.env.VITE_API_URL || ''`. For example, in `App.jsx`, `EntryView.jsx`, etc.:
`fetch(`${import.meta.env.VITE_API_URL || ''}/api/tickets/entry`)`

### Step 2: Push to GitHub and Import to Vercel
1. Log in to [Vercel](https://vercel.com).
2. Click **Add New** -> **Project**.
3. Import your GitHub repository.
4. Configure the Project details:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Under **Environment Variables**, add:
   - Key: `VITE_API_URL`
   - Value: `https://your-backend-url.up.railway.app` (Your active backend service URL)
6. Click **Deploy**.
7. Vercel will build and deploy the React static bundle and give you a public URL (e.g. `https://smart-parking-system.vercel.app`).
