import json
import os
import redis
import os
from prometheus_fastapi_instrumentator import Instrumentator
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.database import Base, engine, get_db
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskResponse
from app.core.kafka_producer import send_task_event

# Automatically create the 'tasks' table in PostgreSQL
Base.metadata.create_all(bind=engine)

app = FastAPI(title="DevTrack API")

Instrumentator().instrument(app).expose(app)

# Allow React frontend to talk to FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect to Redis cache
redis_client = redis.Redis(host=os.getenv("REDIS_HOST", "localhost"), port=6379, db=0, decode_responses=True)

@app.get("/")
def health_check():
    return {"status": "DevTrack Backend is running!"}

@app.get("/tasks", response_model=list[TaskResponse])
def get_tasks(db: Session = Depends(get_db)):
    # 1. Check Redis cache first
    cached = redis_client.get("all_tasks")
    if cached:
        return json.loads(cached)

    # 2. If not cached, fetch from PostgreSQL and save to Redis for 60s
    tasks = db.query(Task).all()
    tasks_data = [
        {"id": t.id, "title": t.title, "description": t.description, "status": t.status}
        for t in tasks
    ]
    redis_client.setex("all_tasks", 60, json.dumps(tasks_data))
    return tasks_data

@app.post("/tasks", response_model=TaskResponse)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    db_task = Task(**task.model_dump())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)

    # Clear Redis cache so next GET sees the new task
    redis_client.delete("all_tasks")

    # Publish event to Kafka
    send_task_event("task.created", {"id": db_task.id, "title": db_task.title, "status": db_task.status})
    return db_task

@app.patch("/tasks/{task_id}", response_model=TaskResponse)
def update_task_status(task_id: int, status: str, db: Session = Depends(get_db)):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    db_task.status = status
    db.commit()
    db.refresh(db_task)

    redis_client.delete("all_tasks")
    send_task_event("task.updated", {"id": db_task.id, "status": db_task.status})
    return db_task