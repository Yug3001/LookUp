# LookUp - Face Recognition System

LookUp is a high-performance, single-face recognition and verification system built with a modern web stack and state-of-the-art AI models. It is designed to accurately identify an individual from an image, evaluate the quality of the image, and securely log all verification attempts.

---

##  Table of Contents
1. [Core Motive](#-core-motive)
2. [Key Features](#-key-features)
3. [Frontend Architecture](#-frontend-architecture)
4. [Backend Architecture](#-backend-architecture)
5. [Frontend-Backend Communication](#-frontend-backend-communication)
6. [Database Schema](#️-database-schema)
7. [Complete Workflow](#️-complete-workflow)
8. [Technology Stack](#️-technology-stack)
9. [Environment Variables](#-environment-variables)
10. [Setup and Installation](#-setup-and-installation)

---

##  Core Motive

The primary motive behind **LookUp** is to bridge the gap between heavy, enterprise-grade AI algorithms and seamless, consumer-level web experiences. Traditional facial recognition systems are often clunky, slow, and heavily tied to desktop infrastructure. LookUp was built to prove that by combining highly optimized ONNX inference, in-memory vector similarity search, and a modern React PWA, we can deliver instantaneous, secure, and privacy-conscious biometric verification directly over the web, without compromising on accuracy.

---

##  Key Features

*   **Sub-Second Detection & Recognition:** Powered by InsightFace (`buffalo_l`), delivering lightning-fast face localization and 512-dimensional vector embedding.
*   **5-Point Alignment:** Precision geometric cropping using advanced landmark meshes ensures normalized face crops.
*   **7-Metric Quality Gate:** Every image is scored against strict quality metrics (Blur, Brightness, Contrast, Pose, Resolution, Occlusion, Noise) using MediaPipe and OpenCV.
*   **Vector Gallery Search:** Lightning-fast similarity search using FAISS (Facebook AI Similarity Search) over the enrolled identities.
*   **Human-in-the-Loop (HITL):** Uncertain matches are flagged for manual reviewer feedback.
*   **Full Audit Trail:** Every login, profile update, and face verification event is immutably logged in the database.
*   **Progressive Web App (PWA):** Fully installable on iOS, Android, and Desktop, offering a native app-like experience.

##  Frontend Architecture

The client side is a highly responsive **Single Page Application (SPA)** that also functions as a **Progressive Web App (PWA)**. 

*   **UI/UX:** Built with React 18, it features a glassmorphic, dark-mode optimized design system.
*   **State Management:** Uses React Context (`AuthContext`, `ThemeContext`) to globally manage the user's secure session and UI preferences without heavy third-party libraries.
*   **Routing:** Handled entirely on the client-side via `react-router-dom` to ensure lightning-fast page transitions without server reloads.
*   **Caching & Offline:** The Vite PWA plugin generates a Service Worker that aggressively caches static assets, allowing the UI to load instantly and behave like a native mobile application.

##  Backend Architecture

The server side is an incredibly fast, highly concurrent **FastAPI** application that orchestrates the Heavy AI models, the Relational Database, and the Vector Search Engine.

```mermaid
graph TD
    classDef backend fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff
    classDef database fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff
    classDef ai fill:#8b5cf6,stroke:#5b21b6,stroke-width:2px,color:#fff

    subgraph Backend API [FastAPI Backend Routers]
        AuthRouter["🔐 Auth & Users"]:::backend
        VerificationRouter["📸 Verification Pipeline"]:::backend
        GalleryRouter["🖼️ Gallery Management"]:::backend
    end

    subgraph AI Engine [Machine Learning Core]
        InsightFace["🧠 InsightFace (Detection & Embed)"]:::ai
        MediaPipe["📐 MediaPipe (Mesh & Quality)"]:::ai
    end

    subgraph Storage [Data Layer]
        SQLite[("🗄️ SQLite Database")]:::database
        FAISS[("⚡ FAISS Vector Index")]:::database
        FileSys["📁 Local File System"]:::database
    end

    %% Relationships
    AuthRouter --> SQLite
    
    VerificationRouter --> InsightFace
    VerificationRouter --> MediaPipe
    InsightFace --> VerificationRouter
    VerificationRouter --> FAISS
    VerificationRouter --> SQLite
    
    GalleryRouter --> FAISS
    GalleryRouter --> FileSys
    GalleryRouter --> SQLite
```

##  Frontend-Backend Communication

The system enforces a strict separation of concerns. The React frontend and FastAPI backend communicate exclusively over a standard RESTful HTTP connection.

```mermaid
sequenceDiagram
    participant F as 📱 React Frontend
    participant B as ⚙️ FastAPI Backend
    participant DB as 🗄️ Database & AI

    Note over F,B: 1. Authentication Phase
    F->>B: POST /api/auth/login (JSON: email, password)
    B->>DB: Verify Credentials
    DB-->>B: Valid User
    B-->>F: 200 OK (Returns JWT Bearer Token)
    Note right of F: Frontend saves token<br/>to AuthContext

    Note over F,B: 2. Verification Request Phase
    F->>B: POST /api/review/verify <br/> (Headers: Authorization: Bearer <token>) <br/> (Body: multipart/form-data Image)
    B->>DB: AI Pipeline (Detect -> Crop -> Embed -> FAISS Search)
    DB-->>B: Similarity Score & Decision
    B-->>F: 200 OK (JSON: Match Result, Score, Quality Metrics)
```

*   **REST API & JSON:** Standard HTTP requests (GET, POST, PATCH, DELETE) are used, primarily exchanging lightweight JSON payloads.
*   **Authentication (JWT):** All protected endpoints require a Bearer token. Upon login, the backend issues a JSON Web Token (JWT). The frontend attaches this token to the `Authorization` header (`Bearer <token>`) for all subsequent API calls.
*   **File Uploads:** When images are uploaded (like a face for verification), the frontend uses `multipart/form-data` to securely stream the binary image files.
*   **CORS:** The backend is configured via FastAPI's CORSMiddleware to accept incoming requests from the frontend's origin (e.g., `localhost:5173`).

##  Database Schema

The SQLite relational database acts as the single source of truth. 

*   **`users`**: Stores administrator and end-user accounts (hashed passwords).
*   **`audit_logs`**: Tracks critical actions (logins, password changes) for security compliance.
*   **`gallery_identities`**: Stores biographical metadata (Name, Employee ID) of enrolled people.
*   **`gallery_embeddings`**: Links enrolled photos and their 512-dimensional vectors back to a `gallery_identity`.
*   **`match_events`**: The core audit trail. Logs every verification attempt, the uploaded photo, and the exact similarity score.
*   **`reviewer_feedback`**: Stores manual decisions ("Approve" or "Reject") made by human administrators when the AI flags a `match_event` as "Uncertain".

##  Complete Workflow

1.  **Authentication**: Administrator logs into the PWA Client, receiving a secure JWT token.
2.  **Identity Enrollment**: Administrator creates a new profile in the Gallery and uploads a photo. The AI detects the face, extracts a 512D vector, saves metadata, and updates the FAISS index in memory.
3.  **Verification Request**: A user uploads a probe photo to verify their identity.
4.  **AI Pipeline**: 
    *   **Detect**: InsightFace locates the bounding box. (Auto-pads if too tightly cropped).
    *   **Align**: 5 facial landmarks geometrically normalize the face.
    *   **Quality**: MediaPipe scores the face for brightness, blur, and pose. Rejects if below thresholds.
5.  **Vector Search**: InsightFace generates the 512D vector. The backend queries FAISS to find the closest matching vectors in milliseconds.
6.  **Decision Engine**: The cosine similarity score is compared against `MATCH_THRESHOLD` and `UNCERTAIN_LOWER`.
7.  **Logging**: The entire event, score, and image are saved to `match_events`.
8.  **HITL Review**: If the score falls in the uncertain zone, an administrator submits a manual decision to `reviewer_feedback`.

##  Technology Stack

**Frontend:**
*   **React 18**: Dynamic user interface.
*   **Vite**: Ultra-fast local development and optimized production builds.
*   **Vite PWA Plugin**: Service Worker caching for mobile/desktop installability.

**Backend:**
*   **Python 3.10+**: Core programming language.
*   **FastAPI & Uvicorn**: Modern, extremely fast web framework for REST APIs.
*   **SQLAlchemy**: The ORM used to interact with SQLite.
*   **FAISS (Facebook AI Similarity Search)**: Optimized library to search millions of 512D vectors in milliseconds.
*   **InsightFace (ONNX Runtime)**: AI engine (`buffalo_l` ResNet50) for face detection and vector embedding.
*   **MediaPipe & OpenCV**: Strict image quality analysis (mesh detection, blur calculation).

##  Environment Variables

To run the backend, create a `.env` file in the `backend` directory.

```env
# Security
SECRET_KEY="your-super-secret-key-change-in-production"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Database
DATABASE_URL="sqlite:///./data/lookup.db"

# AI Thresholds
MATCH_THRESHOLD=0.55
UNCERTAIN_LOWER=0.40
MODEL_PACK="buffalo_l"
```

##  Setup and Installation

### 1. Backend Setup
Navigate to the backend directory and install the requirements:
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # On Windows
pip install -r requirements.txt
```

Run the FastAPI server:
```bash
uvicorn app.main:app --reload
```
The API will be available at `http://127.0.0.1:8000`.

### 2. Frontend Setup
Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

Start the development server:
```bash
npm run dev
```
The web application will be available at `http://localhost:5173`.
