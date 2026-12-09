from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import prediction, upload, chatbot, dynamic_training
from app.routers.mock_backend import router as mock_backend_router
from app.services.rag_service import build_knowledge_base

app = FastAPI(
    title="AI Customer Retention - ML Service",
    description="ML microservice for churn prediction, SHAP explanations, and RAG chatbot",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(prediction.router)
app.include_router(upload.router)
app.include_router(chatbot.router)
app.include_router(dynamic_training.router)
app.include_router(mock_backend_router)

@app.on_event("startup")
async def startup():
    build_knowledge_base([], [])

@app.get("/health")
def health():
    return {"status": "healthy", "service": "ml-service"}
