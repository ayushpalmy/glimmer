from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---------- Models ----------
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    avatar: str = ""
    plan: str = "free"
    tries_remaining: int = 5
    billing_date: str = ""
    country: str = "global"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class GoogleAuthRequest(BaseModel):
    name: str = "Demo User"
    email: str = "demo@glimmer.app"
    avatar: str = ""

class Look(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    style_name: str
    style_tag: str = ""
    before_image: str = ""
    after_image: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class GenerateLookRequest(BaseModel):
    user_id: str
    style_name: str
    style_tag: str = ""
    photo_base64: str = ""
    hex_color: str = ""
    reference_photo: str = ""

class CheckoutRequest(BaseModel):
    user_id: str
    plan: str
    currency: str = "USD"

# ---------- Auth ----------
@api_router.post("/auth/google")
async def mock_google_auth(req: GoogleAuthRequest):
    existing = await db.users.find_one({"email": req.email}, {"_id": 0})
    if existing:
        return existing
    user = User(name=req.name, email=req.email, avatar=req.avatar)
    user_dict = user.dict()
    await db.users.insert_one(user_dict)
    user_dict.pop("_id", None)
    return user_dict

# ---------- User ----------
@api_router.get("/user/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        return {"error": "User not found"}
    return user

@api_router.delete("/user/{user_id}")
async def delete_user(user_id: str):
    await db.users.delete_one({"id": user_id})
    await db.looks.delete_many({"user_id": user_id})
    return {"message": "Account deleted"}

# ---------- Generate Look ----------
MOCK_AFTER_IMAGES = [
    "https://images.unsplash.com/photo-1662222445732-76208e42ea07?w=400",
    "https://images.unsplash.com/photo-1516307318288-46d4194fe79e?w=400",
    "https://images.unsplash.com/photo-1759930290180-1e876dbcd998?w=400",
]

@api_router.post("/generate-look")
async def generate_look(req: GenerateLookRequest):
    user = await db.users.find_one({"id": req.user_id}, {"_id": 0})
    if not user:
        return {"error": "User not found"}
    if user.get("tries_remaining", 0) <= 0:
        return {"error": "No tries remaining. Please upgrade your plan."}

    import random
    mock_after = random.choice(MOCK_AFTER_IMAGES)

    look = Look(
        user_id=req.user_id,
        style_name=req.style_name,
        style_tag=req.style_tag,
        before_image=req.photo_base64 or "https://images.unsplash.com/photo-1516307318288-46d4194fe79e?w=400",
        after_image=mock_after,
    )
    look_dict = look.dict()
    await db.looks.insert_one(look_dict)
    look_dict.pop("_id", None)

    await db.users.update_one(
        {"id": req.user_id},
        {"$inc": {"tries_remaining": -1}}
    )

    return look_dict

# ---------- Looks ----------
@api_router.get("/looks/{user_id}")
async def get_looks(user_id: str):
    looks = await db.looks.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return looks

# ---------- Plans / Checkout ----------
@api_router.get("/plans")
async def get_plans():
    return {
        "india": [
            {"name": "Free", "price": 0, "tries": 5, "currency": "INR", "symbol": "₹"},
            {"name": "Starter", "price": 149, "tries": 20, "currency": "INR", "symbol": "₹"},
            {"name": "Basic", "price": 349, "tries": 50, "currency": "INR", "symbol": "₹"},
            {"name": "Pro", "price": 699, "tries": 100, "currency": "INR", "symbol": "₹"},
        ],
        "global": [
            {"name": "Free", "price": 0, "tries": 5, "currency": "USD", "symbol": "$"},
            {"name": "Starter", "price": 4.99, "tries": 20, "currency": "USD", "symbol": "$"},
            {"name": "Basic", "price": 7.99, "tries": 50, "currency": "USD", "symbol": "$"},
            {"name": "Pro", "price": 12.99, "tries": 100, "currency": "USD", "symbol": "$"},
        ],
    }

@api_router.post("/checkout")
async def mock_checkout(req: CheckoutRequest):
    plan_map = {
        "starter": {"tries": 20},
        "basic": {"tries": 50},
        "pro": {"tries": 100},
    }
    plan_info = plan_map.get(req.plan.lower())
    if not plan_info:
        return {"error": "Invalid plan"}

    from datetime import timedelta
    billing = (datetime.now(timezone.utc) + timedelta(days=30)).strftime("%Y-%m-%d")
    await db.users.update_one(
        {"id": req.user_id},
        {"$set": {
            "plan": req.plan.lower(),
            "tries_remaining": plan_info["tries"],
            "billing_date": billing,
        }}
    )
    updated = await db.users.find_one({"id": req.user_id}, {"_id": 0})
    return {"message": "Checkout successful", "user": updated}

# ---------- Health ----------
@api_router.get("/")
async def root():
    return {"message": "Glimmer API"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
