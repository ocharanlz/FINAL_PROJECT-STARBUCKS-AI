from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import httpx
from typing import List

# ----------------------------
# App initialization
# ----------------------------
app = FastAPI(title="Starbucks Chat API")

# Allow all CORS origins (for local development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------
# Data Models
# ----------------------------
class Message(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    model: str
    messages: List[Message]

# ----------------------------
# Stream response from Ollama API
# ----------------------------
async def stream_ollama(data):
    async with httpx.AsyncClient(timeout=None) as client:
        # Stream POST request
        async with client.stream("POST", "http://localhost:11434/api/chat", json=data) as response:
            async for line in response.aiter_lines():
                if line:
                    yield f"data: {line}\n\n"

# ----------------------------
# Root endpoint
# ----------------------------
@app.get("/")
async def root():
    return {"status": "ok", "message": "Starbucks Chat API running"}

# ----------------------------
# List models endpoint
# ----------------------------
@app.get("/api/models")
async def get_models():
    async with httpx.AsyncClient() as client:
        r = await client.get("http://localhost:11434/api/tags")
        return r.json()

# ----------------------------
# Chat endpoint
# ----------------------------
@app.post("/api/chat")
async def chat(req: ChatRequest):
    print(f"[CHAT] Model: {req.model}, Messages: {len(req.messages)}")
    data = {
        "model": req.model,
        "messages": [{"role": m.role, "content": m.content} for m in req.messages],
        "stream": True
    }
    return StreamingResponse(stream_ollama(data), media_type="text/event-stream")
