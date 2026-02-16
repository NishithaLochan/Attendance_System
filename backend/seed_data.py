"""
Seed initial data - create default HR user
"""

from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
from models import User
from auth import get_password_hash

def init_db():
    """Create all tables"""
    Base.metadata.create_all(bind=engine)
    print("✓ Database tables created")

def seed_hr_user():
    """Create initial HR user if not exists"""
    db = SessionLocal()
    try:
        # Check if HR user already exists
        existing_hr = db.query(User).filter(User.email == "admin@twiteai.com").first()
        
        if existing_hr:
            print("✓ HR user already exists")
            return
        
        # Create HR user
        hr_user = User(
            name="Admin",
            email="admin@twiteai.com",
            password_hash=get_password_hash("admin"),
            role="hr",
            face_encoding=None  # Will be set when HR registers their face
        )
        
        db.add(hr_user)
        db.commit()
        print("✓ Initial HR user created (email: admin@twiteai.com, password: admin)")
        
    except Exception as e:
        print(f"✗ Error seeding HR user: {str(e)}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing database...")
    init_db()
    seed_hr_user()
    print("Database initialization complete!")
