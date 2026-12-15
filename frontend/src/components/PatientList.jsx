function PatientList({ patients, onEdit, onDelete, onDischarge }) {
  if (patients.length === 0) {
    return <p className="no-patients">No patients found</p>
  }

  return (
    <div className="table-wrapper">
      <table className="patient-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Ward</th>
            <th>Department</th>
            <th>Doctor</th>
            <th>Admission Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr key={patient.id}>
              <td data-label="Name">{patient.name}</td>
              <td data-label="Age">{patient.age}</td>
              <td data-label="Gender">{patient.gender}</td>
              <td data-label="Ward">{patient.ward}</td>
              <td data-label="Department">{patient.department}</td>
              <td data-label="Doctor">{patient.doctor}</td>
              <td data-label="Admission Date">{patient.admission_date}</td>
              <td data-label="Status">
                <span className={`status-badge ${patient.status === 'Admitted' ? 'status-admitted' : 'status-discharged'}`}>
                  {patient.status}
                </span>
              </td>
              <td data-label="Actions" className="action-cell">
                <button type="button" className="edit-button" onClick={() => onEdit(patient)}>Edit</button>
                <button type="button" className="delete-button" onClick={() => onDelete(patient)}>Delete</button>
                {patient.status === 'Admitted' && (
                  <button type="button" className="discharge-button" onClick={() => onDischarge(patient)}>
                    Mark Discharged
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default PatientList
