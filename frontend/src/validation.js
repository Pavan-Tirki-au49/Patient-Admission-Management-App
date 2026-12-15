export function getTodayString() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function validatePatient(values) {
  const errors = {}

  const name = String(values.name ?? '').trim()
  if (!name) {
    errors.name = 'Name is required'
  } else if (!/^[A-Za-z]+( [A-Za-z]+)*$/.test(name)) {
    errors.name = 'Name must contain letters only (no numbers or special characters)'
  }

  const ageText = String(values.age ?? '').trim()
  if (!ageText) {
    errors.age = 'Age is required'
  } else {
    if (!/^[-+]?\d+(\.\d+)?$/.test(ageText)) {
      errors.age = 'Age must be a number'
    } else {
      const ageNumber = Number(ageText)
      if (!Number.isFinite(ageNumber) || !Number.isInteger(ageNumber)) {
        errors.age = 'Age must be a whole number'
      } else if (ageNumber < 0 || ageNumber > 120) {
        errors.age = 'Age must be between 0 and 120'
      }
    }
  }

  if (!values.gender) errors.gender = 'Gender is required'
  if (!values.ward) errors.ward = 'Ward is required'
  if (!values.department) errors.department = 'Department is required'
  if (!values.doctor) errors.doctor = 'Doctor is required'

  if (!values.admission_date) {
    errors.admission_date = 'Admission date is required'
  } else if (values.admission_date > getTodayString()) {
    errors.admission_date = 'Admission date cannot be in the future'
  }

  if (values.status !== 'Admitted' && values.status !== 'Discharged') {
    errors.status = 'Status must be Admitted or Discharged'
  }

  return errors
}
