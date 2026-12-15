import { useState } from 'react'
import { getTodayString, validatePatient } from '../validation.js'

function PatientForm({
  mode = 'add',
  patient,
  options = {},
  createPatient,
  updatePatient,
  onSaved,
  onCancel,
}) {
  const [values, setValues] = useState(() => ({
    name: patient?.name || '',
    age: patient?.age ?? '',
    gender: patient?.gender || '',
    ward: patient?.ward || '',
    department: patient?.department || '',
    doctor: patient?.doctor || '',
    admission_date: patient?.admission_date || '',
    status: patient?.status || 'Admitted',
  }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [topError, setTopError] = useState('')
  const [saving, setSaving] = useState(false)

  const isEdit = mode === 'edit'
  const genders = options.genders || []
  const wards = options.wards || []
  const departments = options.departments || []
  const doctors = options.doctors || []
  const statuses = options.statuses || ['Admitted', 'Discharged']

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setTopError('')

    const errors = validatePatient(values)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setSaving(true)

    const patientData = {
      ...values,
      name: values.name.trim(),
      age: Number(values.age),
    }

    try {
      const savedPatient = isEdit
        ? await updatePatient(patient.id, patientData)
        : await createPatient(patientData)

      if (onSaved) onSaved(savedPatient)
    } catch (error) {
      if (error.errors && Object.keys(error.errors).length > 0) {
        setFieldErrors(error.errors)
      } else {
        setTopError(error.message || 'Unable to save patient')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-dialog" role="dialog" aria-modal="true">
        <h2>{isEdit ? 'Edit Patient' : 'Add Patient'}</h2>

        {topError && <p className="form-error-top">{topError}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" type="text" value={values.name} onChange={handleChange} />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="age">Age</label>
            <input id="age" name="age" type="number" min="0" max="120" value={values.age} onChange={handleChange} />
            {fieldErrors.age && <span className="field-error">{fieldErrors.age}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="gender">Gender</label>
            <select id="gender" name="gender" value={values.gender} onChange={handleChange}>
              <option value="">Select Gender</option>
              {genders.map((gender) => <option key={gender} value={gender}>{gender}</option>)}
            </select>
            {fieldErrors.gender && <span className="field-error">{fieldErrors.gender}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="ward">Ward</label>
            <select id="ward" name="ward" value={values.ward} onChange={handleChange}>
              <option value="">Select Ward</option>
              {wards.map((ward) => <option key={ward} value={ward}>{ward}</option>)}
            </select>
            {fieldErrors.ward && <span className="field-error">{fieldErrors.ward}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="department">Department</label>
            <select id="department" name="department" value={values.department} onChange={handleChange}>
              <option value="">Select Department</option>
              {departments.map((department) => <option key={department} value={department}>{department}</option>)}
            </select>
            {fieldErrors.department && <span className="field-error">{fieldErrors.department}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="doctor">Doctor</label>
            <select id="doctor" name="doctor" value={values.doctor} onChange={handleChange}>
              <option value="">Select Doctor</option>
              {doctors.map((doctor) => <option key={doctor} value={doctor}>{doctor}</option>)}
            </select>
            {fieldErrors.doctor && <span className="field-error">{fieldErrors.doctor}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="admission_date">Admission Date</label>
            <input
              id="admission_date"
              name="admission_date"
              type="date"
              max={getTodayString()}
              value={values.admission_date}
              onChange={handleChange}
            />
            {fieldErrors.admission_date && <span className="field-error">{fieldErrors.admission_date}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={values.status} onChange={handleChange}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            {fieldErrors.status && <span className="field-error">{fieldErrors.status}</span>}
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PatientForm
