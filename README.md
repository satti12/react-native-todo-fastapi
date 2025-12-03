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

The API will be available at:
- **API**: http://localhost:8000
- **Docs**: http://localhost:8000/docs

### Configure Frontend API URL

Edit `MyApp/src/services/syncService.ts` and update:
```typescript
const API_BASE_URL = __DEV__
  ? 'http://localhost:8000'  // Change based on your setup
  : 'https://your-production-url.com';
```

**Important URLs:**
- Android Emulator: `http://10.0.2.2:8000`
- iOS Simulator: `http://localhost:8000`
- Physical Device: `http://YOUR_IP:8000`

## 📡 API Endpoints

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/{id}` - Get single task
- `POST /api/tasks` - Create task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

### Sync
- `POST /api/sync/push` - Push local changes to server
- `GET /api/sync/pull?since={timestamp}` - Pull server changes

## 🔄 How Sync Works

1. **Local Storage**: All tasks stored in local SQLite database
2. **Change Tracking**: Modified tasks marked with `needsSync: true`
3. **Background Sync**: Automatically syncs every 15 minutes
4. **Manual Sync**: Pull-to-refresh or tap sync button
5. **Bidirectional**: Pushes local changes, then pulls server changes

## 🗄️ Database

### Frontend (SQLite)
- Local database: `todoapp.db`
- Migrations: Automatic on app startup
- Location: `MyApp/src/db/migrations.ts`

### Backend (MySQL/SQLite)
- Configurable via `.env` file
- Auto-creates tables on startup (development)
- Use Alembic for production migrations

## 📝 Migrations

### Frontend
Add migrations in `MyApp/src/db/migrations.ts`:
```typescript
2: `ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'medium';`
```

### Backend
Update `backend/models.py` and restart server (development), or use Alembic for production.

See `MyApp/MIGRATION_GUIDE.md` for detailed instructions.

## 🔧 Configuration

### Backend Environment Variables

Create `backend/.env`:
```env
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/todoapp
ENVIRONMENT=development
SERVER_PORT=8000
BASE_URL=http://localhost:8000
FRONTEND_URL=*
DEBUG=true
```

### Frontend API Configuration

Update `MyApp/src/services/syncService.ts`:
```typescript
const API_BASE_URL = 'http://your-backend-url:8000';
```

## 📦 Dependencies

### Frontend
- `react-native`: 0.82.1
- `@op-engineering/op-sqlite`: SQLite database
- `drizzle-orm`: Type-safe ORM
- `nativewind`: Tailwind CSS for React Native
- `react-native-background-fetch`: Background sync

### Backend
- `fastapi`: Web framework
- `sqlalchemy`: ORM
- `pymysql`: MySQL driver
- `pydantic`: Data validation
- `uvicorn`: ASGI server

## 🧪 Testing

### Frontend
```bash
cd MyApp
npm test
```

### Backend
Visit http://localhost:8000/docs for interactive API testing.

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📚 Documentation

- **Frontend Guide**: See `MyApp/README.md`
- **Migration Guide**: See `MyApp/MIGRATION_GUIDE.md`
- **Backend API**: http://localhost:8000/docs (when server is running)

## 🐛 Troubleshooting

### Frontend Issues
- **Database errors**: Clear app data and reinstall
- **Sync not working**: Check API_BASE_URL and backend connection
- **Native modules**: Rebuild app completely after installing native packages

### Backend Issues
- **Database connection**: Verify DATABASE_URL in `.env`
- **CORS errors**: Check CORS settings in `main.py`
- **Port already in use**: Change SERVER_PORT in `.env`

## 🎯 Roadmap

- [ ] User authentication
- [ ] Multiple users support
- [ ] Task categories/tags
- [ ] Task priorities
- [ ] Due dates and reminders
- [ ] Dark mode
- [ ] Push notifications

---

**Built with ❤️ using React Native and FastAPI**

