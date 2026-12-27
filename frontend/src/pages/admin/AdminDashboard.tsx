import { useEffect, useState } from 'react'
import {
  Users,
  UserCheck,
  Calendar,
  CalendarCheck,
  Building2,
  IndianRupee,
  CalendarOff,
  CheckCircle2,
  XCircle,
  Power,
  Plus,
  X,
} from 'lucide-react'
import api from '../../services/api'

interface AdminStats {
  totalDoctors: number
  totalPatients: number
  totalAppointments: number
  todayAppointments: number
  completedAppointments: number
  pendingLeaveRequests: number
  totalDepartments: number
  totalRevenue: number
}

interface DepartmentItem {
  departmentId?: number
  id?: number
  departmentName: string
  description?: string
}

interface DoctorItem {
  doctorId?: number
  id?: number
  fullName?: string
  email?: string
  departmentName?: string
  specialization?: string
  experienceYears?: number
  consultationFee?: number
  status?: string
}

interface AppointmentItem {
  appointmentId?: number
  id?: number
  patientName?: string
  doctorName?: string
  treatmentName?: string
  appointmentDate?: string
  appointmentTime?: string
  status?: string
}

interface LeaveItem {
  leaveId?: number
  id?: number
  doctorName?: string
  startDate?: string
  endDate?: string
  reason?: string
  status?: string
}

function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [departments, setDepartments] = useState<DepartmentItem[]>([])
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [leaves, setLeaves] = useState<LeaveItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<
    'doctors' | 'departments' | 'appointments' | 'leaves'
  >('doctors')
  const [busyId, setBusyId] = useState<string | null>(null)

  // Add Department modal state
  const [showDeptModal, setShowDeptModal] = useState(false)
  const [deptName, setDeptName] = useState('')
  const [deptDescription, setDeptDescription] = useState('')
  const [creatingDept, setCreatingDept] = useState(false)
  const [deptMessage, setDeptMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Add Doctor modal state
  const [showDoctorModal, setShowDoctorModal] = useState(false)
  const [docFullName, setDocFullName] = useState('')
  const [docEmail, setDocEmail] = useState('')
  const [docPassword, setDocPassword] = useState('')
  const [docPhone, setDocPhone] = useState('')
  const [docSpecialization, setDocSpecialization] = useState('')
  const [docDepartmentId, setDocDepartmentId] = useState('')
  const [docExperience, setDocExperience] = useState('0')
  const [docFee, setDocFee] = useState('500')
  const [creatingDoc, setCreatingDoc] = useState(false)
  const [docMessage, setDocMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const loadDashboard = async () => {
    try {
      const [dashRes, docRes, apptRes, leaveRes, deptRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/doctors'),
        api.get('/admin/appointments'),
        api.get('/admin/leaves'),
        api.get('/departments').catch(() => ({ data: { data: [] } })),
      ])
      setStats(dashRes.data.data)
      setDoctors(docRes.data.data || [])
      setAppointments(apptRes.data.data || [])
      setLeaves(leaveRes.data.data || [])
      const deptList = deptRes.data.data || []
      setDepartments(deptList)
      if (!docDepartmentId && deptList.length > 0) {
        const firstId = deptList[0].departmentId ?? deptList[0].id
        if (firstId) setDocDepartmentId(String(firstId))
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load admin dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const toggleDoctorStatus = async (doctor: DoctorItem) => {
    const id = doctor.doctorId ?? doctor.id
    if (!id) return
    const nextStatus = doctor.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    setBusyId(`doc-${id}`)
    try {
      await api.patch(`/admin/doctors/${id}/status`, { status: nextStatus })
      await loadDashboard()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update doctor status.')
    } finally {
      setBusyId(null)
    }
  }

  const updateLeaveStatus = async (
    leaveId: number,
    status: 'APPROVED' | 'REJECTED'
  ) => {
    setBusyId(`leave-${leaveId}`)
    try {
      await api.patch(`/admin/leaves/${leaveId}`, { status })
      await loadDashboard()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update leave request.')
    } finally {
      setBusyId(null)
    }
  }

  const openDeptModal = () => {
    setDeptName('')
    setDeptDescription('')
    setDeptMessage(null)
    setShowDeptModal(true)
  }

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (deptName.trim().length < 2) {
      setDeptMessage({
        type: 'error',
        text: 'Department name must be at least 2 characters.',
      })
      return
    }

    setCreatingDept(true)
    setDeptMessage(null)
    try {
      await api.post('/admin/departments', {
        departmentName: deptName.trim(),
        description: deptDescription.trim(),
      })
      setDeptMessage({
        type: 'success',
        text: 'Department created successfully!',
      })
      await loadDashboard()
      setTimeout(() => {
        setShowDeptModal(false)
        setDeptMessage(null)
      }, 900)
    } catch (err: any) {
      setDeptMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create department.',
      })
    } finally {
      setCreatingDept(false)
    }
  }

  const openDoctorModal = () => {
    setDocFullName('')
    setDocEmail('')
    setDocPassword('')
    setDocPhone('')
    setDocSpecialization('')
    setDocExperience('0')
    setDocFee('500')
    if (departments.length > 0) {
      const firstId = departments[0].departmentId ?? departments[0].id
      setDocDepartmentId(firstId ? String(firstId) : '')
    }
    setDocMessage(null)
    setShowDoctorModal(true)
  }

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[0-9]{10}$/.test(docPhone.trim())) {
      setDocMessage({
        type: 'error',
        text: 'Phone number must be exactly 10 digits.',
      })
      return
    }
    if (docPassword.length < 8) {
      setDocMessage({
        type: 'error',
        text: 'Password must be at least 8 characters.',
      })
      return
    }
    if (!docDepartmentId) {
      setDocMessage({
        type: 'error',
        text: 'Please select a department.',
      })
      return
    }

    setCreatingDoc(true)
    setDocMessage(null)
    try {
      await api.post('/admin/doctors', {
        fullName: docFullName.trim(),
        email: docEmail.trim(),
        password: docPassword,
        phone: docPhone.trim(),
        specialization: docSpecialization.trim(),
        departmentId: Number(docDepartmentId),
        experienceYears: Number(docExperience),
        consultationFee: Number(docFee),
      })
      setDocMessage({
        type: 'success',
        text: 'Doctor created successfully!',
      })
      await loadDashboard()
      setTimeout(() => {
        setShowDoctorModal(false)
        setDocMessage(null)
      }, 900)
    } catch (err: any) {
      setDocMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create doctor.',
      })
    } finally {
      setCreatingDoc(false)
    }
  }

  const statCards = [
    {
      label: 'Total Doctors',
      value: stats?.totalDoctors ?? 0,
      icon: UserCheck,
      color: 'text-blue-700 bg-blue-50',
    },
    {
      label: 'Total Patients',
      value: stats?.totalPatients ?? 0,
      icon: Users,
      color: 'text-purple-700 bg-purple-50',
    },
    {
      label: 'Total Appointments',
      value: stats?.totalAppointments ?? 0,
      icon: Calendar,
      color: 'text-indigo-700 bg-indigo-50',
    },
    {
      label: "Today's Appointments",
      value: stats?.todayAppointments ?? 0,
      icon: CalendarCheck,
      color: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Completed',
      value: stats?.completedAppointments ?? 0,
      icon: CheckCircle2,
      color: 'text-green-700 bg-green-50',
    },
    {
      label: 'Pending Leaves',
      value: stats?.pendingLeaveRequests ?? 0,
      icon: CalendarOff,
      color: 'text-rose-700 bg-rose-50',
    },
    {
      label: 'Departments',
      value: stats?.totalDepartments ?? 0,
      icon: Building2,
      color: 'text-slate-700 bg-slate-100',
    },
    {
      label: 'Total Revenue',
      value: `₹${stats?.totalRevenue ?? 0}`,
      icon: IndianRupee,
      color: 'text-emerald-700 bg-emerald-50',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-blue-700">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-slate-600">
              Hospital-wide overview, doctor management, departments,
              appointments, and leave approvals.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openDeptModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Department
            </button>
            <button
              onClick={openDoctorModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Doctor
            </button>
          </div>
        </div>

        {loading && (
          <div className="text-sm text-slate-500">
            Loading admin dashboard...
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((card) => {
                const Icon = card.icon
                return (
                  <div
                    key={card.label}
                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-slate-500">
                        {card.label}
                      </span>
                      <div className={`p-2 rounded-lg ${card.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">
                      {card.value}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 border-b border-slate-200 overflow-x-auto">
              {(
                ['doctors', 'departments', 'appointments', 'leaves'] as const
              ).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab === 'leaves'
                    ? `Leave Requests (${leaves.length})`
                    : tab === 'doctors'
                    ? `Doctors (${doctors.length})`
                    : tab === 'departments'
                    ? `Departments (${departments.length})`
                    : `Appointments (${appointments.length})`}
                </button>
              ))}
            </div>

            {/* Doctors Tab */}
            {activeTab === 'doctors' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-medium">Doctor</th>
                      <th className="px-5 py-3 font-medium">Department</th>
                      <th className="px-5 py-3 font-medium">Specialization</th>
                      <th className="px-5 py-3 font-medium">Fee</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {doctors.map((doc, idx) => {
                      const id = doc.doctorId ?? doc.id
                      const isActive = doc.status === 'ACTIVE'
                      return (
                        <tr key={id ?? idx}>
                          <td className="px-5 py-3">
                            <div className="font-medium text-slate-900">
                              {doc.fullName || `Doctor #${id}`}
                            </div>
                            {doc.email && (
                              <div className="text-xs text-slate-500">
                                {doc.email}
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {doc.departmentName || '—'}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {doc.specialization || '—'}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {doc.consultationFee != null
                              ? `₹${doc.consultationFee}`
                              : '—'}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                isActive
                                  ? 'bg-green-50 text-green-700'
                                  : 'bg-red-50 text-red-700'
                              }`}
                            >
                              {doc.status || 'UNKNOWN'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              disabled={busyId === `doc-${id}`}
                              onClick={() => toggleDoctorStatus(doc)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg disabled:opacity-50 cursor-pointer ${
                                isActive
                                  ? 'text-red-600 bg-red-50 hover:bg-red-100'
                                  : 'text-green-700 bg-green-50 hover:bg-green-100'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                              {isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Departments Tab */}
            {activeTab === 'departments' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-medium">ID</th>
                      <th className="px-5 py-3 font-medium">Department Name</th>
                      <th className="px-5 py-3 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {departments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-5 py-6 text-center text-slate-500"
                        >
                          No departments found.
                        </td>
                      </tr>
                    ) : (
                      departments.map((dept, idx) => (
                        <tr key={dept.departmentId ?? dept.id ?? idx}>
                          <td className="px-5 py-3 text-slate-500">
                            {dept.departmentId ?? dept.id ?? '—'}
                          </td>
                          <td className="px-5 py-3 font-medium text-slate-900">
                            {dept.departmentName}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {dept.description || '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Appointments Tab */}
            {activeTab === 'appointments' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-medium">Patient</th>
                      <th className="px-5 py-3 font-medium">Doctor</th>
                      <th className="px-5 py-3 font-medium">Treatment</th>
                      <th className="px-5 py-3 font-medium">Date</th>
                      <th className="px-5 py-3 font-medium">Time</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-6 text-center text-slate-500"
                        >
                          No appointments found.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appt, idx) => (
                        <tr key={appt.appointmentId ?? appt.id ?? idx}>
                          <td className="px-5 py-3 font-medium text-slate-900">
                            {appt.patientName || '—'}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {appt.doctorName || '—'}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {appt.treatmentName || '—'}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {appt.appointmentDate || '—'}
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {appt.appointmentTime || '—'}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                appt.status === 'COMPLETED'
                                  ? 'bg-green-50 text-green-700'
                                  : appt.status === 'CANCELLED' ||
                                    appt.status === 'NO_SHOW'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-blue-50 text-blue-700'
                              }`}
                            >
                              {appt.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Leave Requests Tab */}
            {activeTab === 'leaves' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-medium">Doctor</th>
                      <th className="px-5 py-3 font-medium">From</th>
                      <th className="px-5 py-3 font-medium">To</th>
                      <th className="px-5 py-3 font-medium">Reason</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaves.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-6 text-center text-slate-500"
                        >
                          No leave requests yet.
                        </td>
                      </tr>
                    ) : (
                      leaves.map((leave, idx) => {
                        const id = leave.leaveId ?? leave.id
                        const isPending = leave.status === 'PENDING'
                        return (
                          <tr key={id ?? idx}>
                            <td className="px-5 py-3 font-medium text-slate-900">
                              {leave.doctorName || '—'}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {leave.startDate || '—'}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {leave.endDate || '—'}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {leave.reason || '—'}
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                  leave.status === 'APPROVED'
                                    ? 'bg-green-50 text-green-700'
                                    : leave.status === 'REJECTED'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {leave.status}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right">
                              {isPending && id ? (
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    disabled={busyId === `leave-${id}`}
                                    onClick={() =>
                                      updateLeaveStatus(id, 'APPROVED')
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-50 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Approve
                                  </button>
                                  <button
                                    disabled={busyId === `leave-${id}`}
                                    onClick={() =>
                                      updateLeaveStatus(id, 'REJECTED')
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-50 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">
                                  Reviewed
                                </span>
                              )}
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Department Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Add Department
                </h3>
                <p className="text-sm text-slate-500">
                  Create a new hospital department.
                </p>
              </div>
              <button
                onClick={() => setShowDeptModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDepartment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Department Name
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g., Neurology"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={deptDescription}
                  onChange={(e) => setDeptDescription(e.target.value)}
                  placeholder="Brief description of the department..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {deptMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs ${
                    deptMessage.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {deptMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeptModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingDept}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {creatingDept ? 'Creating...' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Doctor Modal */}
      {showDoctorModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Add Doctor</h3>
                <p className="text-sm text-slate-500">
                  Onboard a new doctor account.
                </p>
              </div>
              <button
                onClick={() => setShowDoctorModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDoctor} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={docFullName}
                    onChange={(e) => setDocFullName(e.target.value)}
                    placeholder="Dr. Priya Nair"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Phone (10 digits)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={docPhone}
                    onChange={(e) => setDocPhone(e.target.value)}
                    placeholder="9876543210"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={docEmail}
                    onChange={(e) => setDocEmail(e.target.value)}
                    placeholder="dr.nair@medisync.com"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Password (min 8 chars)
                  </label>
                  <input
                    type="password"
                    minLength={8}
                    maxLength={72}
                    value={docPassword}
                    onChange={(e) => setDocPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    value={docDepartmentId}
                    onChange={(e) => setDocDepartmentId(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {departments.map((d) => {
                      const id = d.departmentId ?? d.id
                      return (
                        <option key={id} value={id}>
                          {d.departmentName}
                        </option>
                      )
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={docSpecialization}
                    onChange={(e) => setDocSpecialization(e.target.value)}
                    placeholder="Neurologist"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Experience (years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={70}
                    value={docExperience}
                    onChange={(e) => setDocExperience(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Consultation Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={docFee}
                    onChange={(e) => setDocFee(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {docMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs ${
                    docMessage.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {docMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDoctorModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingDoc}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {creatingDoc ? 'Creating...' : 'Create Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard