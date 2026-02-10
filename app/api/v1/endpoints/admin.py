from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.api.v1.endpoints.chat import get_current_user
from app.schemas.user import TokenData, User as UserSchema, UserCreate
from app.db.session import get_db
from app.models.user import User, QueryLog
from app.core.security import get_password_hash

router = APIRouter()

@router.get("/stats")
async def get_stats(
    db: Session = Depends(get_db),
    current_user: TokenData = Depends(get_current_user)
):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # User distribution by role
    role_dist = db.query(User.role, func.count(User.id)).group_by(User.role).all()
    role_data = [{"role": r[0], "count": r[1]} for r in role_dist]

    # Query counts by role
    query_dist = db.query(QueryLog.role_at_runtime, func.count(QueryLog.id)).group_by(QueryLog.role_at_runtime).all()
    query_data = [{"role": q[0], "count": q[1]} for q in query_dist]

    return {
        "user_distribution": role_data,
        "query_analytics": query_data,
        "total_users": db.query(User).count(),
        "total_queries": db.query(QueryLog).count()
    }

@router.get("/users", response_model=List[UserSchema])
async def list_users(
    db: Session = Depends(get_db),
    current_user: TokenData = Depends(get_current_user)
):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return db.query(User).all()

@router.post("/users", response_model=UserSchema)
async def create_user(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    current_user: TokenData = Depends(get_current_user)
):
    if current_user.role != "Admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    existing = db.query(User).filter(User.username == user_in.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")
    
    db_user = User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
