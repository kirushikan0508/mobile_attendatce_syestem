"""
Face Recognition Micro-service — FastAPI Entry Point

Endpoints:
  POST /register-face  → encode & store face
  POST /verify-face    → compare live face against stored encoding
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.face_routes import router as face_router

app = FastAPI(
    title="Face Recognition Service",
    description="Face encoding & verification using face_recognition + OpenCV",
    version="1.0.0",
)

# ── CORS ─────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ───────────────────────────────────────────────
app.include_router(face_router)


# ── Health Check ─────────────────────────────────────────
@app.get("/health")
def health_check():
    return {"status": "ok", "service": "face-recognition"}


# ── Debug: List all registered faces ─────────────────────
@app.get("/debug/faces")
def debug_faces():
    """List all student_ids that have registered face encodings."""
    from config import face_data_collection
    faces = list(face_data_collection.find({}, {"_id": 0, "student_id": 1, "face_id": 1}))
    return {"count": len(faces), "faces": faces}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
