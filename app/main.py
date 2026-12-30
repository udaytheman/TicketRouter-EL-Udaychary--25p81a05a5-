from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.database import get_conn, init_db
from app.predictor import TicketPredictor

predictor = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global predictor
    init_db()
    predictor = TicketPredictor("models")
    yield

app = FastAPI(title="TicketRouter API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TicketIn(BaseModel):
    subject: str
    body: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/tickets")
def create_ticket(ticket: TicketIn):
    queue, conf = predictor.predict(f"{ticket.subject} {ticket.body}")
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO tickets (subject, body, predicted_queue, confidence) VALUES (?, ?, ?, ?)",
            (ticket.subject, ticket.body, queue, conf),
        )
        tid = cur.lastrowid
    return {
        "id": tid,
        "subject": ticket.subject,
        "body": ticket.body,
        "predicted_queue": queue,
        "confidence": conf,
    }

@app.get("/api/tickets")
def list_tickets():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM tickets ORDER BY id DESC").fetchall()
    return [dict(r) for r in rows]

@app.get("/")
def root():
    return {"message": "TicketRouter API is running", "docs": "/docs", "health": "/health"}
