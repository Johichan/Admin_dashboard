from fastapi import FastAPI

# === Correct imports for routers inside the /routers folder ===
from .auth.login_api import login_router
from .auth.user_creation_api import user_creation_router
from .endpoints.affirmation_api import affirmation_router
from .endpoints.gratitude_api import gratitude_router
from .endpoints.ilo_register_api import ilo_register_router
from .endpoints.manifestation_api import manifestation_router
from .endpoints.breathing_api import breathing_router
from .endpoints.frequency_api import frequency_router
from .endpoints.journaling_api import journaling_router
from .endpoints.conversation_api import conversation_router
from .endpoints.meditation_api import meditation_router
from .endpoints.user_activity_logs_api import user_activity_router
from .endpoints.category_dashboard_api import category_dashboard_router

def register_routes(app: FastAPI):
    # Auth endpoints
    app.include_router(login_router, tags=["login_router"])
    app.include_router(user_creation_router, tags=["user_creation_router"])
    app.include_router(affirmation_router, tags=["affirmation"])
    app.include_router(gratitude_router, tags=["gratitude"])
    app.include_router(ilo_register_router, tags=["ilo_register"])
    app.include_router(manifestation_router, tags=["manifestation_router"])
    app.include_router(breathing_router, tags=["breathing_router"])
    app.include_router(frequency_router, tags=["frequency_router"])
    app.include_router(journaling_router, tags=["journaling_router"])
    app.include_router(conversation_router, tags=["conversation_router"])
    app.include_router(meditation_router, tags=["meditation_router"])
    app.include_router(user_activity_router, tags=["user_activity_router"])
    app.include_router(category_dashboard_router, tags=["category_dashboard_router"])