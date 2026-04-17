"""
API routes for face recognition.

POST /register-face  → encode & store face encoding
POST /verify-face    → compare live face against stored encoding
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.face_recognition_service import register_face, verify_face

router = APIRouter()


# ── Request Schemas ──────────────────────────────────────

class RegisterFaceRequest(BaseModel):
    student_id: str = Field(..., description="Unique student identifier")
    image: str = Field(..., description="Base64-encoded face image (JPEG/PNG)")


class VerifyFaceRequest(BaseModel):
    student_id: str = Field(..., description="Unique student identifier")
    image: str = Field(..., description="Base64-encoded live face image")


# ── POST /register-face ─────────────────────────────────

@router.post("/register-face")
def register_face_endpoint(body: RegisterFaceRequest):
    """
    Accept a student_id and base64 image, encode the face
    using face_recognition library, and store the 128-d
    encoding in MongoDB.

    Returns:
        success (bool), message (str), face_id (str)
    """
    result = register_face(body.student_id, body.image)

    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["message"])

    return result


# ── POST /verify-face ────────────────────────────────────

@router.post("/verify-face")
def verify_face_endpoint(body: VerifyFaceRequest):
    """
    Accept a student_id and base64 live image, compare the
    live face against the stored encoding for that student.

    Returns:
        match (bool), confidence (float), message (str)
    """
    result = verify_face(body.student_id, body.image)

    return result
