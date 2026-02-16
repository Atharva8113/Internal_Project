# Smart Campus GIS Project

This project is a **Full-Stack Spatial Application** designed for campus management. It features an interactive map that visualizes building layouts (fetched from **Oracle Spatial**) and displays real-time event schedules (fetched from **MongoDB**).

## 🚀 Key Features

*   **Interactive 3D-Like Map:** Uses **Leaflet.js** to render building geometries stored as `SDO_GEOMETRY` in the Oracle Database.
*   **Hybrid Database Architecture:**
    *   **Spatial Data:** Managed by **Oracle Database 21c Express Edition**.
    *   **Dynamic Data:** Managed by **MongoDB** (NoSQL).
*   **Real-Time Dashboard:** A responsive React UI that updates instantly upon selecting a building.

## 🛠️ Technology Stack

*   **Frontend:** React.js, Leaflet Maps, Tailwind CSS, Axios.
*   **Backend:** Node.js, Express.js.
*   **Databases:**
    *   **Oracle:** Storing Spatial/Geometric Data (Polygons).
    *   **MongoDB:** Storing flexible Event/Schedule Data.

## 📂 Project Structure

*   **`backend/`**: Node.js API server.
    *   `server.js`: Main entry point (API routes).
    *   `db.js`: Database connection logic.
    *   `models/`: Mongoose schemas.
*   **`frontend/`**: React application.
    *   `src/App.jsx`: Main UI component containing the Map logic.
    *   `src/main.jsx`: Entry point.
*   **`database/`**: SQL scripts for Oracle.
    *   `init_oracle_final.sql`: The definitive script to create tables and insert Mumbai-based coordinates.

## ⚙️ Setup Instructions

### Prerequisites
*   Node.js (v16+)
*   Oracle Database XE (11g or 21c)
*   MongoDB (Community Edition)

### 1. Database Setup
1.  **Oracle:**
    *   Log in to SQL*Plus as a system admin.
    *   Run the script: `@database/init_oracle_final.sql`
2.  **MongoDB:**
    *   Ensure MongoDB is running locally on port 27017.
    *   (Optional) Run `node backend/seed.js` to populate sample event data.

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
*Server runs on: http://localhost:5000*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*App runs on: http://localhost:5173*

## 📜 Usage
1.  Open the web app.
2.  The "Campus Dashboard" shows an overview of events.
3.  Click on any colored building (Red/Green polygons) on the map.
4.  The sidebar updates to show events specific to that building.

---
**Created for Internal Project Submission**
