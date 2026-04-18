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
    print(f"[FaceService] /register-face called with student_id='{body.student_id}', image_length={len(body.image) if body.image else 0}")
    result = register_face(body.student_id, body.image)
    print(f"[FaceService] /register-face result: success={result.get('success')}, message={result.get('message')}")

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
    print(f"[FaceService] /verify-face called with student_id='{body.student_id}'")
    result = verify_face(body.student_id, body.image)
    print(f"[FaceService] /verify-face result: match={result.get('match')}, confidence={result.get('confidence')}, message={result.get('message')}")

    return result
