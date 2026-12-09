import os
import uuid
import json
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer
from groq import Groq
from app.config import settings

_embedder = None
_index = None
_chunks = []
_groq_client = None

SYSTEM_PROMPT = """You are an expert AI assistant for a Customer Retention Platform.
You help business analysts and managers understand customer churn patterns, 
identify at-risk customers, and suggest retention strategies.
Answer concisely, use business language, and cite data when available.
If asked about specific customers or metrics, use the context provided."""

def _get_embedder():
    global _embedder
    if _embedder is None:
        _embedder = SentenceTransformer("all-MiniLM-L6-v2")
    return _embedder

def _get_groq():
    global _groq_client
    if _groq_client is None:
        _groq_client = Groq(api_key=settings.groq_api_key)
    return _groq_client

def build_knowledge_base(customer_summaries: list[str], business_rules: list[str]):
    global _index, _chunks
    embedder = _get_embedder()

    _chunks = customer_summaries + business_rules + _default_knowledge()
    embeddings = embedder.encode(_chunks, convert_to_numpy=True).astype(np.float32)

    dim = embeddings.shape[1]
    _index = faiss.IndexFlatL2(dim)
    _index.add(embeddings)

def _default_knowledge() -> list:
    return [
        "Month-to-month contract customers have 3x higher churn rate than annual contract customers.",
        "Customers with tenure less than 12 months are in the highest churn risk group.",
        "Fiber optic internet service customers churn more due to higher costs and competition.",
        "Monthly charges above $70 significantly increase churn probability.",
        "Offering a 10-20% discount on annual plans reduces churn by up to 35%.",
        "Proactive outreach within 48 hours of detecting high risk reduces churn by 28%.",
        "High-value customers (TotalCharges > $3000) should receive VIP retention treatment.",
        "Customers who contact support more than 3 times in a month are 2x more likely to churn.",
    ]

def _retrieve_context(query: str, top_k: int = 4) -> list[str]:
    if _index is None or not _chunks:
        return _default_knowledge()[:top_k]
    embedder = _get_embedder()
    q_emb = embedder.encode([query], convert_to_numpy=True).astype(np.float32)
    distances, indices = _index.search(q_emb, top_k)
    return [_chunks[i] for i in indices[0] if i < len(_chunks)]

def chat(message: str, session_id: str = None, stats_context: dict = None) -> dict:
    if not session_id:
        session_id = str(uuid.uuid4())

    retrieved = _retrieve_context(message)
    context_block = "\n".join(f"- {c}" for c in retrieved)

    stats_block = ""
    if stats_context:
        stats_block = f"""
Current Platform Statistics:
- Total Customers: {stats_context.get('totalCustomers', 'N/A')}
- Active Customers: {stats_context.get('activeCustomers', 'N/A')}
- Churned Customers: {stats_context.get('churnedCustomers', 'N/A')}
- High Risk Customers: {stats_context.get('highRiskCount', 'N/A')}
- Average Churn Probability: {stats_context.get('avgChurnProb', 'N/A')}%
- Monthly Churn Rate: {stats_context.get('monthlyChurnRate', 'N/A')}%
"""

    user_prompt = f"""Knowledge Base Context:
{context_block}
{stats_block}
User Question: {message}"""

    groq = _get_groq()
    response = groq.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt}
        ],
        temperature=0.4,
        max_tokens=512
    )

    reply = response.choices[0].message.content
    return {
        "reply": reply,
        "sessionId": session_id,
        "sources": retrieved[:2]
    }
