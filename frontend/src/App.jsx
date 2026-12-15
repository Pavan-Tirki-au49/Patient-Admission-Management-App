import { useEffect, useState } from 'react'
import {
  createPatient,
  deletePatient,
  dischargePatient,
  getOptions,
  getPatients,
  updatePatient,
} from './api.js'
import Filters from './components/Filters.jsx'
import PatientList from './components/PatientList.jsx'
import PatientForm from './components/PatientForm.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'

const emptyFilters = { ward: '', department: '', doctor: '' }

function App() {
  const [filters, setFilters] = useState(emptyFilters)
  const [search, setSearch] = useState('')
  const [patients, setPatients] = useState([])
  const [options, setOptions] = useState({})
  const [modal, setModal] = useState('closed')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientToDelete, setPatientToDelete] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadPatients(currentFilters = filters, currentSearch = search) {
    setLoading(true)
    setError('')
    try {
      const data = await getPatients({ ...currentFilters, search: currentSearch })
      setPatients(data)
    } catch (apiError) {
      setError(apiError.message || 'Unable to load patients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadInitialData() {
      setLoading(true)
      setError('')
      try {
        const [optionData, patientData] = await Promise.all([
          getOptions(),
          getPatients(emptyFilters),
        ])
        setOptions(optionData)
        setPatients(patientData)
      } catch (apiError) {
        setError(apiError.message || 'Unable to load data')
      } finally {
        setLoading(false)
      }
    }

    loadInitialData()
  }, [])

  useEffect(() => {
    if (Object.keys(options).length === 0) return

    loadPatients(filters, search)
  }, [filters, search])

  function handleFilterChange(field, value) {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  function clearFilters() {
    setFilters(emptyFilters)
    setSearch('')
  }

  function openAddModal() {
    setSelectedPatient(null)
    setModal('add')
  }

  function openEditModal(patient) {
    setSelectedPatient(patient)
    setModal('edit')
  }

  async function refreshAfterChange() {
    setModal('closed')
    setSelectedPatient(null)
    await loadPatients(filters, search)
  }

  async function confirmDelete() {
    if (!patientToDelete) return

    try {
      await deletePatient(patientToDelete.id)
      setPatientToDelete(null)
      await loadPatients(filters, search)
    } catch (apiError) {
      setError(apiError.message || 'Unable to delete patient')
      setPatientToDelete(null)
    }
  }

  async function handleDischarge(patient) {
    try {
      await dischargePatient(patient.id)
      await loadPatients(filters, search)
    } catch (apiError) {
      setError(apiError.message || 'Unable to discharge patient')
    }
  }

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>Patient Admission Management</h1>
        <button type="button" className="add-button" onClick={openAddModal}>
          Add Patient
        </button>
      </header>

      {error && <p className="api-error">{error}</p>}
      {loading && <p className="loading">Loading...</p>}

      <Filters
        filters={filters}
        search={search}
        options={options}
        onFilterChange={handleFilterChange}
        onSearchChange={setSearch}
        onClear={clearFilters}
      />

      <PatientList
        patients={patients}
        onEdit={openEditModal}
        onDelete={setPatientToDelete}
        onDischarge={handleDischarge}
      />

      {modal !== 'closed' && (
        <PatientForm
          mode={modal}
          patient={selectedPatient}
          options={options}
          createPatient={createPatient}
          updatePatient={updatePatient}
          onSaved={refreshAfterChange}
          onCancel={() => {
            setModal('closed')
            setSelectedPatient(null)
          }}
        />
      )}

      <ConfirmDialog
        patient={patientToDelete}
        onCancel={() => setPatientToDelete(null)}
        onConfirm={confirmDelete}
      />
    </main>
  )
}

export default App
