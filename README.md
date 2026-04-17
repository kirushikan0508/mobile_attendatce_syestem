# 📱 Mobile Attendance System

A **full-stack mobile attendance system** combining QR code scanning, facial recognition, and real-time session management. Built with a micro-service architecture for scalability and clean separation of concerns.

---

## 🏗️ Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        MOBILE CLIENT                             │
│                   React Native (Expo)                            │
│          QR Scanner  ·  Camera  ·  Dashboard                     │
└──────────────┬────────────────────────┬──────────────────────────┘
               │  REST API              │  REST API
               ▼                        ▼
┌──────────────────────────┐  ┌─────────────────────────────────┐
│     BACKEND API          │  │     FACE RECOGNITION SERVICE    │
│  Node.js + Express.js    │  │     Python + FastAPI             │
│                          │  │                                 │
│  • Auth (JWT)            │  │  • OpenCV + dlib                │
│  • Course Management     │◄─┤  • 128-d face encoding         │
│  • Session / QR Codes    │  │  • Real-time verification       │
│  • Attendance Records    │  │  • Face registration            │
│  • Statistics / Reports  │  │  • Detection endpoints          │
└──────────┬───────────────┘  └──────────┬──────────────────────┘
           │                             │
           ▼                             ▼
┌──────────────────────────────────────────────────────────────────┐
│                         MongoDB                                  │
│                                                                  │
│   users  ·  courses  ·  sessions  ·  attendances                 │
│                                                                  │
│   JSON Schema Validation  ·  Compound Indexes                    │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```
complete/
├── frontend/               # React Native mobile app (Expo)
│   ├── app/                # Expo Router screens
│   ├── components/         # Reusable UI components
│   ├── services/           # API client layer
│   ├── context/            # React Context providers
│   ├── constants/          # Theme, colors, config
│   └── app.json            # Expo configuration
│
├── backend/                # Node.js + Express REST API
│   ├── config/             # Database connection
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Auth, validation
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routers
│   ├── utils/              # Logger, helpers
│   ├── server.js           # Entry point
│   └── package.json
│
├── face-service/           # Python FastAPI micro-service
│   ├── routes/             # API endpoints
│   ├── services/           # Face recognition logic
│   ├── config.py           # Settings (Pydantic)
│   ├── main.py             # Entry point
│   └── requirements.txt
│
├── database/               # MongoDB schema definitions
│   ├── schemas/            # JSON Schema validation files
│   └── seed.js             # Database initialization script
│
└── README.md               # ← You are here
```

---

## 🔑 Key Features

| Feature | Description |
|---|---|
| **QR Attendance** | Time-limited, HMAC-signed QR codes refresh every 30s to prevent replay attacks |
| **Face Verification** | 128-dimensional dlib encoding with configurable match tolerance (default 0.45) |
| **Dual Verification** | Combine QR + Face for high-security attendance (`qr+face` method) |
| **Role-Based Access** | Three roles — `student`, `teacher`, `admin` — with middleware-enforced permissions |
| **Real-time Stats** | Aggregation pipelines for per-student attendance rates |
| **Geo-fencing** | Optional GPS location validation on check-in |
| **Rate Limiting** | API rate limiting (100 req / 15 min) + Helmet security headers |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **MongoDB** ≥ 7.0 (local or Atlas)
- **Expo CLI** (`npx expo`)

### 1. Backend API

```bash
cd backend
cp .env.example .env          # Edit with your values
npm install
npm run dev                   # Starts on http://localhost:5000
```

### 2. Face Recognition Service

```bash
cd face-service
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
cp .env.example .env
pip install -r requirements.txt
uvicorn main:app --reload     # Starts on http://localhost:8000
```

> **Note:** `dlib` requires CMake and a C++ compiler. On Windows, install Visual Studio Build Tools.

### 3. Database Setup

```bash
cd database
node seed.js                  # Creates collections + indexes
```

### 4. Mobile App

```bash
cd frontend
npm install
npx expo start                # Opens Expo DevTools
```

Scan the QR code with **Expo Go** (iOS/Android) or press `a` for Android emulator / `i` for iOS simulator.

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & receive JWT |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/profile` | Update profile |

### Courses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | List courses (role-filtered) |
| POST | `/api/courses` | Create course (teacher/admin) |
| GET | `/api/courses/:id` | Get course details |
| POST | `/api/courses/:id/enroll` | Enroll student |
| PUT | `/api/courses/:id` | Update course |
| DELETE | `/api/courses/:id` | Delete course |

### Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions` | Start session & generate QR |
| POST | `/api/sessions/:id/refresh-qr` | Refresh QR code |
| PATCH | `/api/sessions/:id/end` | End session |
| GET | `/api/sessions/course/:courseId` | List sessions |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance/qr` | Mark via QR scan |
| POST | `/api/attendance/face` | Verify via face |
| GET | `/api/attendance/my` | Student's history |
| GET | `/api/attendance/session/:id` | Session records |
| GET | `/api/attendance/stats/:courseId` | Course statistics |

### Face Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register face encoding |
| POST | `/api/verify` | Verify face match |
| POST | `/api/detect` | Detect faces in image |
| GET | `/health` | Health check |

---

## 🔒 Security

- **JWT Authentication** with configurable expiration
- **Bcrypt** password hashing (12 salt rounds)
- **HMAC-SHA256** QR code integrity validation
- **Helmet.js** security headers
- **Rate limiting** to prevent brute-force attacks
- **CORS** configuration for allowed origins
- **Input validation** via express-validator

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native, Expo, Expo Router |
| Backend API | Node.js, Express.js |
| Face Service | Python, FastAPI, OpenCV, dlib |
| Database | MongoDB with Mongoose / Motor |
| Auth | JWT (jsonwebtoken / python-jose) |
| QR Codes | `qrcode` (generation), Expo Camera (scanning) |

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details.
