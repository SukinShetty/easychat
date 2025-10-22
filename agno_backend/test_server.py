"""
Test server to verify basic functionality
"""
from fastapi import FastAPI
import uvicorn

app = FastAPI(title="Test Server")

@app.get("/health")
async def health():
    return {"status": "healthy", "message": "Test server is running"}

@app.get("/test")
async def test():
    return {"message": "Basic test endpoint working"}

if __name__ == "__main__":
    print("Starting test server...")
    uvicorn.run("test_server:app", host="0.0.0.0", port=8000, reload=False)