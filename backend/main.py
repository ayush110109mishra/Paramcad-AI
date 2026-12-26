from pathlib import Path
import math

import cadquery as cq
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

app = FastAPI(
    title="ParamCAD AI",
    description="AI-powered Parametric CAD Assistant",
    version="1.0.1",
)

# Vite may be opened using either hostname. Both are different browser origins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "outputs"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


class ShaftInput(BaseModel):
    diameter_mm: float = Field(gt=0, le=500)
    length_mm: float = Field(gt=0, le=2000)


@app.get("/")
def home():
    return {
        "message": "Welcome to ParamCAD AI!",
        "status": "Backend is running",
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": "ParamCAD AI"}


@app.post("/generate-shaft")
def generate_shaft(data: ShaftInput):
    radius = data.diameter_mm / 2

    try:
        shaft = cq.Workplane("XY").circle(radius).extrude(data.length_mm)
        volume = math.pi * radius**2 * data.length_mm

        step_path = OUTPUT_DIR / "shaft.step"
        stl_path = OUTPUT_DIR / "shaft.stl"

        cq.exporters.export(shaft, str(step_path))
        cq.exporters.export(shaft, str(stl_path))
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"CAD generation failed: {exc}",
        ) from exc

    return {
        "message": "Shaft generated successfully!",
        "dimensions": {
            "diameter_mm": data.diameter_mm,
            "length_mm": data.length_mm,
            "radius_mm": radius,
        },
        "volume_mm3": round(volume, 2),
        "files": {
            "step": "/download/step",
            "stl": "/download/stl",
        },
    }


def get_export_file(filename: str) -> FileResponse:
    file_path = OUTPUT_DIR / filename
    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="CAD file not found. Generate the shaft before downloading.",
        )
    return FileResponse(file_path, filename=filename)


@app.get("/download/step")
def download_step():
    return get_export_file("shaft.step")


@app.get("/download/stl")
def download_stl():
    return get_export_file("shaft.stl")

