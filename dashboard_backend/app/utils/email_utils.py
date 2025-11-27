import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from core.config import SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
import logging

logger = logging.getLogger(__name__)

def send_welcome_email(to_email, username, temp_password):
    """
    Sends a welcome email to the newly created user with their temporary password.
    """
    try:
        # Email subject & body
        subject = "Welcome to the Platform!"
        body = f"""
        Hi {username},

        Your account has been created successfully!

        Here are your login credentials:

        Username: {username}
        Temporary Password: {temp_password}
        Email: {to_email}

        Please use the temporary password to log in and create a new password.

        Regards,
        Admin Team
        """

        # Create the email message
        msg = MIMEMultipart()
        msg["From"] = SMTP_USER
        msg["To"] = to_email
        msg["Subject"] = subject

        msg.attach(MIMEText(body, "plain"))

        # Connect to the SMTP server
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()  # Secure connection
            server.login(SMTP_USER, SMTP_PASS)  # Login with email + app password
            server.send_message(msg)

        logger.info(f"Email sent successfully to: {to_email}")

    except Exception as e:
        logger.error(f"Error sending email to {to_email}: {e}")
        raise Exception(f"Failed to send email: {e}")