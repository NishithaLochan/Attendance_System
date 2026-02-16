"""
Attendance service - coordinates the full attendance marking pipeline
"""
from __future__ import annotations

import os
from datetime import datetime, date
from sqlalchemy.orm import Session
from typing import Optional, Tuple

from models import User, Attendance
from services.anti_spoof import anti_spoof_service
from services.face_recognition import face_recognition_service
from services.geofencing import is_within_geofence
from utils.image_utils import save_image
import numpy as np

# Directory for storing attendance images
ATTENDANCE_IMAGES_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "attendance_images")

class AttendanceService:
    def __init__(self):
        """Initialize attendance service"""
        os.makedirs(ATTENDANCE_IMAGES_DIR, exist_ok=True)
    
    def check_duplicate_attendance(self, db: Session, user_id: int) -> bool:
        """
        Check if user has already marked attendance today.
        
        Returns:
            True if attendance already exists for today, False otherwise
        """
        today = date.today()
        existing = db.query(Attendance).filter(
            Attendance.user_id == user_id,
            Attendance.timestamp >= datetime.combine(today, datetime.min.time()),
            Attendance.timestamp < datetime.combine(today, datetime.max.time())
        ).first()
        
        return existing is not None
    
    def mark_attendance(
        self,
        db: Session,
        image: np.ndarray,
        latitude: float,
        longitude: float,
        office_lat: float,
        office_lon: float,
        geofence_radius: float
    ) -> Tuple[bool, str, Optional[dict]]:
        """
        Mark attendance with full validation pipeline.
        
        Pipeline:
        1. Anti-spoofing check
        2. Face recognition
        3. Geofencing validation
        4. Duplicate check
        5. Save to database
        
        Returns:
            tuple: (success, message, attendance_data)
        """
        try:
            # Step 1: Anti-spoofing check
            is_real, confidence, spoof_message = anti_spoof_service.test_liveness(image)
            if not is_real:
                return False, f"Liveness check failed: {spoof_message}", None
            
            # Step 2: Face recognition
            face_encoding = face_recognition_service.generate_face_encoding(image)
            if face_encoding is None:
                return False, "No face detected in the image", None
            
            # Get all users with face encodings
            users = db.query(User).filter(User.face_encoding.isnot(None)).all()
            
            if not users:
                return False, "No registered users found in the system", None
            
            # Prepare user encodings for matching
            user_encodings = []
            for user in users:
                try:
                    encoding = face_recognition_service.json_to_encoding(user.face_encoding)
                    user_encodings.append((user.id, user.name, encoding))
                except:
                    continue
            
            # Find matching user
            match = face_recognition_service.find_matching_user(face_encoding, user_encodings, threshold=0.5)
            
            if match is None:
                return False, "Face not recognized. Please register first.", None
            
            user_id, user_name, similarity = match
            
            print(f"DEBUG GEOFENCE: User is at ({latitude}, {longitude}), Office is at ({office_lat}, {office_lon})")
            # Step 3: Geofencing validation
            is_inside, distance = is_within_geofence(
                latitude, longitude,
                office_lat, office_lon,
                geofence_radius
            )
            
            status = "inside" if is_inside else "outside"
            
            if not is_inside:
                return False, f"You are outside the geofence ({distance:.2f} km from office). Attendance not marked.", None
            
            # Step 4: Duplicate check
            if self.check_duplicate_attendance(db, user_id):
                return False, "Attendance already marked for today", None
            
            # Step 5: Save image
            timestamp = datetime.now()
            filename = f"{user_id}_{timestamp.strftime('%Y%m%d_%H%M%S')}.jpg"
            save_image(image, ATTENDANCE_IMAGES_DIR, filename)
            image_path = f"/attendance_images/{filename}"
            
            # Step 6: Save to database
            attendance = Attendance(
                user_id=user_id,
                timestamp=timestamp,
                status=status,
                image_path=image_path,
                latitude=latitude,
                longitude=longitude
            )
            
            db.add(attendance)
            db.commit()
            db.refresh(attendance)
            
            return True, f"Attendance marked successfully for {user_name}", {
                "attendance_id": attendance.id,
                "user_id": user_id,
                "user_name": user_name,
                "timestamp": timestamp,
                "status": status,
                "similarity": similarity,
                "distance_km": distance
            }
            
        except Exception as e:
            db.rollback()
            return False, f"Error marking attendance: {str(e)}", None

# Global instance
attendance_service = AttendanceService()
