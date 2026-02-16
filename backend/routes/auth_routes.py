"""
Authentication routes - login and registration
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import User
from schemas import LoginRequest, LoginResponse, RegisterRequest, RegisterResponse
from auth import verify_password, get_password_hash, create_access_token, get_current_user
from services.face_recognition import face_recognition_service
from utils.image_utils import base64_to_image

router = APIRouter(prefix="/api", tags=["authentication"])

@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Authenticate user and return JWT token.
    """
    # Find user by employee ID
    user = db.query(User).filter(User.employee_id == request.employee_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Employee ID or password"
        )
    
    # Verify password
    if not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Employee ID or password"
        )
    
    # Create access token
    access_token = create_access_token(data={"sub": user.id})
    
    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        user_id=user.id,
        employee_id=user.employee_id,
        name=user.name,
        email=user.email,
        role=user.role
    )

@router.post("/register", response_model=RegisterResponse)
async def register(
    request: RegisterRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Register a new employee (HR only).
    Requires JWT authentication and HR role.
    """
    print(f"DEBUG: Registration attempt by {current_user.email}")
    # Check if current user is HR
    if current_user.role != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR can register new employees"
        )
    
    # Check if Employee ID already exists
    existing_id = db.query(User).filter(User.employee_id == request.employee_id).first()
    if existing_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Employee ID already registered"
        )
    
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == request.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Validate role
    if request.role not in ["hr", "employee"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role must be 'hr' or 'employee'"
        )
    
    # Process face image
    try:
        image = base64_to_image(request.face_image)
        face_encoding = face_recognition_service.generate_face_encoding(image)
        
        if face_encoding is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No face detected in the image. Please provide a clear face photo."
            )
        
        # Convert encoding to JSON
        face_encoding_json = face_recognition_service.encoding_to_json(face_encoding)
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid image: {str(e)}"
        )
    
    # Create new user
    hashed_password = get_password_hash(request.password)
    
    new_user = User(
        employee_id=request.employee_id,
        name=request.name,
        email=request.email,
        password_hash=hashed_password,
        role=request.role,
        face_encoding=face_encoding_json
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return RegisterResponse(
        id=new_user.id,
        employee_id=new_user.employee_id,
        name=new_user.name,
        email=new_user.email,
        role=new_user.role,
        message="Employee registered successfully"
    )
