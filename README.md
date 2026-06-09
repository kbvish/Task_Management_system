# Task Management System (TaskFlow)

TaskFlow is a premium, full-stack personal productivity board application. Users can register, log in, create projects, manage tasks within interactive Kanban boards (To Do, In Progress, Done columns), and get quick metrics overview of their workspace.

---

## 🛠️ File Structure & Description Mapping

Here is the exact map of the codebase explaining **which file is used for what feature**:

### 1. Backend Core & Tasks Module (`backend/`)
- [backend/app/main.py](file:///d:/Projects/task-management-system/backend/app/main.py): Entry point for FastAPI. Registers API routers (auth, projects, tasks) and configures CORS middleware so the frontend can query it.
- **Authentication**:
  - [backend/app/core/auth.py](file:///d:/Projects/task-management-system/backend/app/core/auth.py): Implements security schemas (`OAuth2PasswordBearer` pointing to `/auth/token`) and parses JWT payloads to authenticate users (`get_current_user`).
  - [backend/app/core/security.py](file:///d:/Projects/task-management-system/backend/app/core/security.py): Standardizes password hashing (Bcrypt) and JWT token generation.
  - [backend/app/routers/auth.py](file:///d:/Projects/task-management-system/backend/app/routers/auth.py): Handles HTTP endpoints:
    - `POST /auth/register` (JSON registration)
    - `POST /auth/login` (JSON login)
    - `POST /auth/token` (Form-urlencoded login for the Swagger UI "Authorize" lock 🔒)
  - [backend/app/services/user_service.py](file:///d:/Projects/task-management-system/backend/app/services/user_service.py): Service layer queries to fetch, create, and verify users in the database.
  - [backend/app/schemas/user.py](file:///d:/Projects/task-management-system/backend/app/schemas/user.py): Pydantic input/output validation models for registration and logins.
- **Projects**:
  - [backend/app/models/project.py](file:///d:/Projects/task-management-system/backend/app/models/project.py): SQL database table structure for projects. Added cascade delete constraints to clean up tasks.
  - [backend/app/routers/projects.py](file:///d:/Projects/task-management-system/backend/app/routers/projects.py): Project endpoints: creation, lists, single-fetching, updates, and deletion.
  - [backend/app/services/project_service.py](file:///d:/Projects/task-management-system/backend/app/services/project_service.py): Queries to fetch, create, update, and delete projects, checking ownership.
  - [backend/app/schemas/project.py](file:///d:/Projects/task-management-system/backend/app/schemas/project.py): Pydantic validators for projects.
- **Tasks**:
  - [backend/app/models/task.py](file:///d:/Projects/task-management-system/backend/app/models/task.py): SQL database table structure for tasks (id, title, description, status, project_id, created_at).
  - [backend/app/routers/tasks.py](file:///d:/Projects/task-management-system/backend/app/routers/tasks.py): Task endpoints: creation, updates, column status-shifts, and deletes.
  - [backend/app/services/task_service.py](file:///d:/Projects/task-management-system/backend/app/services/task_service.py): Queries to manage task CRUD, checking that tasks belong to the user's projects.
  - [backend/app/schemas/task.py](file:///d:/Projects/task-management-system/backend/app/schemas/task.py): Pydantic models for tasks.
- **Database & Migrations**:
  - [backend/app/database/database.py](file:///d:/Projects/task-management-system/backend/app/database/database.py): Configures SQLAlchemy engine, session maker, and DeclarativeBase.
  - [backend/migrations/versions/a17687ba12c6_create_tasks_table.py](file:///d:/Projects/task-management-system/backend/migrations/versions/a17687ba12c6_create_tasks_table.py): Alembic database migration file to automatically setup the tasks table in MySQL.

### 2. Frontend React Client (`frontend/`)
- [frontend/src/App.tsx](file:///d:/Projects/task-management-system/frontend/src/App.tsx): Routes configuration. Establishes private/guarded paths (wrapped in the Dashboard Layout) and public paths (Login, Register).
- [frontend/src/main.tsx](file:///d:/Projects/task-management-system/frontend/src/main.tsx): Mounts the React virtual DOM and imports global styles.
- [frontend/src/index.css](file:///d:/Projects/task-management-system/frontend/src/index.css): Imports Tailwind CSS v4, outfit/inter Google Fonts, and custom scrollbar designs.
- [frontend/src/services/api.ts](file:///d:/Projects/task-management-system/frontend/src/services/api.ts): Centralized Axios client that intercepts outgoing HTTP requests to inject the JWT token header.
- [frontend/src/context/AuthContext.tsx](file:///d:/Projects/task-management-system/frontend/src/context/AuthContext.tsx): Manages logged-in session state and parses active user email from base64 JWT payloads.
- **Pages & Components**:
  - [frontend/src/components/Layout.tsx](file:///d:/Projects/task-management-system/frontend/src/components/Layout.tsx): Layout containing the desktop navigation sidebar (showing active projects list, quick project creator, profile status, and sign-out button).
  - [frontend/src/pages/Login.tsx](file:///d:/Projects/task-management-system/frontend/src/pages/Login.tsx): Modern entry login card.
  - [frontend/src/pages/Register.tsx](file:///d:/Projects/task-management-system/frontend/src/pages/Register.tsx): Account registration page.
  - [frontend/src/pages/Dashboard.tsx](file:///d:/Projects/task-management-system/frontend/src/pages/Dashboard.tsx): Overview showing cards for active projects, total workspace tasks statistics, and a listing of the 10 most recent tasks across all boards.
  - [frontend/src/pages/ProjectBoard.tsx](file:///d:/Projects/task-management-system/frontend/src/pages/ProjectBoard.tsx): Kanban task board (To Do, In Progress, Done columns) with modals for viewing/modifying task details and quick arrows to move tasks between columns.

---

## 🚀 Setup & Launch Guide

### 1. Database Configuration
Ensure MySQL is running. The project is configured to connect to:
`mysql://root:root123@localhost:3306/task_management`

*(To configure a different URL, modify `DATABASE_URL` in [backend/.env](file:///d:/Projects/task-management-system/backend/.env))*

---

### 2. Launch Backend API
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Apply the Alembic migrations to setup the database tables:
   ```bash
   uv run alembic upgrade head
   ```
3. Start the FastAPI development server:
   ```bash
   uv run uvicorn app.main:app --reload
   ```
   *The interactive Swagger documentation will be available at **`http://localhost:8000/docs`**.*

---

### 3. Launch Frontend Client
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The web interface will open at **`http://localhost:5173`**.*

---

## 🔒 Swagger UI Auth Authorization (Step-by-Step)

If you are using the interactive OpenAPI docs at `http://localhost:8000/docs` directly, here is how you authorize:

### Step A: Register the User (if not done)
1. In Swagger UI, expand **`POST /auth/register`**.
2. Click **"Try it out"**.
3. Set the request body to:
   ```json
   {
     "name": "User 1",
     "email": "user1@example.com",
     "password": "123456"
   }
   ```
4. Click **"Execute"**. (If it returns `400 Email already registered`, you can skip directly to Step B).

### Step B: Lock the Padlocks 🔒
1. Click the green **"Authorize"** button on the top-right of the docs.
2. In the modal:
   * **username**: `user1@example.com`
   * **password**: `123456`
   * *Leave client_id and client_secret blank*
3. Click **"Authorize"**, then **"Close"**.

*All lock icons will turn locked 🔒. Swagger will automatically inject the authentication header for all future requests you test on the page.*
