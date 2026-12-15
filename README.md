# Patient Admission Management App

A web application for hospital staff to manage admitted patients and their admission details.
Staff can add, view, filter, search, edit, discharge, and delete patient records.

## Tech Stack

- **Frontend:** React.js with Vite, JavaScript, and plain CSS
- **Backend:** Python, FastAPI, and SQLAlchemy
- **Database:** PostgreSQL (Neon) in production and SQLite for local development

## Features

1. Add a patient
2. View a list of all patients
3. Filter by ward, department, and doctor
4. Search patients by name
5. Edit a patient
6. Delete a patient with confirmation
7. Mark a patient as discharged
8. Responsive layout for mobile, tablet, and desktop

## Validation Rules

The frontend and backend both validate these fields:

- **Name:** Required and limited to letters with single spaces between words
- **Age:** Required, a whole number, and between 0 and 120
- **Gender:** Required and must be Male, Female, or Other
- **Ward:** Required and must be from the fixed ward list
- **Department:** Required and must be from the fixed department list
- **Doctor:** Required and must be from the fixed doctor list
- **Admission Date:** Required and cannot be later than the local current date
- **Status:** Must be Admitted or Discharged

## Project Structure

```text
patient-admission-app/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── constants.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PatientForm.jsx
│   │   │   ├── Filters.jsx
│   │   │   ├── PatientList.jsx
│   │   │   └── ConfirmDialog.jsx
│   │   ├── api.js
│   │   ├── validation.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Run Locally

### Prerequisites

- Python 3
- Node.js and npm

### Backend (Windows)

From the project root:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

The backend runs at `http://localhost:8000`.

### Frontend

Open a second terminal from the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

API documentation is available at `http://localhost:8000/docs`.

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLAlchemy database connection URL; SQLite locally or PostgreSQL in production |
| `FRONTEND_URL` | Allowed frontend origin for CORS |
| `VITE_API_URL` | Backend API base URL used by the React frontend |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/options` | Get fixed patient options |
| GET | `/api/patients` | List patients; supports ward, department, doctor, and search filters |
| POST | `/api/patients` | Create a patient |
| PUT | `/api/patients/{id}` | Update all patient fields |
| DELETE | `/api/patients/{id}` | Delete a patient |
| PATCH | `/api/patients/{id}/discharge` | Mark a patient as discharged |

## Live Demo

- Frontend: <ADD LINK>
- Backend API: <ADD LINK>/docs

## Screenshots

Add the screenshots in `docs/screenshots/`.

- Desktop: `docs/screenshots/desktop.png`
- Tablet: `docs/screenshots/tablet.png`
- Mobile: `docs/screenshots/mobile.png`
- Validation Error: `docs/screenshots/validation-error.png`
- Filters: `docs/screenshots/filters.png`

## Free Backend Hosting

The free backend may take up to a minute to wake up on the first request.
