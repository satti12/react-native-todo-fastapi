# Todo App Backend API

FastAPI backend for the Todo App with SQLAlchemy and SQLite.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

3. API will be available at:
- http://localhost:8000
- API docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Tasks
- `GET /api/tasks` - Get all tasks
  - Query parameters: `skip` (default: 0), `limit` (default: 100)
- `GET /api/tasks/{task_id}` - Get a single task
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/{task_id}` - Update a task
- `DELETE /api/tasks/{task_id}` - Delete a task

### Sync
- `POST /api/sync/push` - Push local changes to server
- `GET /api/sync/pull?since={timestamp}` - Pull changes from server

## Quick Test Links

You can test the API endpoints directly in your browser:

- **Get all tasks**: [http://localhost:8000/api/tasks](http://localhost:8000/api/tasks)
- **Get all tasks (with pagination)**: [http://localhost:8000/api/tasks?skip=0&limit=10](http://localhost:8000/api/tasks?skip=0&limit=10)
- **Get a single task** (replace `{task_id}` with actual ID): [http://localhost:8000/api/tasks/{task_id}](http://localhost:8000/api/tasks/{task_id})
- **Sync pull**: [http://localhost:8000/api/sync/pull?since=0](http://localhost:8000/api/sync/pull?since=0)

## Database

The database file `todoapp.db` will be created automatically in the backend directory.

## CORS

Currently configured to allow all origins. In production, update the CORS settings in `main.py` to only allow your React Native app's origin.

