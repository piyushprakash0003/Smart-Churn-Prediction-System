from fastapi import APIRouter, HTTPException
from typing import Optional
from pydantic import BaseModel
from app.models.schemas import ChatResponse
from app.services.rag_service import chat, build_knowledge_base

router = APIRouter(prefix="/chat", tags=["Chatbot"])

class ChatRequest(BaseModel):
    message: str
    sessionId: Optional[str] = None
    stats: Optional[dict] = None

@router.post("/", response_model=ChatResponse)
def chatbot(request: ChatRequest):
    try:
        result = chat(request.message, request.sessionId, request.stats)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/rebuild-index")
def rebuild_index(customer_summaries: list = [], business_rules: list = []):
    build_knowledge_base(customer_summaries, business_rules)
    return {"status": "Knowledge base rebuilt successfully"}
