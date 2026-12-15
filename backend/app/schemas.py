import re
import math
from datetime import date, datetime, timedelta, timezone
from typing import Any

from pydantic import BaseModel, ConfigDict, field_validator

from .constants import DEPARTMENTS, DOCTORS, GENDERS, STATUSES, WARDS


IST = timezone(timedelta(hours=5, minutes=30))
NAME_PATTERN = re.compile(r"^[A-Za-z]+(?: [A-Za-z]+)*$")
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")


class PatientInput(BaseModel):
    name: Any = None
    age: Any = None
    gender: Any = None
    ward: Any = None
    department: Any = None
    doctor: Any = None
    admission_date: Any = None
    status: Any = "Admitted"

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value):
        if value is None:
            raise ValueError("Name is required")
        if not isinstance(value, str):
            raise ValueError("Name must contain letters only (no numbers or special characters)")

        name = value.strip()
        if not name:
            raise ValueError("Name is required")
        if not NAME_PATTERN.fullmatch(name):
            raise ValueError("Name must contain letters only (no numbers or special characters)")
        return name

    @field_validator("age", mode="before")
    @classmethod
    def validate_age(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Age is required")

        if isinstance(value, bool):
            raise ValueError("Age must be a number")

        if isinstance(value, float):
            if not math.isfinite(value):
                raise ValueError("Age must be a number")
            if not value.is_integer():
                raise ValueError("Age must be a whole number")
            age = int(value)

            if age < 0 or age > 120:
                raise ValueError("Age must be between 0 and 120")
            return age

        try:
            age = int(value)
        except (TypeError, ValueError, OverflowError):
            if isinstance(value, str):
                try:
                    decimal_value = float(value)
                except (TypeError, ValueError, OverflowError):
                    raise ValueError("Age must be a number")
                if not math.isfinite(decimal_value):
                    raise ValueError("Age must be a number")
                if not decimal_value.is_integer():
                    raise ValueError("Age must be a whole number")
                age = int(decimal_value)
            else:
                raise ValueError("Age must be a number")

        if age < 0 or age > 120:
            raise ValueError("Age must be between 0 and 120")
        return age

    @field_validator("gender", mode="before")
    @classmethod
    def validate_gender(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Gender is required")
        if value not in GENDERS:
            raise ValueError("Gender must be one of: " + ", ".join(GENDERS))
        return value

    @field_validator("ward", mode="before")
    @classmethod
    def validate_ward(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Ward is required")
        if value not in WARDS:
            raise ValueError("Ward must be one of: " + ", ".join(WARDS))
        return value

    @field_validator("department", mode="before")
    @classmethod
    def validate_department(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Department is required")
        if value not in DEPARTMENTS:
            raise ValueError("Department must be one of: " + ", ".join(DEPARTMENTS))
        return value

    @field_validator("doctor", mode="before")
    @classmethod
    def validate_doctor(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Doctor is required")
        if value not in DOCTORS:
            raise ValueError("Doctor must be one of: " + ", ".join(DOCTORS))
        return value

    @field_validator("admission_date", mode="before")
    @classmethod
    def validate_admission_date(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Admission date is required")

        if isinstance(value, datetime):
            parsed_date = value.date()
        elif isinstance(value, date):
            parsed_date = value
        elif isinstance(value, str):
            if not DATE_PATTERN.fullmatch(value):
                raise ValueError("Admission date must be a valid date (YYYY-MM-DD)")
            try:
                parsed_date = date.fromisoformat(value)
            except ValueError:
                raise ValueError("Admission date must be a valid date (YYYY-MM-DD)")
        else:
            raise ValueError("Admission date must be a valid date (YYYY-MM-DD)")

        today = datetime.now(IST).date()
        if parsed_date > today:
            raise ValueError("Admission date cannot be in the future")
        return parsed_date

    @field_validator("status", mode="before")
    @classmethod
    def validate_status(cls, value):
        if value not in STATUSES:
            raise ValueError("Status must be Admitted or Discharged")
        return value


class PatientOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    age: int
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: str
    status: str

    @field_validator("admission_date", mode="before")
    @classmethod
    def serialize_admission_date(cls, value):
        if isinstance(value, date):
            return value.strftime("%Y-%m-%d")
        return value
