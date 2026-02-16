# Twite AI Technologies - Attendance Management System

A professional full-stack face recognition attendance system with anti-spoofing and geofencing capabilities.

## 🚀 Features

- **Face Recognition**: Powered by FaceNet (InceptionResnetV1) for accurate face matching
- **Anti-Spoofing**: MiniFASNet model prevents photo/video spoofing attempts
- **Geofencing**: 0.5 km radius validation ensures attendance is marked from office location
- **Role-Based Access**: Separate dashboards for HR and Employees
- **Real-Time Webcam**: Live video feed with location tracking
- **Modern UI**: Professional interface built with React 19 and Tailwind CSS

## 🛠️ Technology Stack

### Backend
- **FastAPI**: High-performance Python web framework
- **SQLAlchemy**: ORM for SQLite database
- **JWT**: Secure authentication
- **BCrypt**: Password hashing
- **PyTorch**: Deep learning framework
- **FaceNet-PyTorch**: Face recognition
- **MiniFASNet**: Liveness detection

### Frontend
- **React 19**: Modern UI library
- **Vite**: Fast build tool
- **Tailwind CSS**: Utility-first CSS framework
- **React Router v6**: Client-side routing
- **Axios**: HTTP client
- **Lucide React**: Icon library

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- Webcam
- Windows OS (for batch file)

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

Simply double-click `start_app.bat` and the script will:
1. Create a virtual environment (if needed)
2. Install all dependencies
3. Initialize the database
4. Start both backend and frontend servers
5. Open your browser automatically

### Option 2: Manual Setup

#### Backend Setup

```bash
# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Initialize database
python seed_data.py

# Start backend server
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup

```bash
# Install dependencies
cd frontend
npm install

# Start development server
npm run dev
```

## 🔑 Default Credentials

**HR Account:**
- Email: `admin@twiteai.com`
- Password: `admin`

> ⚠️ **Important**: Change the default password after first login in production!

## 📍 Configuration

Edit `backend/.env` to configure:

```env
# Database
DATABASE_URL=sqlite:///./attendance.db

# JWT Settings
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Geofencing (Update with your office coordinates)
OFFICE_LAT=28.6139
OFFICE_LON=77.2090
GEOFENCE_RADIUS_KM=0.5
```

## 📱 Usage

### For HR:

1. **Register Employees**
   - Navigate to "Register Employee" tab
   - Fill in employee details
   - Capture face photo using webcam
   - Submit to register

2. **View Attendance History**
   - See all employees' attendance records
   - View selfies and location data
   - Check geofence status

3. **Mark Own Attendance**
   - Use the "Mark My Attendance" tab
   - Follow the same process as employees

### For Employees:

1. **Mark Attendance**
   - Click "Start Camera"
   - Allow camera and location permissions
   - Position face in frame
   - Click "Mark Attendance"
   - System validates liveness, recognizes face, and checks geofence

2. **View History**
   - Check personal attendance records
   - View timestamps and location data

## 🔒 Security Features

- **Liveness Detection**: Prevents photo/video spoofing
- **Face Recognition**: Ensures correct person is marking attendance
- **Geofencing**: Validates physical presence at office
- **Duplicate Prevention**: One attendance per day per user
- **JWT Authentication**: Secure API access
- **BCrypt Hashing**: Secure password storage
- **Role-Based Access**: HR and Employee permissions

## 📊 API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/register` - Register employee (HR only)

### Attendance
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/logs` - Get attendance history

### Health
- `GET /` - API info
- `GET /health` - Health check

## 🗂️ Project Structure

```
New attendance/
├── backend/
│   ├── main.py                 # FastAPI app
│   ├── database.py             # Database config
│   ├── models.py               # SQLAlchemy models
│   ├── schemas.py              # Pydantic schemas
│   ├── auth.py                 # Authentication
│   ├── routes/                 # API routes
│   ├── services/               # Business logic
│   │   ├── anti_spoof.py       # Liveness detection
│   │   ├── face_recognition.py # Face matching
│   │   ├── geofencing.py       # Location validation
│   │   └── attendance_service.py
│   ├── utils/                  # Utilities
│   ├── src/                    # MiniFASNet source
│   ├── resources/              # Model weights
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/              # Dashboard pages
│   │   ├── components/         # Reusable components
│   │   ├── contexts/           # React contexts
│   │   ├── services/           # API service
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
└── start_app.bat               # Startup script
```

## 🐛 Troubleshooting

### Backend Issues

**Database errors:**
```bash
cd backend
python seed_data.py
```

**Port already in use:**
- Change port in `backend/main.py` and `frontend/vite.config.js`

### Frontend Issues

**Dependencies not installing:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Webcam not working:**
- Check browser permissions
- Use HTTPS in production
- Ensure camera is not used by another app

### Geofencing Issues

- Update `OFFICE_LAT` and `OFFICE_LON` in `backend/.env`
- Ensure location permissions are granted
- Check if within 0.5 km radius

## 📝 Notes

- **First Run**: May take longer due to dependency installation
- **Model Files**: Anti-spoofing models are in `backend/resources/`
- **Images**: Attendance selfies saved in `backend/attendance_images/`
- **Database**: SQLite file at `backend/attendance.db`

## 🔄 Development

### Backend Development
```bash
cd backend
python -m uvicorn main:app --reload
```

### Frontend Development
```bash
cd frontend
npm run dev
```

## 📄 License

This project is proprietary software of Twite AI Technologies.

## 👥 Support

For issues or questions, contact your system administrator.

---

**Twite AI Technologies** - Powered by Advanced AI
