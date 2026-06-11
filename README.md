# Inventory & Order Management System (IMS Pro)

A professional, high-performance, dark-themed **Inventory & Order Management System** built for college assignment submission.

## Tech Stack & Architecture

- **Backend API:** FastAPI (Python 3.11), SQLAlchemy, Pydantic, PostgreSQL.
- **Frontend Client:** React 18, Vite, React Router, Axios, Lucide Icons.
- **Containerization:** Docker & Docker Compose.
- **Hosting Platforms:** Render.com (Backend API + Database) & Vercel (Frontend Web App).

---

## Features

1. **Dashboard:** Summarizes total products, total customers, overall orders, out-of-stock count, low stock alarms, and total calculated inventory asset value.
2. **Products Management:** Complete CRUD with unique SKU constraints and initial stock setups.
3. **Customer Directory:** Manage customer accounts with unique email fields.
4. **Order Placement:** Sales item selection with automatic transactional stock verification, price aggregation, and instant inventory deduct on submit. Includes status workflows (Pending, Confirmed, Shipped, Cancelled).
5. **Inventory Real-Time Status:** Grid monitoring stock levels classified by states ("In Stock", "Low Stock", "Out of Stock") with visual highlights.

---

## 1. Running Locally (Docker Compose)

The easiest way to run the entire stack is with **Docker Compose**. Make sure you have Docker installed and running.

1. In the root directory, start the services:
   ```bash
   docker-compose up --build
   ```
2. Once the build finishes, access:
   - **Frontend App:** [http://localhost](http://localhost) (mapped to port 80)
   - **Backend API:** [http://localhost:8000](http://localhost:8000)
   - **Interactive API Documentation (Swagger):** [http://localhost:8000/api/docs](http://localhost:8000/api/docs)

---

## 2. Running Locally (Without Docker)

### Backend Setup:
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy environment template and configure:
   ```bash
   copy .env.example .env
   ```
   *(Update database URL to your local PostgreSQL connection)*
5. Start the backend server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup:
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start Vite dev server:
   ```bash
   npm run dev
   ```
4. Open your browser to the local dev URL displayed (usually `http://localhost:5173`).

---

## 3. How to Deploy (Render + Vercel)

### Step A: Push code to a new GitHub Repository
1. Initialize git inside the project root:
   ```bash
   git init
   ```
2. Create a `.gitignore` file in the root:
   ```text
   # Python
   __pycache__/
   *.pyc
   venv/
   .env

   # Node
   node_modules/
   dist/
   .env.local
   ```
3. Stage and commit all files:
   ```bash
   git add .
   git commit -m "feat: initial commit for Inventory & Order Management System"
   ```
4. Create a new repository on your GitHub account, copy the remote link, and run:
   ```bash
   git remote add origin YOUR_GITHUB_REPO_LINK
   git branch -M main
   git push -u origin main
   ```

---

### Step B: Deploy PostgreSQL & Backend to Render.com

1. Sign up/Log in to **[Render.com](https://render.com/)**.
2. **Deploy Database:**
   - Click **New +** and select **PostgreSQL**.
   - Name it `inventory-db`, leave default options, and click **Create Database**.
   - Once database is active, copy the **Internal Database URL** (for backend communication) and **External Database URL** (if you want to access it from home).
3. **Deploy Backend Service:**
   - Click **New +** and select **Web Service**.
   - Connect your GitHub Repository.
   - Configure the following settings:
     - **Name:** `inventory-management-backend`
     - **Root Directory:** `backend` (Important: must target the backend folder)
     - **Runtime:** `Python 3`
     - **Build Command:** `pip install -r requirements.txt`
     - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Click **Advanced** and add the following Environment Variables:
     - `DATABASE_URL` = *(Paste your Render **Internal Database URL** here)*
     - `ALLOWED_ORIGINS` = `https://your-frontend-vercel-link.vercel.app` (You can update this after deploying the frontend)
   - Click **Create Web Service**.

---

### Step C: Deploy Frontend to Vercel

1. Sign up/Log in to **[Vercel](https://vercel.com/)**.
2. Click **Add New** → **Project**.
3. Import your GitHub Repository.
4. Configure the project settings:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend` (Important: must target the frontend folder)
   - **Environment Variables:**
     - Add `VITE_API_URL` = `https://your-backend-render-link.onrender.com` (Paste the live URL of your Render backend service)
5. Click **Deploy**.
6. Copy your live Vercel frontend URL and update the `ALLOWED_ORIGINS` variable inside Render's Backend Service dashboard to allow communication.

---

## 4. Build and Push to Docker Hub

You need to submit a Docker Hub Image link. Here is how to build and upload your backend container image:

1. Log in to Docker on your computer:
   ```bash
   docker login
   ```
2. Navigate to your backend directory:
   ```bash
   cd backend
   ```
3. Build the backend image tagging it with your Docker Hub username:
   ```bash
   docker build -t YOUR_DOCKER_HUB_USERNAME/inventory-backend:latest .
   ```
4. Push the image to Docker Hub:
   ```bash
   docker push YOUR_DOCKER_HUB_USERNAME/inventory-backend:latest
   ```
5. Copy your public Docker Hub repository image link to submit!

---

## 5. Submission Links Checklist

For your submission forms:
- **GitHub Repository Link:** `https://github.com/YOUR_USERNAME/YOUR_REPO_NAME`
- **Backend Docker Hub Image Link:** `https://hub.docker.com/r/YOUR_USERNAME/inventory-backend`
- **Frontend Hosted URL:** `https://YOUR_PROJECT.vercel.app`
- **Backend API Hosted URL:** `https://YOUR_BACKEND.onrender.com`
