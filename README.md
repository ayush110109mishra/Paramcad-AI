# ParamCAD AI

A prototype parametric CAD assistant. The current MVP generates a cylindrical shaft from diameter and length inputs, calculates its theoretical volume, and exports STEP and STL files.

## Backend setup (Windows / Miniforge)

```powershell
conda activate paramcad
conda install -c conda-forge cadquery -y
cd "C:\Users\AYUSH\OneDrive\Desktop\ParamCad AI\backend"
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Backend checks:
- http://127.0.0.1:8000/
- http://127.0.0.1:8000/health
- http://127.0.0.1:8000/docs

## Frontend setup

Open a second terminal:

```powershell
cd "C:\Users\AYUSH\OneDrive\Desktop\ParamCad AI\frontend"
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally http://localhost:5173).

## Expected integration test

Enter diameter `30` mm and length `250` mm.

Expected theoretical volume:

`176714.59 mm^3`

The API should return successful generation and provide STEP and STL download endpoints.

## Notes

- Generated files are stored in `backend/outputs`, independent of the terminal's current working directory.
- CORS permits both localhost and 127.0.0.1 Vite origins.
- This is a learning prototype, not certified engineering software.