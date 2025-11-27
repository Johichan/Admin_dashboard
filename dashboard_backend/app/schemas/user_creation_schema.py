from pydantic import BaseModel


class CreateUserRequest(BaseModel):
    username: str
    email: str
    temporary_password: str
    role: str = "user"  # Allowed values: "user", "admin", "superadmin" 
    status: str = "active"