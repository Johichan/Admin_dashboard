# /app/api/v1/endpoints/meditation_api.py
# Updated meditation API with enhanced video validation and error handling

from fastapi import Depends, Query, APIRouter, HTTPException, Header, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from models.meditation_model import MeditationCategory, MeditationSubcategory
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
meditation_router = APIRouter()

# ✅ Hetzner Object Storage Configuration
HETZNER_ENDPOINT = os.getenv("HETZNER_ENDPOINT", "https://hel1.your-objectstorage.com/")
HETZNER_ACCESS_KEY = os.getenv("HETZNER_ACCESS_KEY", "0VC7HN4Z6BK9IAC9X5PS")
HETZNER_SECRET_KEY = os.getenv("HETZNER_SECRET_KEY", "rzjh9EDtkoZXZOQgnbrodRNG0wUCeDdkk7mUUiS7")
HETZNER_BUCKET_NAME = os.getenv("HETZNER_BUCKET_NAME", "admindashboard")
UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "/tmp/uploads")


# Allowed video MIME types
ALLOWED_VIDEO_TYPES = [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/avi',
    'video/mpeg',
    'video/quicktime',  # MOV files
    'video/x-msvideo',  # AVI
    'video/x-matroska'  # MKV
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

# ✅ Video validation function
def validate_video_file(file: UploadFile):
    """
    Validates video file type.
    Returns tuple (is_valid, error_message).
    """
    if not file:
        return True, ""
    
    # Check file type
    content_type = file.content_type
    if not content_type:
        # Try to guess from filename
        content_type, _ = mimetypes.guess_type(file.filename)
    
    if not content_type or not content_type.startswith('video/'):
        return False, f"Invalid file type. Only video files are allowed. Got: {content_type}"
    
    if content_type not in ALLOWED_VIDEO_TYPES:
        return False, f"Unsupported video format. Allowed formats: MP4, WebM, AVI, MOV. Got: {content_type}"
    
    return True, ""

# ✅ Video upload utility function
async def upload_video_to_hetzner(file: UploadFile) -> str:
    """
    Upload video file to Hetzner Object Storage and return the URL.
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
        
        file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'mp4'
        unique_filename = f"meditation-videos/{uuid.uuid4()}.{file_extension}"
        
        s3_client = get_s3_client()
        content_type = file.content_type or 'video/mp4'
        
        with open(temp_file_path, "rb") as file_obj:
            s3_client.upload_fileobj(
                file_obj,
                HETZNER_BUCKET_NAME,
                unique_filename,
                ExtraArgs={"ContentType": content_type}
            )
        
        video_url = f"{HETZNER_ENDPOINT.rstrip('/')}/{HETZNER_BUCKET_NAME}/{unique_filename}"
        logger.info(f"✅ Video uploaded successfully: {video_url}")
        return video_url
        
    except ClientError as e:
        logger.error(f"❌ Error uploading to Hetzner: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload video to storage")
    except Exception as e:
        logger.error(f"❌ Unexpected error during upload: {e}")
        raise HTTPException(status_code=500, detail=f"Unexpected error during video upload: {str(e)}")
    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)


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

# ✅ Get meditation categories
@meditation_router.get("/meditation-categories")
def get_meditation_categories(
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    # Add background task to clean up old temporary files
    background_tasks.add_task(clean_temp_files)
    
    categories = db.query(MeditationCategory).all()
    return {"categories": [{"id": category.medit_ctgr_id, "name": category.medit_ctgr_name} for category in categories]}

# ✅ Get meditation subcategories
@meditation_router.get("/meditation-categories/{category_id}/subcategories")
def get_meditation_subcategories(
    category_id: int, 
    db: Session = Depends(get_db)
):
    category = db.query(MeditationCategory).filter(MeditationCategory.medit_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Meditation category not found")
    
    subcategories = db.query(MeditationSubcategory).filter(MeditationSubcategory.medit_ctgr_id == category_id).all()
    
    return {
        "subcategories": [
            {
                "id": sub.medit_sub_id,
                "category_id": sub.medit_ctgr_id,
                "content": sub.medit_sub_content,
                "frequency_hz": sub.medit_sub_freq_hz,
                "video_url": sub.medit_sub_video_url,
                "icon_url": sub.medit_sub_icon_url,
                "created_by": sub.medit_sub_created_by,
                "created_at": sub.medit_sub_created_at,
                "updated_at": sub.medit_sub_updated_at
            }
            for sub in subcategories
        ]
    }

# ✅ CREATE meditation subcategory with video upload
# Updated CREATE endpoint with background processing

@meditation_router.post("/meditation-categories/{category_id}/subcategories")
async def create_meditation_subcategory(
    category_id: int,
    content: str = Form(...),
    frequency_hz: Optional[float] = Form(None),
    video_file: UploadFile = File(None),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db),
    authorization: str = Header(None)
):
    username, role = get_current_user_and_role(authorization, db)
    require_admin_role(username, role)
    
    logger.info(f"🎯 Creating meditation subcategory with username: {username}, role: {role}")

    category = db.query(MeditationCategory).filter(
        MeditationCategory.medit_ctgr_id == category_id
    ).first()
    
    if not category:
        raise HTTPException(status_code=404, detail="Meditation category not found")

    if video_file and video_file.filename:
        is_valid, error_message = validate_video_file(video_file)
        if not is_valid:
            raise HTTPException(status_code=400, detail=error_message)

    try:
        # Create DB entry immediately
        new_subcategory = MeditationSubcategory(
            medit_ctgr_id=category_id,
            medit_sub_content=content,
            medit_sub_freq_hz=frequency_hz,
            medit_sub_video_url=None,  # Will be updated by background task
            medit_sub_created_by=username,
        )

        db.add(new_subcategory)
        db.commit()
        db.refresh(new_subcategory)

        subcategory_id = new_subcategory.medit_sub_id
        logger.info(f"✅ Created meditation subcategory with ID: {subcategory_id}")

        # Schedule background upload if video exists
        if video_file and video_file.filename:
            # CRITICAL: Read file content BEFORE background task
            temp_file_path = f"{UPLOAD_FOLDER}/{uuid.uuid4()}-{video_file.filename}"
            
            # Save file content immediately while request is still active
            with open(temp_file_path, "wb") as buffer:
                chunk_size = 1024 * 1024  # 1MB chunks
                while True:
                    chunk = await video_file.read(chunk_size)
                    if not chunk:
                        break
                    buffer.write(chunk)
            
            logger.info(f"💾 Saved temp file: {temp_file_path}")
            
            # Now schedule the background task with the temp file path
            background_tasks.add_task(
                upload_video_background,
                temp_file_path,  # Pass file path, not UploadFile object
                video_file.filename,
                video_file.content_type or 'video/mp4',
                subcategory_id
            )
            logger.info(f"📤 Scheduled background video upload for subcategory {subcategory_id}")

        # Return immediately
        return {
            "message": f"Meditation subcategory created successfully by {username} ({role})",
            "subcategory": {
                "id": new_subcategory.medit_sub_id,
                "category_id": new_subcategory.medit_ctgr_id,
                "content": new_subcategory.medit_sub_content,
                "frequency_hz": new_subcategory.medit_sub_freq_hz,
                "video_url": new_subcategory.medit_sub_video_url,
                "icon_url": new_subcategory.medit_sub_icon_url,
                "created_by": new_subcategory.medit_sub_created_by,
                "created_at": new_subcategory.medit_sub_created_at,
                "updated_at": new_subcategory.medit_sub_updated_at,
            },
            "upload_status": "processing" if video_file else "no_video"
        }
    except Exception as e:
        db.rollback()
        logger.error(f"❌ Error creating meditation subcategory: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


# 🆕 Background task for video upload
def upload_video_background(temp_file_path: str, filename: str, content_type: str, subcategory_id: int):
    """
    Background task to upload video and update the database entry.
    ASYNCHRONOUS - doesn't block the API response.
    Used in CREATE endpoint for instant UI feedback.
    
    NOTE: This is a regular function (not async) because BackgroundTasks
    runs it in a thread pool, not in the async event loop.
    """
    db = next(get_db())
    
    try:
        logger.info(f"📤 Starting background video upload for subcategory {subcategory_id}")
        
        if not os.path.exists(temp_file_path):
            logger.error(f"❌ Temp file not found: {temp_file_path}")
            return
        
        # Generate unique filename
        file_extension = filename.split('.')[-1] if '.' in filename else 'mp4'
        unique_filename = f"meditation-videos/{uuid.uuid4()}.{file_extension}"
        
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
        video_url = f"{HETZNER_ENDPOINT.rstrip('/')}/{HETZNER_BUCKET_NAME}/{unique_filename}"
        
        # Update database with video URL
        subcategory = db.query(MeditationSubcategory).filter(
            MeditationSubcategory.medit_sub_id == subcategory_id
        ).first()
        
        if subcategory:
            subcategory.medit_sub_video_url = video_url
            subcategory.medit_sub_updated_at = datetime.now()
            db.commit()
            logger.info(f"✅ Background video upload completed: {video_url}")
        else:
            logger.error(f"❌ Subcategory {subcategory_id} not found for video update")
            
    except Exception as e:
        logger.error(f"❌ Background video upload failed for subcategory {subcategory_id}: {e}")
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



# ✅ UPDATE meditation subcategory with optional video upload
@meditation_router.put("/meditation-categories/{category_id}/subcategories/{subcategory_id}")
async def update_meditation_subcategory(
    category_id: int, 
    subcategory_id: int,
    content: Optional[str] = Form(None),
    frequency_hz: Optional[float] = Form(None),
    video_file: UploadFile = File(None),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db),
    authorization: str = Header(None)
):
    background_tasks.add_task(clean_temp_files)
    
    username, role = get_current_user_and_role(authorization, db)
    require_admin_role(username, role)
    
    logger.info(f"🎯 Updating meditation subcategory {subcategory_id} by user: {username}, role: {role}")
    
    category = db.query(MeditationCategory).filter(
        MeditationCategory.medit_ctgr_id == category_id
    ).first()
    
    if not category:
        raise HTTPException(status_code=404, detail="Meditation category not found")
    
    subcategory = db.query(MeditationSubcategory).filter(
        MeditationSubcategory.medit_sub_id == subcategory_id,
        MeditationSubcategory.medit_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Meditation subcategory not found")
    
    try:
        # Use synchronous upload for updates
        if video_file and video_file.filename:
            is_valid, error_message = validate_video_file(video_file)
            if not is_valid:
                raise HTTPException(status_code=400, detail=error_message)

            # SYNCHRONOUS - waits for upload
            video_url = await upload_video_to_hetzner(video_file)
            subcategory.medit_sub_video_url = video_url
        
        if content is not None:
            subcategory.medit_sub_content = content
        
        if frequency_hz is not None:
            subcategory.medit_sub_freq_hz = frequency_hz
        
        subcategory.medit_sub_updated_at = datetime.now()
        
        db.commit()
        db.refresh(subcategory)
        
        logger.info(f"✅ Successfully updated meditation subcategory {subcategory_id}")
        
        return {
            "message": f"Meditation subcategory updated successfully by {username} ({role})",
            "subcategory": {
                "id": subcategory.medit_sub_id,
                "category_id": subcategory.medit_ctgr_id,
                "content": subcategory.medit_sub_content,
                "frequency_hz": subcategory.medit_sub_freq_hz,
                "video_url": subcategory.medit_sub_video_url,
                "icon_url": subcategory.medit_sub_icon_url,
                "created_by": subcategory.medit_sub_created_by,
                "created_at": subcategory.medit_sub_created_at,
                "updated_at": subcategory.medit_sub_updated_at
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"❌ Error updating meditation subcategory: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# ✅ DELETE meditation subcategory
@meditation_router.delete("/meditation-categories/{category_id}/subcategories/{subcategory_id}")
async def delete_meditation_subcategory(
    category_id: int, 
    subcategory_id: int, 
    db: Session = Depends(get_db),
    authorization: str = Header(None)
):
    # Get current user and role
    username, role = get_current_user_and_role(authorization, db)
    
    # ✅ Check if user has admin/superadmin role
    require_admin_role(username, role)
    
    logger.info(f"🎯 Deleting meditation subcategory {subcategory_id} by user: {username}, role: {role}")
    
    # Check if category exists
    category = db.query(MeditationCategory).filter(MeditationCategory.medit_ctgr_id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Meditation category not found")
    
    # Check if subcategory exists
    subcategory = db.query(MeditationSubcategory).filter(
        MeditationSubcategory.medit_sub_id == subcategory_id,
        MeditationSubcategory.medit_ctgr_id == category_id
    ).first()
    
    if not subcategory:
        raise HTTPException(status_code=404, detail="Meditation subcategory not found")
    
    try:
        # Store info for response
        deleted_content = subcategory.medit_sub_content
        video_url = subcategory.medit_sub_video_url
        
        # Delete from database
        db.delete(subcategory)
        db.commit()
        
        # TODO: Consider deleting the video file from Hetzner storage
        # This would require additional S3 operations to delete the object
        
        logger.info(f"✅ Successfully deleted meditation subcategory {subcategory_id}")
        
        return {
            "message": f"Meditation subcategory '{deleted_content}' deleted successfully by {username} ({role})",
            "deleted_id": subcategory_id,
            "had_video": video_url is not None
        }
    except Exception as e:
        # Rollback transaction in case of error
        db.rollback()
        logger.error(f"❌ Error deleting meditation subcategory: {e}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
# ✅ Existing analytics endpoints (improved version)
@meditation_router.get("/meditation")
def get_meditation(day: str = Query(..., description="YYYY-MM-DD"), db: Session = Depends(get_db)):
    """
    Get Meditation stats for a specific day with change difference & percentage
    """

    # -------------------------
    # Today’s data
    # -------------------------
    today_result = db.execute(
        text("""
            SELECT 
                COUNT(*) AS total_entries,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.user_meditation_subcategories
            WHERE DATE(user_medit_created_at) = :day
        """), {"day": day}
    ).fetchone()

    # -------------------------
    # Yesterday’s data
    # -------------------------
    day_obj = datetime.strptime(day, '%Y-%m-%d').date()
    yesterday = day_obj - timedelta(days=1)
    yesterday_str = yesterday.strftime('%Y-%m-%d')

    yesterday_result = db.execute(
        text("""
            SELECT 
                COUNT(*) AS total_entries,
                COUNT(DISTINCT ilo_user_id) AS unique_users
            FROM public.user_meditation_subcategories
            WHERE DATE(user_medit_created_at) = :day
        """), {"day": yesterday_str}
    ).fetchone()

    # -------------------------
    # Changes
    # -------------------------
    change_difference = today_result.total_entries - yesterday_result.total_entries

    # Avoid division by zero
    if yesterday_result.total_entries and yesterday_result.total_entries > 0:
        change_percentage = round(
            (change_difference / yesterday_result.total_entries) * 100,
            2
        )
    else:
        change_percentage = 0

    return {
        "total_entries": today_result.total_entries,
        "unique_users": today_result.unique_users,
        "start_date": str(day),
        "end_date": str(day),
        "change_difference": change_difference,
        "change_percentage": change_percentage
    }

@meditation_router.get("/meditation/range")
def get_meditation_range(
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
            FROM public.user_meditation_subcategories
            WHERE DATE(user_medit_created_at) BETWEEN :start_date AND :end_date
        """),
        {"start_date": start_date, "end_date": end_date}
    ).fetchone()

    return {
        "total_entries": result.total_entries,
        "unique_users": result.unique_users,
        "start_date": start_date,
        "end_date": end_date
    }

# Add these endpoints to your meditation API router

@meditation_router.get("/meditation/users/by-date")
def get_meditation_users_by_date(day: str, db: Session = Depends(get_db)):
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
                m.ilo_user_id,
                MIN(m.user_medit_updated_at) AS first_medit_created_at
            FROM user_meditation_subcategories m
            JOIN ilo_register r 
                ON r.ilo_user_id = m.ilo_user_id
            WHERE DATE(m.user_medit_updated_at) = :day
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                m.ilo_user_id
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
            "created_at": row.first_medit_created_at
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }


@meditation_router.get("/meditation/users/by-range")
def get_meditation_users_by_range(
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
                m.ilo_user_id,
                MIN(m.user_medit_updated_at) AS first_medit_created_at,
                COUNT(m.user_medit_id) AS meditation_count
            FROM user_meditation_subcategories m
            JOIN ilo_register r 
                ON r.ilo_user_id = m.ilo_user_id
            WHERE DATE(m.user_medit_updated_at) BETWEEN :start_date AND :end_date
            GROUP BY 
                r.reg_fname,
                r.reg_lname,
                r.reg_email,
                r.reg_mobile,
                r.reg_country_code,
                r.reg_age,
                r.reg_gender,
                m.ilo_user_id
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
            "created_at": row.first_medit_created_at,
            "meditation_count": row.meditation_count
        }
        for row in result
    ]

    return {
        "success": True,
        "total_users": len(users),
        "users": users
    }