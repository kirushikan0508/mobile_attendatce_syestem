# QA Testing Checklist (Backend)

The backend micro-service employs automated tests natively via `Jest` and `Supertest`. 

## 1. Unit Testing Strategy
Models and native validation constraints are assessed through direct integration-style routing tests. External API logic is strictly mocked mathematically removing cross-network dependency limits during CI/CD.

### Modules Tested
- **Auth Module**: Validating payload constraints, hashing verification, and role-based explicit output JWT boundaries.
- **QR Module**: Validates exact token injection into the dynamic `QRSession` structures ensuring expiration limits halt requests instantly.
- **Attendance Module**: Evaluates parallel verification engines `[QR + Face + Location]` and database concurrency deduplication blocks natively.

## 2. Integration Scenarios
- **End-to-End Registration Flow**: Validates that creating a `Student` correctly seeds the database while subsequently allowing valid payload authentication via `/login/student`.
- **Lecture Initiation Flow**: Verifies `Lecturer` authentication binds securely to a generated `QRSession` which binds reliably to a specific `course_id`.

## 3. Explicit Edge Cases Monitored

### Systemic Failures Checked:
- [x] **Missing Fields Payload**: Confirm the API strictly blocks initial HTTP queries lacking explicit `course_id`, `qr_token`, `face_image`. Return `HTTP 400`.
- [x] **Expired QR Scans**: Scan payloads older than dynamic `< 15` constraints successfully halt execution natively reporting structural timeouts.
- [x] **Redundant Check-Ins**: Mongoose indexes confirm simultaneous duplicate attempts to register the exact `(session_id, student_id)` pair fail efficiently.

### Biometric Verification Mocks (Mocked Axios)
- [x] **Wrong Face Detected**: Emulate `http://localhost:8000/verify-face` returning `{ match: false }`. API automatically reports `Face identification failed` dynamically extracting exact confidence thresholds.
- [x] **Service Timeout**: Asserts the platform survives external micro-service teardowns outputting generic server safety alerts without crashing natively.

### GPS Geography Constraints (Mocked Haversine)
- [x] **Outside Radius Range**: Explicit checking that `haversine == 150m` directly halts progression where boundary is fixed mathematically at `100m`.
