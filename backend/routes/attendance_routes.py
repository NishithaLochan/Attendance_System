"""
Attendance routes - mark attendance and view logs
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import os
from dotenv import load_dotenv

from database import get_db
from models import User, Attendance
from schemas import AttendanceMarkRequest, AttendanceMarkResponse, AttendanceLogResponse
from auth import get_current_user
from services.attendance_service import attendance_service
from utils.image_utils import base64_to_image

load_dotenv()

router = APIRouter(prefix="/api/attendance", tags=["attendance"])

# Get geofencing configuration from environment
OFFICE_LAT = float(os.getenv("OFFICE_LAT", "28.6139"))
OFFICE_LON = float(os.getenv("OFFICE_LON", "77.2090"))
GEOFENCE_RADIUS_KM = float(os.getenv("GEOFENCE_RADIUS_KM", "0.5"))

@router.post("/mark", response_model=AttendanceMarkResponse)
async def mark_attendance(
    request: AttendanceMarkRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Mark attendance for the current user.
    Validates liveness, face recognition, and geofencing.
    """
    try:
        # Convert base64 image to numpy array
        image = base64_to_image(request.image)
        
        # Mark attendance through service
        success, message, data = attendance_service.mark_attendance(
            db=db,
            image=image,
            latitude=request.latitude,
            longitude=request.longitude,
            office_lat=OFFICE_LAT,
            office_lon=OFFICE_LON,
            geofence_radius=GEOFENCE_RADIUS_KM
        )
        
        if not success:
            return AttendanceMarkResponse(
                success=False,
                message=message
            )
        
        return AttendanceMarkResponse(
            success=True,
            message=message,
            attendance_id=data["attendance_id"],
            timestamp=data["timestamp"],
            status=data["status"]
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid image: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error marking attendance: {str(e)}"
        )

@router.get("/logs", response_model=List[AttendanceLogResponse])
async def get_attendance_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 100
):
    """
    Get attendance logs.
    - HR: sees all employees' attendance
    - Employee: sees only their own attendance
    """
    query = db.query(Attendance).join(User)
    
    # Filter based on role
    if current_user.role == "employee":
        query = query.filter(Attendance.user_id == current_user.id)
    
    # Order by most recent first
    attendances = query.order_by(Attendance.timestamp.desc()).limit(limit).all()
    
    # Format response
    result = []
    for attendance in attendances:
        result.append(AttendanceLogResponse(
            id=attendance.id,
            user_id=attendance.user_id,
            user_name=attendance.user.name,
            timestamp=attendance.timestamp,
            status=attendance.status,
            image_path=attendance.image_path,
            latitude=attendance.latitude,
            longitude=attendance.longitude
        ))
    
    return result

@router.delete("/{attendance_id}")
async def delete_attendance(
    attendance_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete an attendance record.
    Allowed for:
    - HR (can delete any record)
    - Employee (can only delete their own record)
    """
    attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    
    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attendance record not found"
        )
    
    # Permission check: HR or the owner
    if current_user.role != "hr" and attendance.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this record"
        )
    
    # Clean up image file if it exists
    if attendance.image_path:
        # Construct absolute path to the image
        # image_path usually starts with /attendance_images/
        relative_path = attendance.image_path.lstrip('/')
        abs_image_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), relative_path)
        
        if os.path.exists(abs_image_path):
            try:
                os.remove(abs_image_path)
            except Exception as e:
                print(f"Warning: Failed to delete image file {abs_image_path}: {e}")
    
    # Delete from database
    db.delete(attendance)
    db.commit()
    
    return {"success": True, "message": "Attendance record deleted successfully"}
