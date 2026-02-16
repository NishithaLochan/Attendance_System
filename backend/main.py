"""
FastAPI Main Application
Twite AI Technologies - Attendance System
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

# Load environment variables at the very beginning
load_dotenv()

from database import engine, Base
from routes import auth_routes, attendance_routes
from seed_data import init_db, seed_hr_user

# Create attendance images directory
ATTENDANCE_IMAGES_DIR = os.path.join(os.path.dirname(__file__), "attendance_images")
os.makedirs(ATTENDANCE_IMAGES_DIR, exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    # Startup
    print("🚀 Starting Twite AI Technologies Attendance System...")
    init_db()
    seed_hr_user()
    print("✓ Backend ready!")
    yield
    # Shutdown
    print("👋 Shutting down...")

app = FastAPI(
    title="Twite AI Technologies Attendance API",
    description="Face recognition attendance system with anti-spoofing and geofencing",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite and React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for attendance images
app.mount("/attendance_images", StaticFiles(directory=ATTENDANCE_IMAGES_DIR), name="attendance_images")

# Include routers
app.include_router(auth_routes.router)
app.include_router(attendance_routes.router)

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Twite AI Technologies Attendance API",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
