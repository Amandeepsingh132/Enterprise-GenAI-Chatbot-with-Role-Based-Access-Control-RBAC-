from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from app.core.config import settings
from app.schemas.user import TokenData
from app.db.session import get_db
from app.models.user import QueryLog
from app.services.rag_service import rag_service
from pydantic import BaseModel

router = APIRouter()

reusable_oauth2 = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login"
)

async def get_current_user(token: str = Depends(reusable_oauth2)) -> TokenData:
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        username: str = payload.get("sub")
        role: str = payload.get("role")
        if username is None:
            raise HTTPException(status_code=403, detail="Could not validate credentials")
        token_data = TokenData(username=username, role=role)
    except JWTError:
        raise HTTPException(status_code=403, detail="Could not validate credentials")
    return token_data

class QueryRequest(BaseModel):
    query: str

class QueryResponse(BaseModel):
    answer: str
    sources: List[str]

@router.post("/query", response_model=QueryResponse)
async def chat_query(
    request: QueryRequest,
    current_user: TokenData = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # RBAC logic: Filter collections based on role
    allowed_collections = []
    role = current_user.role
    
    if role == "Engineer":
        allowed_collections = ["tech_docs", "apis"]
    elif role == "Support":
        allowed_collections = ["faqs", "troubleshooting"]
    elif role == "Ops":
        allowed_collections = ["runbooks", "infra"]
    elif role == "Security":
        allowed_collections = ["policies", "audits"]
    elif role == "Admin":
        allowed_collections = ["tech_docs", "apis", "faqs", "troubleshooting", "runbooks", "infra", "policies", "audits"]
    
    if not allowed_collections:
        return {"answer": "You do not have access to any data collections.", "sources": []}

    # Log the query
    new_log = QueryLog(
        query_text=request.query,
        role_at_runtime=role
    )
    db.add(new_log)
    db.commit()

    # Execute RAG query
    answer, sources = rag_service.query(request.query, allowed_collections)
    
    return {
        "answer": answer,
        "sources": [str(s) for s in sources]
    }
