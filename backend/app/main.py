import os
from urllib.parse import urlsplit

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from .constants import DEPARTMENTS, DOCTORS, GENDERS, STATUSES, WARDS
from .database import Base, engine, get_db
from .models import Patient
from .schemas import PatientInput, PatientOutput

# Load the frontend origin before configuring CORS.
load_dotenv()
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173").strip()
parsed_frontend = urlsplit(frontend_url)
frontend_origin = f"{parsed_frontend.scheme}://{parsed_frontend.netloc}" if parsed_frontend.scheme and parsed_frontend.netloc else "http://localhost:5173"
allowed_origins = list(dict.fromkeys([frontend_origin, "http://localhost:5173"]))


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def create_tables():
    # Create all tables the first time the database is used.
    Base.metadata.create_all(bind=engine)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = {}

    for error in exc.errors():
        location = error.get("loc", ())
        field = str(location[-1]) if location else "body"
        message = error.get("msg", "Validation failed")
        if message.startswith("Value error, "):
            message = message.replace("Value error, ", "", 1)
        if field not in errors:
            errors[field] = message

    return JSONResponse(
        status_code=422,
        content={"message": "Validation failed", "errors": errors},
    )


@app.get("/api/options")
def get_options():
    return {
        "genders": GENDERS,
        "wards": WARDS,
        "departments": DEPARTMENTS,
        "doctors": DOCTORS,
        "statuses": STATUSES,
    }


@app.get("/api/patients", response_model=list[PatientOutput])
def get_patients(
    ward: str | None = None,
    department: str | None = None,
    doctor: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Patient)

    if ward:
        query = query.filter(Patient.ward == ward)
    if department:
        query = query.filter(Patient.department == department)
    if doctor:
        query = query.filter(Patient.doctor == doctor)
    if search:
        query = query.filter(Patient.name.ilike(f"%{search}%"))

    return query.order_by(Patient.admission_date.desc(), Patient.id.desc()).all()


@app.post("/api/patients", response_model=PatientOutput, status_code=201)
def create_patient(patient_data: PatientInput, db: Session = Depends(get_db)):
    patient = Patient(**patient_data.model_dump())
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return patient


@app.put("/api/patients/{id}", response_model=PatientOutput)
def update_patient(id: int, patient_data: PatientInput, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == id).first()
    if not patient:
        return JSONResponse(status_code=404, content={"message": "Patient not found"})

    for field, value in patient_data.model_dump().items():
        setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return patient


@app.delete("/api/patients/{id}")
def delete_patient(id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == id).first()
    if not patient:
        return JSONResponse(status_code=404, content={"message": "Patient not found"})

    db.delete(patient)
    db.commit()
    return {"message": "Patient deleted"}


@app.patch("/api/patients/{id}/discharge", response_model=PatientOutput)
def discharge_patient(id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.id == id).first()
    if not patient:
        return JSONResponse(status_code=404, content={"message": "Patient not found"})
    if patient.status == "Discharged":
        return JSONResponse(status_code=400, content={"message": "Patient is already discharged"})

    patient.status = "Discharged"
    db.commit()
    db.refresh(patient)
    return patient
