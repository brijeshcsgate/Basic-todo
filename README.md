## MERN Todo List with Base64 File Upload

Simple Todo application built with **MongoDB, Express, React, Node**.  
Each todo supports full CRUD and optional **file upload stored as Base64** in MongoDB.

### Backend (Express + MongoDB)

- **Location**: `backend`
- **Features**:
  - CRUD endpoints: `GET/POST/PUT/DELETE /api/todos`
  - Todo fields: `title`, `description`, `completed`, `fileName`, `fileType`, `fileData` (Base64 string)

#### Backend setup

1. Open a terminal in `backend`:

   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file in `backend` (optional – or use the default URI):

   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/todo_mern_base64
   PORT=5000
   ```

3. Start the backend:

   ```bash
   npm run dev
   # or
   npm start
   ```

   The API will run on `http://localhost:5000`.

### Frontend (React + Vite + Custom CSS)

- **Location**: `frontend`
- **Features**:
  - Create, read, update, delete todos
  - Upload a file; it is converted to Base64 in the browser and sent to the backend
  - If a todo has a file, a **“View file”** button opens it in a new tab
  - Custom modern UI styles (no CSS framework)

#### Frontend setup

1. Open another terminal in `frontend`:

   ```bash
   cd frontend
   npm install
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

3. Open the printed URL (usually `http://localhost:5173`) in your browser.

The frontend expects the backend at `http://localhost:5000/api/todos`.  
If you change the backend port, update `API_URL` in `frontend/src/App.jsx`.


