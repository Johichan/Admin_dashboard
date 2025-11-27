from pydantic import BaseModel

# --- Pydantic Schemas ---
class LoginRequest(BaseModel):
    email: str
    password: str