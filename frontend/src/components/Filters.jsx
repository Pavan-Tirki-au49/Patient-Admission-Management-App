function Filters({ filters, search, options = {}, onFilterChange, onSearchChange, onClear }) {
  return (
    <div className="filters">
      <input
        className="search-input"
        type="text"
        placeholder="Search by patient name"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <select
        aria-label="Ward"
        value={filters.ward}
        onChange={(event) => onFilterChange('ward', event.target.value)}
      >
        <option value="">All Wards</option>
        {(options.wards || []).map((ward) => (
          <option key={ward} value={ward}>{ward}</option>
        ))}
      </select>

      <select
        aria-label="Department"
        value={filters.department}
        onChange={(event) => onFilterChange('department', event.target.value)}
      >
        <option value="">All Departments</option>
        {(options.departments || []).map((department) => (
          <option key={department} value={department}>{department}</option>
        ))}
      </select>

      <select
        aria-label="Doctor"
        value={filters.doctor}
        onChange={(event) => onFilterChange('doctor', event.target.value)}
      >
        <option value="">All Doctors</option>
        {(options.doctors || []).map((doctor) => (
          <option key={doctor} value={doctor}>{doctor}</option>
        ))}
      </select>

      <button type="button" className="clear-button" onClick={onClear}>
        Clear filters
      </button>
    </div>
  )
}

export default Filters
