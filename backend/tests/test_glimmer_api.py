import pytest
import requests
import os

# Test modules: Auth, User CRUD, Generate Look, Looks, Plans, Checkout

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL')
if not BASE_URL:
    raise ValueError("EXPO_PUBLIC_BACKEND_URL environment variable not set")
BASE_URL = BASE_URL.rstrip('/')

class TestHealth:
    """Health check endpoint"""
    
    def test_health_check(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert data["message"] == "Glimmer API"

class TestAuth:
    """Authentication endpoint tests"""
    
    def test_google_auth_creates_new_user(self, api_client):
        """Test creating a new user via Google auth"""
        payload = {
            "name": "TEST_User_Auth",
            "email": f"TEST_auth_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        response = api_client.post(f"{BASE_URL}/api/auth/google", json=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["plan"] == "free"
        assert data["tries_remaining"] == 5
        
        # Verify persistence by getting user
        user_id = data["id"]
        get_response = api_client.get(f"{BASE_URL}/api/user/{user_id}")
        assert get_response.status_code == 200
        get_data = get_response.json()
        assert get_data["email"] == payload["email"]
    
    def test_google_auth_returns_existing_user(self, api_client):
        """Test that existing user is returned on subsequent auth"""
        payload = {
            "name": "TEST_Existing_User",
            "email": f"TEST_existing_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        
        # First auth - create user
        response1 = api_client.post(f"{BASE_URL}/api/auth/google", json=payload)
        assert response1.status_code == 200
        user1 = response1.json()
        
        # Second auth - should return same user
        response2 = api_client.post(f"{BASE_URL}/api/auth/google", json=payload)
        assert response2.status_code == 200
        user2 = response2.json()
        
        assert user1["id"] == user2["id"]
        assert user1["email"] == user2["email"]

class TestUser:
    """User CRUD tests"""
    
    def test_get_user_success(self, api_client):
        """Test getting an existing user"""
        # Create user first
        payload = {
            "name": "TEST_Get_User",
            "email": f"TEST_get_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        create_response = api_client.post(f"{BASE_URL}/api/auth/google", json=payload)
        user_id = create_response.json()["id"]
        
        # Get user
        response = api_client.get(f"{BASE_URL}/api/user/{user_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == user_id
        assert data["email"] == payload["email"]
    
    def test_get_user_not_found(self, api_client):
        """Test getting a non-existent user"""
        response = api_client.get(f"{BASE_URL}/api/user/nonexistent-id-12345")
        assert response.status_code == 200
        data = response.json()
        assert "error" in data
    
    def test_delete_user_success(self, api_client):
        """Test deleting a user and verifying deletion"""
        # Create user
        payload = {
            "name": "TEST_Delete_User",
            "email": f"TEST_delete_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        create_response = api_client.post(f"{BASE_URL}/api/auth/google", json=payload)
        user_id = create_response.json()["id"]
        
        # Delete user
        delete_response = api_client.delete(f"{BASE_URL}/api/user/{user_id}")
        assert delete_response.status_code == 200
        data = delete_response.json()
        assert "message" in data
        
        # Verify user is deleted
        get_response = api_client.get(f"{BASE_URL}/api/user/{user_id}")
        assert get_response.status_code == 200
        get_data = get_response.json()
        assert "error" in get_data

class TestPlans:
    """Plans endpoint tests"""
    
    def test_get_plans(self, api_client):
        """Test getting all plans"""
        response = api_client.get(f"{BASE_URL}/api/plans")
        assert response.status_code == 200
        
        data = response.json()
        assert "india" in data
        assert "global" in data
        
        # Verify India plans
        india_plans = data["india"]
        assert len(india_plans) == 4
        assert india_plans[0]["name"] == "Free"
        assert india_plans[0]["currency"] == "INR"
        assert india_plans[0]["symbol"] == "₹"
        
        # Verify Global plans
        global_plans = data["global"]
        assert len(global_plans) == 4
        assert global_plans[0]["name"] == "Free"
        assert global_plans[0]["currency"] == "USD"
        assert global_plans[0]["symbol"] == "$"
        
        # Verify plan structure
        for plan in india_plans:
            assert "name" in plan
            assert "price" in plan
            assert "tries" in plan
            assert "currency" in plan
            assert "symbol" in plan

class TestGenerateLook:
    """Generate Look endpoint tests"""
    
    def test_generate_look_success(self, api_client):
        """Test generating a look successfully"""
        # Create user first
        user_payload = {
            "name": "TEST_Generate_User",
            "email": f"TEST_generate_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        user_response = api_client.post(f"{BASE_URL}/api/auth/google", json=user_payload)
        user = user_response.json()
        user_id = user["id"]
        initial_tries = user["tries_remaining"]
        
        # Generate look
        look_payload = {
            "user_id": user_id,
            "style_name": "K-Beauty Glam",
            "style_tag": "Makeup",
            "photo_base64": "",
            "hex_color": "#C9A84C",
            "reference_photo": ""
        }
        response = api_client.post(f"{BASE_URL}/api/generate-look", json=look_payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["user_id"] == user_id
        assert data["style_name"] == "K-Beauty Glam"
        assert data["style_tag"] == "Makeup"
        assert "before_image" in data
        assert "after_image" in data
        assert data["after_image"].startswith("https://")
        
        # Verify tries were decremented
        updated_user = api_client.get(f"{BASE_URL}/api/user/{user_id}").json()
        assert updated_user["tries_remaining"] == initial_tries - 1
    
    def test_generate_look_user_not_found(self, api_client):
        """Test generating look with non-existent user"""
        look_payload = {
            "user_id": "nonexistent-user-id",
            "style_name": "Test Style",
            "style_tag": "Test"
        }
        response = api_client.post(f"{BASE_URL}/api/generate-look", json=look_payload)
        assert response.status_code == 200
        data = response.json()
        assert "error" in data
    
    def test_generate_look_no_tries_remaining(self, api_client):
        """Test generating look when user has no tries left"""
        # Create user
        user_payload = {
            "name": "TEST_No_Tries_User",
            "email": f"TEST_notries_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        user_response = api_client.post(f"{BASE_URL}/api/auth/google", json=user_payload)
        user_id = user_response.json()["id"]
        
        # Generate looks until tries run out (free plan has 5 tries)
        look_payload = {
            "user_id": user_id,
            "style_name": "Test Style",
            "style_tag": "Test"
        }
        
        for i in range(5):
            response = api_client.post(f"{BASE_URL}/api/generate-look", json=look_payload)
            assert response.status_code == 200
        
        # 6th attempt should fail
        response = api_client.post(f"{BASE_URL}/api/generate-look", json=look_payload)
        assert response.status_code == 200
        data = response.json()
        assert "error" in data
        assert "tries remaining" in data["error"].lower()

class TestLooks:
    """Looks retrieval endpoint tests"""
    
    def test_get_looks_empty(self, api_client):
        """Test getting looks for user with no looks"""
        # Create user
        user_payload = {
            "name": "TEST_Empty_Looks_User",
            "email": f"TEST_emptylooks_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        user_response = api_client.post(f"{BASE_URL}/api/auth/google", json=user_payload)
        user_id = user_response.json()["id"]
        
        # Get looks
        response = api_client.get(f"{BASE_URL}/api/looks/{user_id}")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 0
    
    def test_get_looks_with_data(self, api_client):
        """Test getting looks after generating some"""
        # Create user
        user_payload = {
            "name": "TEST_Looks_User",
            "email": f"TEST_looks_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        user_response = api_client.post(f"{BASE_URL}/api/auth/google", json=user_payload)
        user_id = user_response.json()["id"]
        
        # Generate 2 looks
        look_payload = {
            "user_id": user_id,
            "style_name": "Test Style",
            "style_tag": "Test"
        }
        api_client.post(f"{BASE_URL}/api/generate-look", json=look_payload)
        api_client.post(f"{BASE_URL}/api/generate-look", json=look_payload)
        
        # Get looks
        response = api_client.get(f"{BASE_URL}/api/looks/{user_id}")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 2
        
        # Verify look structure
        for look in data:
            assert "id" in look
            assert "user_id" in look
            assert look["user_id"] == user_id
            assert "style_name" in look
            assert "before_image" in look
            assert "after_image" in look
            assert "created_at" in look

class TestCheckout:
    """Checkout endpoint tests"""
    
    def test_checkout_starter_plan(self, api_client):
        """Test upgrading to Starter plan"""
        # Create user
        user_payload = {
            "name": "TEST_Checkout_User",
            "email": f"TEST_checkout_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        user_response = api_client.post(f"{BASE_URL}/api/auth/google", json=user_payload)
        user_id = user_response.json()["id"]
        
        # Checkout
        checkout_payload = {
            "user_id": user_id,
            "plan": "starter",
            "currency": "USD"
        }
        response = api_client.post(f"{BASE_URL}/api/checkout", json=checkout_payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "message" in data
        assert "user" in data
        
        updated_user = data["user"]
        assert updated_user["plan"] == "starter"
        assert updated_user["tries_remaining"] == 20
        assert "billing_date" in updated_user
        
        # Verify persistence
        get_response = api_client.get(f"{BASE_URL}/api/user/{user_id}")
        get_data = get_response.json()
        assert get_data["plan"] == "starter"
        assert get_data["tries_remaining"] == 20
    
    def test_checkout_pro_plan(self, api_client):
        """Test upgrading to Pro plan"""
        # Create user
        user_payload = {
            "name": "TEST_Pro_User",
            "email": f"TEST_pro_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        user_response = api_client.post(f"{BASE_URL}/api/auth/google", json=user_payload)
        user_id = user_response.json()["id"]
        
        # Checkout Pro
        checkout_payload = {
            "user_id": user_id,
            "plan": "pro",
            "currency": "USD"
        }
        response = api_client.post(f"{BASE_URL}/api/checkout", json=checkout_payload)
        assert response.status_code == 200
        
        data = response.json()
        updated_user = data["user"]
        assert updated_user["plan"] == "pro"
        assert updated_user["tries_remaining"] == 100
    
    def test_checkout_invalid_plan(self, api_client):
        """Test checkout with invalid plan"""
        # Create user
        user_payload = {
            "name": "TEST_Invalid_Plan_User",
            "email": f"TEST_invalid_{os.urandom(4).hex()}@glimmer.test",
            "avatar": ""
        }
        user_response = api_client.post(f"{BASE_URL}/api/auth/google", json=user_payload)
        user_id = user_response.json()["id"]
        
        # Checkout with invalid plan
        checkout_payload = {
            "user_id": user_id,
            "plan": "invalid_plan",
            "currency": "USD"
        }
        response = api_client.post(f"{BASE_URL}/api/checkout", json=checkout_payload)
        assert response.status_code == 200
        data = response.json()
        assert "error" in data
