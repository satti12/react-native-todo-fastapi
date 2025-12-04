# Todo App - React Native with Offline-First Sync

A complete offline-first todo application built with React Native, featuring local SQLite storage, background synchronization, and a Python FastAPI backend.

## 📱 Project Overview

This is a full-stack todo application that works seamlessly offline and syncs with a backend server when connected. The app uses React Native for the mobile frontend and FastAPI (Python) for the backend API.

### Key Features

- ✅ **Offline-First Architecture** - Works completely offline with local SQLite database
- ✅ **Background Sync** - Automatically syncs data when app is in background
- ✅ **Manual Sync** - Pull-to-refresh or tap sync button for immediate sync
- ✅ **Real-time Updates** - Tasks sync bidirectionally between app and server
- ✅ **Modern UI** - Built with NativeWind (Tailwind CSS for React Native)
- ✅ **Type-Safe** - Full TypeScript support with Drizzle ORM

## 🏗️ Architecture

### Frontend (React Native)
- **Framework**: React Native 0.82.1
- **Language**: TypeScript
- **Database**: SQLite via `@op-engineering/op-sqlite`
- **ORM**: Drizzle ORM
- **Styling**: NativeWind (Tailwind CSS)
- **State Management**: React Hooks
- **Background Tasks**: `react-native-background-fetch`

### Backend (Python FastAPI)
- **Framework**: FastAPI
- **Database**: MySQL (configurable via `.env`)
- **ORM**: SQLAlchemy
- **API Documentation**: Automatic Swagger/OpenAPI docs

## 📂 Project Structure

```
MyApp/
├── src/
│   ├── components/          # React components
│   │   ├── TaskInput.tsx   # Task creation input
│   │   └── TaskList.tsx    # Task list display
│   ├── db/                 # Database layer
│   │   ├── schema.ts       # Drizzle schema definitions
│   │   ├── migrations.ts   # Database migrations
│   │   └── database.ts     # Database initialization
│   └── services/           # Business logic
│       ├── taskService.ts  # Task CRUD operations
│       ├── syncService.ts  # Backend synchronization
│       └── backgroundSync.ts # Background sync setup
├── App.tsx                 # Main app component
└── package.json            # Dependencies

../backend/                 # Python FastAPI backend
├── main.py                 # FastAPI application
├── database.py             # Database configuration
├── models.py               # SQLAlchemy models
├── schemas.py              # Pydantic schemas
└── requirements.txt        # Python dependencies
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20
- Python 3.8+
- React Native development environment set up
  - Android Studio (for Android)
  - Xcode (for iOS, macOS only)
- MySQL (or use SQLite for development)

### Installation

#### 1. Install Frontend Dependencies

```bash
cd MyApp
npm install
```

#### 2. iOS Setup (if developing for iOS)

```bash
cd ios
pod install
cd ..
```

#### 3. Setup Backend

```bash
cd ../backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### 4. Configure Backend Database

Create a `.env` file in the `backend` directory:

```env
DATABASE_URL=mysql+pymysql://username:password@localhost:3306/todoapp
ENVIRONMENT=development
SERVER_PORT=8000
BASE_URL=http://localhost:8000
FRONTEND_URL=*
DEBUG=true
```

**For MySQL:**
- Replace `username`, `password`, and `todoapp` with your MySQL credentials
- Create the database: `CREATE DATABASE todoapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`

**For SQLite (development):**
- Use: `DATABASE_URL=sqlite:///./todoapp.db`

#### 5. Start Backend Server

```bash
cd backend
python main.py
```

The API will be available at:
- API: http://localhost:8000
- Docs: http://localhost:8000/docs

#### 6. Configure Frontend API URL

Edit `src/services/syncService.ts` and update the API URL:

```typescript
const API_BASE_URL = __DEV__
  ? 'http://localhost:8000'  // Change based on your setup
  : 'https://your-production-url.com';
```

**Important URLs:**
- **Android Emulator**: Use `http://10.0.2.2:8000`
- **iOS Simulator**: Use `http://localhost:8000`
- **Physical Device**: Use your computer's IP (e.g., `http://192.168.1.100:8000`)

#### 7. Run the App

```bash
# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## 🔄 How Sync Works

### Offline-First Design

1. **Local Storage**: All tasks are stored in local SQLite database
2. **Change Tracking**: Modified tasks are marked with `needsSync: true`
3. **Background Sync**: Automatically syncs every 15 minutes when app is in background
4. **Manual Sync**: Pull-to-refresh or tap sync button triggers immediate sync

### Sync Flow

1. **Push Phase**: 
   - Sends all tasks with `needsSync: true` to backend
   - Backend processes and stores changes
   - Local tasks marked as synced

2. **Pull Phase**:
   - Requests tasks updated since last sync timestamp
   - Merges server changes with local data
   - Server wins on conflicts (can be customized)

3. **Merge Strategy**:
   - New tasks from server are added
   - Updated tasks replace local versions
   - Deleted tasks are soft-deleted locally

## 📡 API Endpoints

### Tasks
- `GET /api/tasks` - Get all tasks (with pagination)
- `GET /api/tasks/{id}` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

### Sync
- `POST /api/sync/push` - Push local changes to server
- `GET /api/sync/pull?since={timestamp}` - Pull server changes since timestamp

## 🗄️ Database Schema

### Local (SQLite)
```typescript
tasks {
  id: string (UUID)
  title: string
  description: string | null
  completed: boolean
  createdAt: timestamp
  updatedAt: timestamp
  deletedAt: timestamp | null
  needsSync: boolean
}
```

### Backend (MySQL/SQLite)
```python
tasks {
  id: string (UUID)
  title: string
  description: string | null
  completed: boolean
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | null
}
```

## 🔧 Configuration

### Background Sync

Edit `src/services/backgroundSync.ts`:

```typescript
minimumFetchInterval: 15,  // Sync interval in minutes
enableForeground: false,   // Only sync in background
```

### Database Migrations

Migrations are defined in `src/db/migrations.ts` and run automatically on app startup. To add a new migration:

1. Add migration SQL to `migrations.ts`
2. Increment version number
3. Migration runs automatically on next app start

## 🐛 Troubleshooting

### Database Issues
- **Migration errors**: Clear app data and reinstall
- **SQLite errors**: Check console logs for detailed error messages
- **Connection issues**: Verify database file permissions

### Sync Issues
- **Backend not connecting**: 
  - Verify backend server is running
  - Check API_BASE_URL in `syncService.ts`
  - Ensure correct URL for emulator/device
- **CORS errors**: Check backend CORS settings in `main.py`
- **Network errors**: Verify device/emulator can reach backend

### Background Sync Not Working
- **iOS**: Background sync requires app to be used regularly
- **Android**: Check battery optimization settings
- **Both**: Verify `react-native-background-fetch` is properly configured

### Build Issues
- **Native modules not found**: Rebuild the app completely
  ```bash
  # Android
  cd android && ./gradlew clean && cd ..
  npm start -- --reset-cache
  npm run android
  ```

## 📦 Dependencies

### Frontend
- `react-native`: 0.82.1
- `@op-engineering/op-sqlite`: SQLite database
- `drizzle-orm`: Type-safe ORM
- `nativewind`: Tailwind CSS for React Native
- `react-native-background-fetch`: Background synchronization
- `uuid`: Generate unique IDs

### Backend
- `fastapi`: Web framework
- `sqlalchemy`: ORM
- `pymysql`: MySQL driver
- `pydantic`: Data validation
- `uvicorn`: ASGI server

## 📄 License

MIT

## 🤝 Contributing

This is a personal project, but suggestions and improvements are welcome!

---

**Built with ❤️ using React Native and FastAPI**
