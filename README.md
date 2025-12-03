# 📱 Todo App - Full Stack Offline-First Application

A complete offline-first todo application with React Native frontend and Python FastAPI backend, featuring local SQLite storage, background synchronization, and real-time data sync.

## 🚀 Features

- ✅ **Offline-First Architecture** - Works completely offline with local SQLite database
- ✅ **Background Sync** - Automatically syncs data when app is in background
- ✅ **Manual Sync** - Pull-to-refresh or tap sync button for immediate sync
- ✅ **Cross-Platform** - React Native app for iOS and Android
- ✅ **Modern Stack** - TypeScript, Drizzle ORM, NativeWind (Tailwind CSS)
- ✅ **RESTful API** - FastAPI backend with automatic API documentation
- ✅ **Database Migrations** - Automatic migrations on both frontend and backend
- ✅ **Production Ready** - Supports MySQL/PostgreSQL for production

## 📂 Project Structure

```
reactnative/
├── MyApp/                    # React Native Frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── db/              # Database layer (SQLite + Drizzle ORM)
│   │   └── services/        # Business logic & sync
│   ├── App.tsx              # Main app component
│   └── package.json
│
└── backend/                 # Python FastAPI Backend
    ├── main.py              # FastAPI application
    ├── models.py            # SQLAlchemy models
    ├── schemas.py           # Pydantic schemas
    ├── database.py          # Database configuration
    └── requirements.txt
```

## 🛠️ Tech Stack

### Frontend (React Native)
- **Framework**: React Native 0.82.1
- **Language**: TypeScript
- **Database**: SQLite via `@op-engineering/op-sqlite`
- **ORM**: Drizzle ORM
- **Styling**: NativeWind (Tailwind CSS)
- **Background Tasks**: `react-native-background-fetch`

### Backend (Python)
- **Framework**: FastAPI
- **Database**: MySQL (configurable: SQLite/PostgreSQL)
- **ORM**: SQLAlchemy
- **Validation**: Pydantic
- **Server**: Uvicorn

## 🚀 Quick Start

### Prerequisites

- Node.js >= 20
- Python 3.8+
- React Native development environment
- MySQL (or use SQLite for development)

### Frontend Setup

```bash
# Navigate to frontend
cd MyApp

# Install dependencies
npm install

# iOS (if needed)
cd ios && pod install && cd ..

# Run the app
npm run android  # or npm run ios
```

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure database (create .env file)
# DATABASE_URL=mysql+pymysql://user:password@localhost:3306/todoapp

# Run the server
python main.py
```
