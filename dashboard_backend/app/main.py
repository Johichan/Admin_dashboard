# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.v1.router import register_routes

app = FastAPI(title="Dashboard Backend API")

# CORS – keep this
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # fine for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_routes(app)

@app.get("/", tags=["Root"])
def root():
    return {"message": "Dashboard Backend API is running"}