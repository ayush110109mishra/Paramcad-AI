 
from fastapi import FastAPI
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
import cadquery as cq
import math
import os
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ParamCAD AI",
    description="AI-powered Parametric CAD Assistant",
    version="1.0.0"
)

# connecting frontend and backend using CORS middleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Output directory
OUTPUT_DIR = "outputs"
os.makedirs(OUTPUT_DIR, exist_ok=True)


# Input model
class ShaftInput(BaseModel):
    diameter_mm: float = Field(gt=0, le=500)
    length_mm: float = Field(gt=0, le=2000)


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to ParamCAD AI!",
        "status": "Backend is running"
    }


# Generate shaft
@app.post("/generate-shaft")
def generate_shaft(data: ShaftInput):

    diameter = data.diameter_mm
    length = data.length_mm
    radius = diameter / 2

    # Generate 3D geometry
    shaft = (
        cq.Workplane("XY")
        .circle(radius)
        .extrude(length)
    )

    # Calculate volume
    volume = math.pi * radius**2 * length

    # Export CAD files
    step_path = os.path.join(OUTPUT_DIR, "shaft.step")
    stl_path = os.path.join(OUTPUT_DIR, "shaft.stl")

    cq.exporters.export(shaft, step_path)
    cq.exporters.export(shaft, stl_path)

    return {
        "message": "Shaft generated successfully!",
        "dimensions": {
            "diameter_mm": diameter,
            "length_mm": length,
            "radius_mm": radius
        },
        "volume_mm3": round(volume, 2),
        "files": {
            "step": "/download/step",
            "stl": "/download/stl"
        }
    }


# Download STEP file
@app.get("/download/step")
def download_step():
    return FileResponse(
        os.path.join(OUTPUT_DIR, "shaft.step"),
        filename="shaft.step"
    )


# Download STL file
@app.get("/download/stl")
def download_stl():
    return FileResponse(
        os.path.join(OUTPUT_DIR, "shaft.stl"),
        filename="shaft.stl"
    )

