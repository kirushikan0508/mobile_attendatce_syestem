"""
Core face recognition logic.

Uses:
  - cv2 (OpenCV dnn) -> detect faces (YuNet) & encode faces (SFace)
  - numpy            -> array operations
"""

import base64
import uuid
import os
import cv2
import numpy as np

from config import face_data_collection

MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
DETECTOR_PATH = os.path.join(MODELS_DIR, 'face_detection_yunet_2023mar.onnx')
RECOGNIZER_PATH = os.path.join(MODELS_DIR, 'face_recognition_sface_2021dec.onnx')

# We load the models dynamically when processing an image to ensure size matching.
# OpenCV FaceDetectorYN needs the input size to match the image exactly (or resize it).

# ──────────────────────────────────────────────────────────
#  Helper: decode base64 image → numpy array (BGR)
# ──────────────────────────────────────────────────────────
def decode_base64_image(b64_string: str) -> np.ndarray:
    """
    Decode a base64-encoded image string into an OpenCV-compatible
    numpy array (BGR colour space).
    """
    if "," in b64_string:
        b64_string = b64_string.split(",", 1)[1]

    img_bytes = base64.b64decode(b64_string)
    np_arr = np.frombuffer(img_bytes, dtype=np.uint8)
    img_bgr = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if img_bgr is None:
        raise ValueError("Could not decode image from base64 string")

    return img_bgr

def get_face_encoding(image: np.ndarray):
    height, width, _ = image.shape
    try:
        detector = cv2.FaceDetectorYN.create(
            model=DETECTOR_PATH,
            config="",
            input_size=(width, height),
            score_threshold=0.8,
            nms_threshold=0.3,
            top_k=5000
        )
    except Exception as e:
        raise RuntimeError(f"Could not load face detector. Model might be missing: {str(e)}")

    faces = detector.detect(image)
    if faces[1] is None or len(faces[1]) == 0:
        return []
    
    if len(faces[1]) > 1:
        return faces[1] # Found multiple
    
    try:
        recognizer = cv2.FaceRecognizerSF.create(
            model=RECOGNIZER_PATH,
            config=""
        )
    except Exception as e:
        raise RuntimeError(f"Could not load face recognizer. Model might be missing: {str(e)}")

    # We only take the first detected face
    face = faces[1][0]
    
    # Align and extract features
    face_align = recognizer.alignCrop(image, face)
    face_feature = recognizer.feature(face_align)
    return face_feature[0].tolist()

# ──────────────────────────────────────────────────────────
#  1. Register Face
# ──────────────────────────────────────────────────────────
def register_face(student_id: str, b64_image: str) -> dict:
    try:
        image = decode_base64_image(b64_image)
    except ValueError as e:
        return {"success": False, "message": str(e)}

    try:
        face_encoding_or_list = get_face_encoding(image)
    except RuntimeError as e:
        return {"success": False, "message": str(e)}

    if len(face_encoding_or_list) == 0:
        return {
            "success": False,
            "message": "No face detected in the image. Please provide a clear photo.",
        }

    # If it's returning a 2D array representing multiple faces
    if len(face_encoding_or_list) > 1 and isinstance(face_encoding_or_list[0], np.ndarray):
        return {
            "success": False,
            "message": f"Multiple faces detected ({len(face_encoding_or_list)}). Please provide an image with only one face.",
        }

    face_encoding = face_encoding_or_list
    face_id = f"FACE-{uuid.uuid4().hex[:8].upper()}"

    existing = face_data_collection.find_one({"student_id": student_id})

    if existing:
        face_data_collection.update_one(
            {"student_id": student_id},
            {"$set": {"face_encoding": face_encoding}},
        )
        return {
            "success": True,
            "message": "Face encoding updated successfully",
            "face_id": existing["face_id"],
        }
    else:
        face_data_collection.insert_one({
            "face_id": face_id,
            "student_id": student_id,
            "face_encoding": face_encoding,
        })
        return {
            "success": True,
            "message": "Face registered successfully",
            "face_id": face_id,
        }

# ──────────────────────────────────────────────────────────
#  2. Verify Face
# ──────────────────────────────────────────────────────────
def verify_face(student_id: str, b64_image: str) -> dict:
    record = face_data_collection.find_one({"student_id": student_id})

    if not record or "face_encoding" not in record:
        return {
            "match": False,
            "confidence": 0.0,
            "message": "No registered face found for this student. Please register first.",
        }

    stored_encoding = np.array(record["face_encoding"], dtype=np.float32)
    # the feature requires shape 1, 128
    stored_encoding = np.expand_dims(stored_encoding, axis=0)

    try:
        live_image = decode_base64_image(b64_image)
    except ValueError as e:
        return {"match": False, "confidence": 0.0, "message": str(e)}

    try:
        live_encoding_or_list = get_face_encoding(live_image)
    except RuntimeError as e:
        return {"match": False, "confidence": 0.0, "message": str(e)}

    if len(live_encoding_or_list) == 0:
        return {
            "match": False,
            "confidence": 0.0,
            "message": "No face detected in the live image. Ensure proper lighting and face visibility.",
        }
    
    if len(live_encoding_or_list) > 1 and isinstance(live_encoding_or_list[0], np.ndarray):
         # Multiple faces logic - just pick the first one for verification or fail
         # usually verification fails if multiple are found, to be secure
         pass

    live_encoding = np.array(live_encoding_or_list, dtype=np.float32)
    live_encoding = np.expand_dims(live_encoding, axis=0)

    try:
        recognizer = cv2.FaceRecognizerSF.create(
            model=RECOGNIZER_PATH,
            config=""
        )
    except Exception as e:
        return {"match": False, "confidence": 0.0, "message": f"Recognizer error: {e}"}

    # Cosine distance
    score = recognizer.match(stored_encoding, live_encoding, cv2.FaceRecognizerSF_FR_COSINE)
    
    # Threshold for CV2 SFace is generally around 0.363 for Cosine
    MATCH_THRESHOLD = 0.363
    is_match = bool(score >= MATCH_THRESHOLD)
    
    confidence = float(score) if score > 0 else 0.0

    return {
        "match": is_match,
        "confidence": round(confidence, 4),
        "distance": round(confidence, 4),
        "threshold": MATCH_THRESHOLD,
        "message": "Face matched successfully" if is_match else "Face does not match the registered face",
    }
