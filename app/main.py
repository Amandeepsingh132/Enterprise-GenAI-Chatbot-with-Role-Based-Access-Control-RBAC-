from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.api import api_router
from app.db.session import engine, Base, SessionLocal
from app.models.user import User
from app.core.security import get_password_hash

# Create tables
Base.metadata.create_all(bind=engine)

# Seed initial users if empty
db = SessionLocal()
if db.query(User).count() == 0:
    users = [
        ("engineer_user", "Engineer"),
        ("support_user", "Support"),
        ("ops_user", "Ops"),
        ("security_user", "Security"),
        ("admin_user", "Admin")
    ]
    for username, role in users:
        db.add(User(
            username=username,
            hashed_password=get_password_hash("password123"),
            role=role
        ))
    db.commit()
db.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {"message": "Welcome to the RAG RBAC Chatbot API"}
