
import cadquery as cq
import math

# Shaft dimensions in millimetres
diameter = 25
length = 200
radius = diameter / 2

# Generate parametric shaft
shaft = (
    cq.Workplane("XY")
    .circle(radius)
    .extrude(length)
)

# Engineering calculation
volume = math.pi * radius**2 * length

# Export CAD files
cq.exporters.export(shaft, "shaft.step")
cq.exporters.export(shaft, "shaft.stl")

print("Shaft generated successfully!")
print(f"Diameter: {diameter} mm")
print(f"Length: {length} mm")
print(f"Volume: {volume:.2f} mm³")
