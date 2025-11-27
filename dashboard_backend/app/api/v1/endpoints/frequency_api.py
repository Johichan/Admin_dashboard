# /app/api/v1/endpoints/frequency_api.py
# Complete frequency audio API with role-based access control and MP3 upload functionality

from fastapi import Depends, Query, APIRouter, HTTPException, Header, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from models.frequency_model import FrequencyCategory, FrequencySubcategory
from sqlalchemy import text 
from datetime import timedelta, date, datetime
from core.database import get_db
from typing import Optional
import logging
import boto3
from botocore.exceptions import ClientError
import os
import uuid
import mimetypes
from pathlib import Path
from utils.auth_utils import get_current_user_and_role, require_admin_role

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Routing
frequency_router = APIRouter()

# ✅ Hetzner Object Storage Configuration
HETZNER_ENDPOINT = os.getenv("HETZNER_ENDPOINT", "https://hel1.your-objectstorage.com/")
HETZNER_ACCESS_KEY = os.getenv("HETZNER_ACCESS_KEY", "0VC7HN4Z6BK9IAC9X5PS")
HETZNER_SECRET_KEY = os.getenv("HETZNER_SECRET_KEY", "rzjh9EDtkoZXZOQgnbrodRNG0wUCeDdkk7mUUiS7")
HETZNER_BUCKET_NAME = os.getenv("HETZNER_BUCKET_NAME", "admindashboard")
UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "/tmp/uploads")

# Allowed audio MIME types
ALLOWED_AUDIO_TYPES = [
    'audio/mp3',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/aac',
    'audio/flac',
    'audio/m4a',
    'audio/webm',
    'audio/x-mpeg-3',  # Alternative MP3 MIME type
    'audio/mpeg3'      # Another MP3 variant
]

# Create upload folder if it doesn't exist
Path(UPLOAD_FOLDER).mkdir(parents=True, exist_ok=True)

# ✅ Initialize S3 client for Hetzner
def get_s3_client():
    return boto3.client(
        's3',
        endpoint_url=HETZNER_ENDPOINT,
        aws_access_key_id=HETZNER_ACCESS_KEY,
        aws_secret_access_key=HETZNER_SECRET_KEY,
    )

# ✅ Audio validation function
def validate_audio_file(file: UploadFile):
    """
    Validates audio file type.
    Returns tuple (is_valid, error_message).
    """
    if not file:
        return True, ""
    
    # Check file type
    content_type = file.content_type
    if not content_type:
        # Try to guess from filename
        content_type, _ = mimetypes.guess_type(file.filename)
    
    if not content_type or not content_type.startswith('audio/'):
        return False, f"Invalid file type. Only audio files are allowed. Got: {content_type}"
    
    if content_type not in ALLOWED_AUDIO_TYPES:
        return False, f"Unsupported audio format. Allowed formats: MP3, WAV, OGG, AAC, FLAC. Got: {content_type}"
    
    return True, ""

# ✅ Audio upload utility function for synchronous uploads
async def upload_audio_to_hetzner(file: UploadFile) -> str:
    """
    Upload audio file to Hetzner Object Storage and return the URL.
    SYNCHRONOUS - waits for upload to complete.
    Used in UPDATE endpoint where user expects to wait.
    """
    temp_file_path = None
    try:
        temp_file_path = f"{UPLOAD_FOLDER}/{uuid.uuid4()}-{file.filename}"
        
        with open(temp_file_path, "wb") as buffer:
            chunk_size = 1024 * 1024  # 1MB chunks
            while True:
                chunk = await file.read(chunk_size)
                if not chunk:
                    break
                buffer.write(chunk)
        
        await file.seek(0)
        
        file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'mp3'
        unique_filename = f"frequency-audio/{uuid.uuid4()}.{file_extension}"
        
        s3_client = get_s3_client()
        content_type = file.content_type or 'audio/mpeg'
        
        with open(temp_file_path, "rb") as file_obj:
            s3_client.upload_fileobj(
                file_obj,
                HETZNER_BUCKET_NAME,
                unique_filename,
                ExtraArgs={"ContentType": content_type}
            )
        
        audio_url = f"{HETZNER_ENDPOINT.rstrip('/')}/{HETZNER_BUCKET_NAME}/{unique_filename}"
        logger.info(f"✅ Audio uploaded successfully: {audio_url}")
        return audio_url
        
    except ClientError as e:
        logger.error(f"❌ Error uploading to Hetzner: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload audio to storage")
    except Exception as e:
        logger.error(f"❌ Unexpected error during upload: {e}")
        raise HTTPException(status_code=500, detail=f"Unexpected error during audio upload: {str(e)}")
    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)

# ✅ Background task for audio upload
def upload_audio_background(temp_file_path: str, filename: str, content_type: str, subcategory_id: int):
    """
    Background task to upload audio and update the database entry.
    ASYNCHRONOUS - doesn't block the API response.
    Used in CREATE endpoint for instant UI feedback.
    """
    db = next(get_db())
    
    try:
        logger.info(f"📤 Starting background audio upload for frequency {subcategory_id}")
        
        if not os.path.exists(temp_file_path):
            logger.error(f"❌ Temp file not found: {temp_file_path}")
            return
        
        # Generate unique filename
        file_extension = filename.split('.')[-1] if '.' in filename else 'mp3'
        unique_filename = f"frequency-audio/{uuid.uuid4()}.{file_extension}"
        
        # Upload to Hetzner
        s3_client = get_s3_client()
        
        with open(temp_file_path, "rb") as file_obj:
            s3_client.upload_fileobj(
                file_obj,
                HETZNER_BUCKET_NAME,
                unique_filename,
                ExtraArgs={"ContentType": content_type}
            )
        
        # Generate public URL
        audio_url = f"{HETZNER_ENDPOINT.rstrip('/')}/{HETZNER_BUCKET_NAME}/{unique_filename}"
        
        # Update database with audio URL (using video_url column name to match existing schema)
        subcategory = db.query(FrequencySubcategory).filter(
            FrequencySubcategory.freq_sub_id == subcategory_id
        ).first()
        
        if subcategory:
            subcategory.freq_sub_video_url = audio_url  # Using existing column name
            subcategory.freq_sub_updated_at = datetime.now()
            db.commit()
            logger.info(f"✅ Background audio upload completed: {audio_url}")
        else:
            logger.error(f"❌ Frequency {subcategory_id} not found for audio update")
            
    except Exception as e:
        logger.error(f"❌ Background audio upload failed for frequency {subcategory_id}: {e}")
        db.rollback()
    finally:
        # Clean up temporary file
        if temp_file_path and os.path.exists(temp_file_path):
            try:
                os.remove(temp_file_path)
                logger.info(f"🗑️ Cleaned up temp file: {temp_file_path}")
            except Exception as e:
                logger.error(f"❌ Failed to remove temp file: {e}")
        db.close()

# ✅ Clean old temporary files (background task)
def clean_temp_files():
    """Remove old temporary files from the upload directory"""
    try:
        now = datetime.now()
        for file_path in Path(UPLOAD_FOLDER).glob("*"):
            if file_path.is_file():
                # Get file creation time
                created_time = datetime.fromtimestamp(file_path.stat().st_ctime)
                # Remove files older than 1 hour
                if (now - created_time).total_seconds() > 3600:
                    os.remove(file_path)
                    logger.info(f"Removed old temporary file: {file_path}")
    except Exception as e:
        logger.error(f"Error cleaning temporary files: {e}")

# ✅ Get frequency categories
@frequency_router.get("/frequency-categories")
def get_frequency_categories(
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    # Add background task to clean up old temporary files
    background_tasks.add_task(clean_temp_files)
    
    categories = db.query(FrequencyCategory).all()
    return {"categories": [{"id": category.freq_ctgr_id, "name": category.freq_ctgr_name} for category in categories]}

# ✅ Get frequency subcategories
@frequency_router.get("/frequency-categories/{category_id}/subcategories")
def get_frequency_subcategories(
    category_id: int, 
    db: Session = Depends(get_db)
):
    category = db.query(FrequencyCategory).filter(FrequencyCategory.freq_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Frequency category not found")
    
    subcategories = db.query(FrequencySubcategory).filter(FrequencySubcategory.freq_ctgr_id == category_id).all()
    
    return {
        "subcategories": [
            {
                "id": sub.freq_sub_id,
                "category_id": sub.freq_ctgr_id,
                "content": sub.freq_sub_content,
                "frequency_hz": sub.freq_sub_freq_hz,
                "audio_url": sub.freq_sub_video_url,  # Using existing column for audio URL
                "icon_url": sub.freq_sub_icon_url,
                "created_by": sub.freq_sub_created_by,
                "created_at": sub.freq_sub_created_at,
                "updated_at": sub.freq_sub_updated_at
            }
            for sub in subcategories
        ]
    }

# ✅ CREATE frequency subcategory with audio upload
@frequency_router.post("/frequency-categories/{category_id}/subcategories")
async def create_frequency_subcategory(
    category_id: int,
    content: str = Form(...),
    frequency_hz: Optional[float] = Form(None),
    audio_file: UploadFile = File(None),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db),
    authorization: str = Header(None)
):
    username, role = get_current_user_and_role(authorization, db)
    require_admin_role(username, role)
    
    logger.info(f"🎯 Creating frequency subcategory with username: {username}, role: {role}")

    category = db.query(FrequencyCategory).filter(
        FrequencyCategory.freq_ctgr_id == category_id
    ).first()
    
    if not category:
        raise HTTPException(status_code=404, detail="Frequency category not found")

    if audio_file and audio_file.filename:
        is_valid, error_message = validate_audio_file(audio_file)
        if not is_valid:
            raise HTTPException(status_code=400, detail=error_message)

    try:
        # Create DB entry immediately
        new_subcategory = FrequencySubcategory(
            freq_ctgr_id=category_id,
            freq_sub_content=content,
            freq_sub_freq_hz=frequency_hz,
            freq_sub_video_url=None,  # Will be updated by background task
            freq_sub_created_by=username,
        )

        db.add(new_subcategory)
        db.commit()
        db.refresh(new_subcategory)

        subcategory_id = new_subcategory.freq_sub_id
        logger.info(f"✅ Created frequency subcategory with ID: {subcategory_id}")

        # Schedule background upload if audio exists
        if audio_file and audio_file.filename:
            # CRITICAL: Read file content BEFORE background task
            temp_file_path = f"{UPLOAD_FOLDER}/{uuid.uuid4()}-{audio_file.filename}"
            
            # Save file content immediately while request is still active
            with open(temp_file_path, "wb") as buffer:
                chunk_size = 1024 * 1024  # 1MB chunks
                while True:
                    chunk = await audio_file.read(chunk_size)
                    if not chunk:
                        break
                    buffer.write(chunk)
            
            logger.info(f"💾 Saved temp file: {temp_file_path}")
            
            # Now schedule the background task with the temp file path
            background_tasks.add_task(
                upload_audio_background,
                temp_file_path,  # Pass file path, not UploadFile object
                audio_file.filename,
                audio_file.content_type or 'audio/mpeg',
                subcategory_id
            )
            logger.info(f"📤 Scheduled background audio upload for frequency {subcategory_id}")

        # Return immediately
        return {
            "message": f"Frequency subcategory created successfully by {username} ({role})",
            "subcategory": {
                "id": new_subcategory.freq_sub_id,
                "category_id": new_subcategory.freq_ctgr_id,
                "content": new_subcategory.freq_sub_content,
                "frequency_hz": new_subcategory.freq_sub_freq_hz,
                "audio_url": new_subcategory.freq_sub_video_url,
                "icon_url": new_subcategory.freq_sub_icon_url,
                "created_by": new_subcategory.freq_sub_created_by,
                "created_at": new_subcategory.freq_sub_created_at,
                "updated_at": new_subcategory.freq_sub_updated_at,
            },
            "upload_status": "processing" if audio_file else "no_audio"
        }
    except Exception as e:
        db.rollback()
        logger.error(f"❌ Error creating frequency subcategory: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# ✅ UPDATE frequency subcategory with optional audio upload
@frequency_router.put("/frequency-categories/{category_id}/subcategories/{subcategory_id}")
async def update_frequency_subcategory(
    category_id: int, 
    subcategory_id: int,
    content: Optional[str] = Form(None),
    frequency_hz: Optional[float] = Form(None),
    audio_file: UploadFile = File(None),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db),
    authorization: str = Header(None)
):
    background_tasks.add_task(clean_temp_files)
    
    username, role = get_current_user_and_role(authorization, db)
    require_admin_role(username, role)
    
    logger.info(f"🎯 Updating frequency subcategory {subcategory_id} by user: {username}, role: {role}")
    
    category = db.query(FrequencyCategory).filter(
        FrequencyCategory.freq_ctgr_id == category_id
    ).first()
    
    if not category:
        raise HTTPException(status_code=404, detail="Frequency category not found")
    
    subcategory = db.query(FrequencySubcategory).filter(
        FrequencySubcategory.freq_sub_id == subcategory_id,
        FrequencySubcategory.freq_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Frequency subcategory not found")
    
    try:
        # Use synchronous upload for updates
        if audio_file and audio_file.filename:
            is_valid, error_message = validate_audio_file(audio_file)
            if not is_valid:
                raise HTTPException(status_code=400, detail=error_message)

            # SYNCHRONOUS - waits for upload
            audio_url = await upload_audio_to_hetzner(audio_file)
            subcategory.freq_sub_video_url = audio_url
        
        if content is not None:
            subcategory.freq_sub_content = content
        
        if frequency_hz is not None:
            subcategory.freq_sub_freq_hz = frequency_hz
        
        subcategory.freq_sub_updated_at = datetime.now()
        
        db.commit()
        db.refresh(subcategory)
        
        logger.info(f"✅ Successfully updated frequency subcategory {subcategory_id}")
        
        return {
            "message": f"Frequency subcategory updated successfully by {username} ({role})",
            "subcategory": {
                "id": subcategory.freq_sub_id,
                "category_id": subcategory.freq_ctgr_id,
                "content": subcategory.freq_sub_content,
                "frequency_hz": subcategory.freq_sub_freq_hz,
                "audio_url": subcategory.freq_sub_video_url,
                "icon_url": subcategory.freq_sub_icon_url,
                "created_by": subcategory.freq_sub_created_by,
                "created_at": subcategory.freq_sub_created_at,
                "updated_at": subcategory.freq_sub_updated_at
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"❌ Error updating frequency subcategory: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# ✅ DELETE frequency subcategory
@frequency_router.delete("/frequency-categories/{category_id}/subcategories/{subcategory_id}")
async def delete_frequency_subcategory(
    category_id: int, 
    subcategory_id: int, 
    db: Session = Depends(get_db),
    authorization: str = Header(None)
):
    username, role = get_current_user_and_role(authorization, db)
    require_admin_role(username, role)
    
    logger.info(f"🎯 Deleting frequency subcategory {subcategory_id} by user: {username}, role: {role}")
    
    # Check if category exists
    category = db.query(FrequencyCategory).filter(FrequencyCategory.freq_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Frequency category not found")
    
    # Check if subcategory exists
    subcategory = db.query(FrequencySubcategory).filter(
        FrequencySubcategory.freq_sub_id == subcategory_id,
        FrequencySubcategory.freq_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Frequency subcategory not found")
    
    try:
        # Store info for response
        deleted_content = subcategory.freq_sub_content
        audio_url = subcategory.freq_sub_video_url
        
        # Delete from database
        db.delete(subcategory)
        db.commit()
        
        logger.info(f"✅ Successfully deleted frequency subcategory {subcategory_id}")
        
        return {
            "message": f"Frequency content '{deleted_content}' deleted successfully by {username} ({role})",
            "deleted_id": subcategory_id,
            "had_audio": audio_url is not None
        }
    except Exception as e:
        # Rollback transaction in case of error
        db.rollback()
        logger.error(f"❌ Error deleting frequency subcategory: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@frequency_router.get("/frequency")
def get_frequency(day: str = Query(..., description="YYYY-MM-DD"), db: Session = Depends(get_db)):
    """
    Get Frequency audio stats for a specific day with change difference & percentage.
    """
    # Convert day to date
    day_obj = datetime.strptime(day, "%Y-%m-%d").date()

    # Today's data
    today = db.execute(
        text("""
            SELECT 
                COUNT(*) AS total_entries,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.user_frequency_subcategories
            WHERE DATE(user_freq_created_at) = :day
        """),
        {"day": day}
    ).fetchone()

    # Yesterday's date
    yesterday_str = (day_obj - timedelta(days=1)).strftime("%Y-%m-%d")

    # Yesterday's data
    yesterday = db.execute(
        text("""
            SELECT 
                COUNT(*) AS total_entries,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.user_frequency_subcategories
            WHERE DATE(user_freq_created_at) = :day
        """),
        {"day": yesterday_str}
    ).fetchone()

    # Extract values
    today_entries = today.total_entries
    yesterday_entries = yesterday.total_entries

    # Change difference (based on ENTRIES)
    change_difference = today_entries - yesterday_entries

    # Change percentage
    if yesterday_entries == 0:
        change_percentage = 100 if today_entries > 0 else 0
    else:
        change_percentage = round((change_difference / yesterday_entries) * 100, 2)

    return {
        "total_entries": today_entries,
        "unique_users": today.unique_users,
        "date": day,
        "change_difference": change_difference,
        "change_percentage": change_percentage
    }


@frequency_router.get("/frequency/range")
def get_frequency_range(
    start_date: str = Query(None, description="YYYY-MM-DD"),
    end_date: str = Query(None, description="YYYY-MM-DD"),
    db: Session = Depends(get_db)
):
    if not start_date:
        start_date = str(date.today())
    if not end_date:
        end_date = str(date.today())

    result = db.execute(
        text("""
            SELECT 
                COUNT(*) AS total_entries,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.user_frequency_subcategories
            WHERE DATE(user_freq_created_at) BETWEEN :start_date AND :end_date
        """),
        {"start_date": start_date, "end_date": end_date}
    ).fetchone()

    return {
        "total_entries": result.total_entries,
        "unique_users": result.unique_users,
        "start_date": start_date,
        "end_date": end_date
    }

# Add these endpoints to your frequency API router

@frequency_router.get("/frequency/users/by-date")
def get_frequency_users_by_date(day: str, db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT DISTINCT
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                f.ilo_user_id,
                MIN(f.user_freq_updated_at) AS first_freq_created_at
            FROM user_frequency_subcategories f
            JOIN ilo_register r 
                ON r.ilo_user_id = f.ilo_user_id
            WHERE DATE(f.user_freq_updated_at) = :day
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                f.ilo_user_id
        """),
        {"day": day}
    ).fetchall()

    users = [
        {
            "first_name": row.reg_fname,
            "last_name": row.reg_lname,
            "email": row.reg_email,
            "mobile": row.reg_mobile,
            "country": row.reg_country_code,
            "age": row.reg_age,
            "gender": row.reg_gender,
            "ilo_user_id": row.ilo_user_id,
            "created_at": row.first_freq_created_at
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }


@frequency_router.get("/frequency/users/by-range")
def get_frequency_users_by_range(
    start_date: str = Query(..., description="YYYY-MM-DD"),
    end_date: str = Query(..., description="YYYY-MM-DD"),
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
            SELECT DISTINCT
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                f.ilo_user_id,
                MIN(f.user_freq_updated_at) AS first_freq_created_at,
                COUNT(f.user_freq_id) AS frequency_count
            FROM user_frequency_subcategories f
            JOIN ilo_register r 
                ON r.ilo_user_id = f.ilo_user_id
            WHERE DATE(f.user_freq_updated_at) BETWEEN :start_date AND :end_date
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                f.ilo_user_id
        """),
        {"start_date": start_date, "end_date": end_date}
    ).fetchall()

    users = [
        {
            "first_name": row.reg_fname,
            "last_name": row.reg_lname,
            "email": row.reg_email,
            "mobile": row.reg_mobile,
            "country": row.reg_country_code,
            "age": row.reg_age,
            "gender": row.reg_gender,
            "ilo_user_id": row.ilo_user_id,
            "created_at": row.first_freq_created_at,
            "frequency_count": row.frequency_count
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }