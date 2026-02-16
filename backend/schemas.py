from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# Authentication Schemas
class LoginRequest(BaseModel):
    employee_id: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    employee_id: str
    name: str
    email: str
    role: str

class RegisterRequest(BaseModel):
    employee_id: str
    name: str
    email: EmailStr
    password: str
    role: str
    face_image: str  # Base64 encoded image

class RegisterResponse(BaseModel):
    id: int
    employee_id: str
    name: str
    email: str
    role: str
    message: str

# Attendance Schemas
class AttendanceMarkRequest(BaseModel):
    image: str  # Base64 encoded image
    latitude: float
    longitude: float

class AttendanceMarkResponse(BaseModel):
    success: bool
    message: str
    attendance_id: Optional[int] = None
    timestamp: Optional[datetime] = None
    status: Optional[str] = None

class AttendanceLogResponse(BaseModel):
    id: int
    user_id: int
    user_name: str
    timestamp: datetime
    status: str
    image_path: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    
    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime
    
    class Config:
        from_attributes = True
