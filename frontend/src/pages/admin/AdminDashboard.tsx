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
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [leaves, setLeaves] = useState<LeaveItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'doctors' | 'appointments' | 'leaves'>('doctors')
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadDashboard = async () => {
    try {
      const [dashRes, docRes, apptRes, leaveRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/doctors'),
        api.get('/admin/appointments'),
        api.get('/admin/leaves'),
      ])
      setStats(dashRes.data.data)
      setDoctors(docRes.data.data || [])
      setAppointments(apptRes.data.data || [])
      setLeaves(leaveRes.data.data || [])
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

  const updateLeaveStatus = async (leaveId: number, status: 'APPROVED' | 'REJECTED') => {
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

  const statCards = [
    { label: 'Total Doctors', value: stats?.totalDoctors ?? 0, icon: UserCheck, color: 'text-blue-700 bg-blue-50' },
    { label: 'Total Patients', value: stats?.totalPatients ?? 0, icon: Users, color: 'text-purple-700 bg-purple-50' },
    { label: 'Total Appointments', value: stats?.totalAppointments ?? 0, icon: Calendar, color: 'text-indigo-700 bg-indigo-50' },
    { label: "Today's Appointments", value: stats?.todayAppointments ?? 0, icon: CalendarCheck, color: 'text-amber-700 bg-amber-50' },
    { label: 'Completed', value: stats?.completedAppointments ?? 0, icon: CheckCircle2, color: 'text-green-700 bg-green-50' },
    { label: 'Pending Leaves', value: stats?.pendingLeaveRequests ?? 0, icon: CalendarOff, color: 'text-rose-700 bg-rose-50' },
    { label: 'Departments', value: stats?.totalDepartments ?? 0, icon: Building2, color: 'text-slate-700 bg-slate-100' },
    { label: 'Total Revenue', value: `₹${stats?.totalRevenue ?? 0}`, icon: IndianRupee, color: 'text-emerald-700 bg-emerald-50' },
  ]

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">Admin Dashboard</h1>
          <p className="mt-2 text-slate-600">
            Hospital-wide overview, doctor management, appointments, and leave approvals.
          </p>
        </div>

        {loading && <div className="text-sm text-slate-500">Loading admin dashboard...</div>}

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>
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
                      <span className="text-sm font-medium text-slate-500">{card.label}</span>
                      <div className={`p-2 rounded-lg ${card.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                  </div>
                )
              })}
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
              {(['doctors', 'appointments', 'leaves'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors cursor-pointer ${
                    activeTab === tab
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab === 'leaves'
                    ? `Leave Requests (${leaves.length})`
                    : tab === 'doctors'
                    ? `Doctors (${doctors.length})`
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
                      <th className="px-5 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {doctors.map((doc, idx) => {
                      const id = doc.doctorId ?? doc.id
                      const isActive = doc.status === 'ACTIVE'
                      return (
                        <tr key={id ?? idx}>
                          <td className="px-5 py-3">
                            <div className="font-medium text-slate-900">{doc.fullName || `Doctor #${id}`}</div>
                            {doc.email && <div className="text-xs text-slate-500">{doc.email}</div>}
                          </td>
                          <td className="px-5 py-3 text-slate-600">{doc.departmentName || '—'}</td>
                          <td className="px-5 py-3 text-slate-600">{doc.specialization || '—'}</td>
                          <td className="px-5 py-3 text-slate-600">
                            {doc.consultationFee != null ? `₹${doc.consultationFee}` : '—'}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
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
                        <td colSpan={6} className="px-5 py-6 text-center text-slate-500">
                          No appointments found.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appt, idx) => (
                        <tr key={appt.appointmentId ?? appt.id ?? idx}>
                          <td className="px-5 py-3 font-medium text-slate-900">
                            {appt.patientName || '—'}
                          </td>
                          <td className="px-5 py-3 text-slate-600">{appt.doctorName || '—'}</td>
                          <td className="px-5 py-3 text-slate-600">{appt.treatmentName || '—'}</td>
                          <td className="px-5 py-3 text-slate-600">{appt.appointmentDate || '—'}</td>
                          <td className="px-5 py-3 text-slate-600">{appt.appointmentTime || '—'}</td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                appt.status === 'COMPLETED'
                                  ? 'bg-green-50 text-green-700'
                                  : appt.status === 'CANCELLED' || appt.status === 'NO_SHOW'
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
                      <th className="px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaves.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-6 text-center text-slate-500">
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
                            <td className="px-5 py-3 text-slate-600">{leave.startDate || '—'}</td>
                            <td className="px-5 py-3 text-slate-600">{leave.endDate || '—'}</td>
                            <td className="px-5 py-3 text-slate-600">{leave.reason || '—'}</td>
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
                                    onClick={() => updateLeaveStatus(id, 'APPROVED')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-50 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Approve
                                  </button>
                                  <button
                                    disabled={busyId === `leave-${id}`}
                                    onClick={() => updateLeaveStatus(id, 'REJECTED')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-50 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">Reviewed</span>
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
    </div>
  )
}

export default AdminDashboard