#!/usr/bin/env python3
"""
ML Pipeline Architect Backend API Test Suite
Tests all backend endpoints for the ML Pipeline Architect application.
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class MLPipelineAPITester:
    def __init__(self, base_url: str = "https://a2709951-35df-4afc-a5a4-ab3a4f9ab41c.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.demo_user_token = None
        self.guest_user_token = None
        self.test_pipeline_id = None

    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}: PASSED")
        else:
            print(f"❌ {name}: FAILED - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "response_data": response_data
        })

    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    token: Optional[str] = None, expected_status: int = 200) -> tuple[bool, Any]:
        """Make HTTP request and return success status and response data"""
        url = f"{self.base_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'
        elif self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, f"Unsupported method: {method}"

            success = response.status_code == expected_status
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text}

            return success, response_data

        except requests.exceptions.RequestException as e:
            return False, f"Request error: {str(e)}"

    def test_health_check(self):
        """Test health endpoint"""
        success, data = self.make_request('GET', '/api/health')
        self.log_test("Health Check", success and data.get('status') == 'ok', 
                     "" if success else str(data), data)

    def test_demo_user_login(self):
        """Test login with demo credentials"""
        success, data = self.make_request('POST', '/api/auth/login', {
            'email': 'demo@mlpipeline.dev',
            'password': 'demo1234'
        })
        
        if success and 'token' in data:
            self.demo_user_token = data['token']
            self.log_test("Demo User Login", True, f"User: {data.get('user', {}).get('name', 'Unknown')}", data)
        else:
            self.log_test("Demo User Login", False, str(data), data)

    def test_guest_login(self):
        """Test guest login functionality"""
        success, data = self.make_request('POST', '/api/auth/guest')
        
        if success and 'token' in data:
            self.guest_user_token = data['token']
            user_info = data.get('user', {})
            self.log_test("Guest Login", True, 
                         f"Guest user created: {user_info.get('name', 'Unknown')}", data)
        else:
            self.log_test("Guest Login", False, str(data), data)

    def test_user_registration(self):
        """Test new user registration"""
        timestamp = datetime.now().strftime("%H%M%S")
        test_email = f"test_user_{timestamp}@test.com"
        
        success, data = self.make_request('POST', '/api/auth/register', {
            'email': test_email,
            'password': 'TestPass123!',
            'name': f'Test User {timestamp}'
        })
        
        if success and 'token' in data:
            self.token = data['token']
            self.user_id = data.get('user', {}).get('id')
            self.log_test("User Registration", True, f"User created: {test_email}", data)
        else:
            self.log_test("User Registration", False, str(data), data)

    def test_auth_me(self):
        """Test getting current user info"""
        if not self.token:
            self.log_test("Auth Me", False, "No token available")
            return
            
        success, data = self.make_request('GET', '/api/auth/me')
        self.log_test("Auth Me", success and 'id' in data, 
                     "" if success else str(data), data)

    def test_pipeline_templates(self):
        """Test getting pipeline templates"""
        success, data = self.make_request('GET', '/api/pipelines/templates')
        
        if success and isinstance(data, list):
            template_count = len(data)
            self.log_test("Pipeline Templates", True, f"Found {template_count} templates", 
                         {"template_count": template_count, "templates": [t.get('name') for t in data]})
        else:
            self.log_test("Pipeline Templates", False, str(data), data)

    def test_create_pipeline(self):
        """Test creating a new pipeline"""
        if not self.token:
            self.log_test("Create Pipeline", False, "No token available")
            return
            
        pipeline_data = {
            'name': 'Test Pipeline',
            'description': 'A test pipeline for API testing',
            'nodes': [
                {
                    'id': 'data-source-1',
                    'type': 'data_source',
                    'position': {'x': 100, 'y': 100},
                    'data': {'label': 'Data Source', 'config': {}}
                }
            ],
            'edges': []
        }
        
        success, data = self.make_request('POST', '/api/pipelines', pipeline_data)
        
        if success and 'id' in data:
            self.test_pipeline_id = data['id']
            self.log_test("Create Pipeline", True, f"Pipeline created: {data.get('name')}", data)
        else:
            self.log_test("Create Pipeline", False, str(data), data)

    def test_list_pipelines(self):
        """Test listing user pipelines"""
        if not self.token:
            self.log_test("List Pipelines", False, "No token available")
            return
            
        success, data = self.make_request('GET', '/api/pipelines')
        
        if success and isinstance(data, list):
            pipeline_count = len(data)
            self.log_test("List Pipelines", True, f"Found {pipeline_count} pipelines", 
                         {"pipeline_count": pipeline_count})
        else:
            self.log_test("List Pipelines", False, str(data), data)

    def test_get_pipeline(self):
        """Test getting a specific pipeline"""
        if not self.token or not self.test_pipeline_id:
            self.log_test("Get Pipeline", False, "No token or pipeline ID available")
            return
            
        success, data = self.make_request('GET', f'/api/pipelines/{self.test_pipeline_id}')
        self.log_test("Get Pipeline", success and 'id' in data, 
                     "" if success else str(data), data)

    def test_update_pipeline(self):
        """Test updating a pipeline"""
        if not self.token or not self.test_pipeline_id:
            self.log_test("Update Pipeline", False, "No token or pipeline ID available")
            return
            
        update_data = {
            'name': 'Updated Test Pipeline',
            'description': 'Updated description'
        }
        
        success, data = self.make_request('PUT', f'/api/pipelines/{self.test_pipeline_id}', update_data)
        self.log_test("Update Pipeline", success and data.get('name') == 'Updated Test Pipeline', 
                     "" if success else str(data), data)

    def test_analyze_pipeline(self):
        """Test pipeline analysis"""
        if not self.token or not self.test_pipeline_id:
            self.log_test("Analyze Pipeline", False, "No token or pipeline ID available")
            return
            
        success, data = self.make_request('POST', f'/api/pipelines/{self.test_pipeline_id}/analyze')
        
        if success and 'score' in data:
            score = data.get('score', 0)
            self.log_test("Analyze Pipeline", True, f"Analysis score: {score}/10", data)
        else:
            self.log_test("Analyze Pipeline", False, str(data), data)

    def test_clone_pipeline(self):
        """Test cloning a pipeline"""
        if not self.token or not self.test_pipeline_id:
            self.log_test("Clone Pipeline", False, "No token or pipeline ID available")
            return
            
        success, data = self.make_request('POST', f'/api/pipelines/{self.test_pipeline_id}/clone')
        
        if success and 'id' in data and data['id'] != self.test_pipeline_id:
            self.log_test("Clone Pipeline", True, f"Cloned pipeline: {data.get('name')}", data)
        else:
            self.log_test("Clone Pipeline", False, str(data), data)

    def test_delete_pipeline(self):
        """Test deleting a pipeline"""
        if not self.token or not self.test_pipeline_id:
            self.log_test("Delete Pipeline", False, "No token or pipeline ID available")
            return
            
        success, data = self.make_request('DELETE', f'/api/pipelines/{self.test_pipeline_id}')
        self.log_test("Delete Pipeline", success and data.get('status') == 'deleted', 
                     "" if success else str(data), data)

    def test_guest_user_pipelines(self):
        """Test that guest user gets sample pipelines"""
        if not self.guest_user_token:
            self.log_test("Guest User Pipelines", False, "No guest token available")
            return
            
        success, data = self.make_request('GET', '/api/pipelines', token=self.guest_user_token)
        
        if success and isinstance(data, list) and len(data) > 0:
            self.log_test("Guest User Pipelines", True, 
                         f"Guest has {len(data)} sample pipelines", 
                         {"pipeline_count": len(data), "pipeline_names": [p.get('name') for p in data]})
        else:
            self.log_test("Guest User Pipelines", False, str(data), data)

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting ML Pipeline Architect Backend API Tests")
        print(f"🌐 Testing API at: {self.base_url}")
        print("=" * 60)

        # Basic health check
        self.test_health_check()
        
        # Authentication tests
        self.test_demo_user_login()
        self.test_guest_login()
        self.test_user_registration()
        self.test_auth_me()
        
        # Pipeline template tests
        self.test_pipeline_templates()
        
        # Pipeline CRUD tests
        self.test_create_pipeline()
        self.test_list_pipelines()
        self.test_get_pipeline()
        self.test_update_pipeline()
        
        # Analysis tests
        self.test_analyze_pipeline()
        
        # Clone and delete tests
        self.test_clone_pipeline()
        self.test_delete_pipeline()
        
        # Guest user specific tests
        self.test_guest_user_pipelines()

        # Print summary
        print("=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("❌ Some tests failed. Check the details above.")
            return 1

    def get_test_summary(self):
        """Get test summary for reporting"""
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": self.tests_run - self.tests_passed,
            "success_rate": (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0,
            "test_results": self.test_results
        }

def main():
    """Main test execution"""
    tester = MLPipelineAPITester()
    exit_code = tester.run_all_tests()
    
    # Save detailed results for analysis
    summary = tester.get_test_summary()
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(summary, f, indent=2)
    
    return exit_code

if __name__ == "__main__":
    sys.exit(main())