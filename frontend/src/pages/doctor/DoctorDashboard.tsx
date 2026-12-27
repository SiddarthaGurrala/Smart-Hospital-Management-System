import { useEffect, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Users,
  CalendarOff,
  FilePlus2,
  X,
  Plus,
  Trash2,
} from 'lucide-react'
import api from '../../services/api'

interface DoctorDashboardStats {
  todayAppointments: number
  completedAppointments: number
  pendingAppointments: number
  totalPatients: number
  remainingLeaves: number
}

interface DoctorAppointment {
  appointmentId?: number
  id?: number
  patientId?: number
  patientName?: string
  treatmentName?: string
  appointmentDate?: string
  appointmentTime?: string
  reason?: string
  status?: string
}

interface LeaveItem {
  leaveId: number
  doctorId: number
  doctorName: string
  startDate: string
  endDate: string
  totalDays: number
  reason: string
  status: string
  adminRemarks?: string
  affectedAppointmentIds?: number[]
}

interface ScheduleItem {
  dayOfWeek: string
  startTime: string
  endTime: string
  slotDuration: number
  active: boolean
}

interface MedicineForm {
  medicineName: string
  dosage: string
  frequency: string
  duration: string
}

const DAYS_OF_WEEK = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
] as const

const defaultSchedule = (): ScheduleItem[] =>
  DAYS_OF_WEEK.map((day) => ({
    dayOfWeek: day,
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: 30,
    active: day !== 'SATURDAY' && day !== 'SUNDAY',
  }))

const toHHmm = (time?: string) => (time ? time.slice(0, 5) : '09:00')

const emptyMedicine = (): MedicineForm => ({
  medicineName: '',
  dosage: '',
  frequency: '',
  duration: '',
})

function DoctorDashboard() {
  const [stats, setStats] = useState<DoctorDashboardStats | null>(null)
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([])
  const [leaves, setLeaves] = useState<LeaveItem[]>([])
  const [schedule, setSchedule] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  // Prescription modal state
  const [selectedAppointment, setSelectedAppointment] =
    useState<DoctorAppointment | null>(null)
  const [diagnosis, setDiagnosis] = useState('')
  const [instructions, setInstructions] = useState('')
  const [medicines, setMedicines] = useState<MedicineForm[]>([emptyMedicine()])
  const [submittingRx, setSubmittingRx] = useState(false)
  const [rxMessage, setRxMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Leave request modal state
  const today = new Date().toISOString().split('T')[0]
  const [showLeaveModal, setShowLeaveModal] = useState(false)
  const [leaveStartDate, setLeaveStartDate] = useState(today)
  const [leaveEndDate, setLeaveEndDate] = useState(today)
  const [leaveReason, setLeaveReason] = useState('')
  const [submittingLeave, setSubmittingLeave] = useState(false)
  const [leaveMessage, setLeaveMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Schedule modal state
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [draftSchedule, setDraftSchedule] = useState<ScheduleItem[]>(
    defaultSchedule()
  )
  const [savingSchedule, setSavingSchedule] = useState(false)
  const [scheduleMessage, setScheduleMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const loadDashboard = async () => {
    try {
      const [dashboardRes, appointmentsRes, leavesRes, scheduleRes] =
        await Promise.all([
          api.get('/doctor/dashboard'),
          api.get('/doctor/appointments'),
          api.get('/doctor/leaves'),
          api.get('/doctor/schedule').catch(() => ({
            data: { data: { schedules: [] } },
          })),
        ])
      setStats(dashboardRes.data.data)
      setAppointments(appointmentsRes.data.data || [])
      setLeaves(leavesRes.data.data || [])
      const items: ScheduleItem[] =
        scheduleRes.data.data?.schedules || []
      setSchedule(
        items.map((item) => ({
          ...item,
          startTime: toHHmm(item.startTime),
          endTime: toHHmm(item.endTime),
        }))
      )
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to load doctor dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const handleUpdateStatus = async (
    appointmentId: number,
    status: 'COMPLETED' | 'NO_SHOW'
  ) => {
    setUpdatingId(appointmentId)
    try {
      await api.patch(`/doctor/appointments/${appointmentId}/status`, {
        status,
      })
      await loadDashboard()
    } catch (err: any) {
      alert(
        err.response?.data?.message || 'Failed to update appointment status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const openPrescriptionModal = (appt: DoctorAppointment) => {
    setSelectedAppointment(appt)
    setDiagnosis('')
    setInstructions('')
    setMedicines([emptyMedicine()])
    setRxMessage(null)
  }

  const updateMedicine = (
    index: number,
    field: keyof MedicineForm,
    value: string
  ) => {
    setMedicines((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [field]: value } : m))
    )
  }

  const addMedicineRow = () => {
    setMedicines((prev) => [...prev, emptyMedicine()])
  }

  const removeMedicineRow = (index: number) => {
    setMedicines((prev) => prev.filter((_, i) => i !== index))
  }

  const handleIssuePrescription = async (e: React.FormEvent) => {
    e.preventDefault()
    const apptId =
      selectedAppointment?.appointmentId ?? selectedAppointment?.id
    if (!apptId) return

    const validMedicines = medicines.filter((m) => m.medicineName.trim())
    if (!diagnosis.trim() || validMedicines.length === 0) {
      setRxMessage({
        type: 'error',
        text: 'Please enter a diagnosis and at least one medicine.',
      })
      return
    }

    setSubmittingRx(true)
    setRxMessage(null)
    try {
      await api.post('/doctor/prescriptions', {
        appointmentId: apptId,
        diagnosis: diagnosis.trim(),
        instructions: instructions.trim(),
        medicines: validMedicines.map((m) => ({
          medicineName: m.medicineName.trim(),
          dosage: m.dosage.trim(),
          frequency: m.frequency.trim(),
          duration: m.duration.trim(),
        })),
      })
      setRxMessage({
        type: 'success',
        text: 'Prescription issued successfully!',
      })
      await loadDashboard()
      setTimeout(() => {
        setSelectedAppointment(null)
        setRxMessage(null)
      }, 900)
    } catch (err: any) {
      setRxMessage({
        type: 'error',
        text:
          err.response?.data?.message || 'Failed to issue prescription.',
      })
    } finally {
      setSubmittingRx(false)
    }
  }

  const openLeaveModal = () => {
    setLeaveStartDate(today)
    setLeaveEndDate(today)
    setLeaveReason('')
    setLeaveMessage(null)
    setShowLeaveModal(true)
  }

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!leaveStartDate || !leaveEndDate || !leaveReason.trim()) {
      setLeaveMessage({
        type: 'error',
        text: 'Please fill in start date, end date, and reason.',
      })
      return
    }
    if (leaveEndDate < leaveStartDate) {
      setLeaveMessage({
        type: 'error',
        text: 'End date cannot be before start date.',
      })
      return
    }

    setSubmittingLeave(true)
    setLeaveMessage(null)
    try {
      await api.post('/doctor/leaves', {
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        reason: leaveReason.trim(),
      })
      setLeaveMessage({
        type: 'success',
        text: 'Leave application submitted!',
      })
      await loadDashboard()
      setTimeout(() => {
        setShowLeaveModal(false)
        setLeaveMessage(null)
      }, 900)
    } catch (err: any) {
      setLeaveMessage({
        type: 'error',
        text:
          err.response?.data?.message || 'Failed to submit leave request.',
      })
    } finally {
      setSubmittingLeave(false)
    }
  }

  const openScheduleModal = () => {
    const merged = DAYS_OF_WEEK.map((day) => {
      const existing = schedule.find((s) => s.dayOfWeek === day)
      return existing
        ? {
            dayOfWeek: day,
            startTime: toHHmm(existing.startTime),
            endTime: toHHmm(existing.endTime),
            slotDuration: existing.slotDuration || 30,
            active: existing.active,
          }
        : {
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '17:00',
            slotDuration: 30,
            active: false,
          }
    })
    setDraftSchedule(merged)
    setScheduleMessage(null)
    setShowScheduleModal(true)
  }

  const updateDraftDay = (
    day: string,
    field: keyof ScheduleItem,
    value: string | number | boolean
  ) => {
    setDraftSchedule((prev) =>
      prev.map((item) =>
        item.dayOfWeek === day ? { ...item, [field]: value } : item
      )
    )
  }

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSchedule(true)
    setScheduleMessage(null)
    try {
      await api.put('/doctor/schedule', {
        schedules: draftSchedule.map((item) => ({
          dayOfWeek: item.dayOfWeek,
          startTime: toHHmm(item.startTime),
          endTime: toHHmm(item.endTime),
          slotDuration: Number(item.slotDuration),
          active: item.active,
        })),
      })
      setScheduleMessage({
        type: 'success',
        text: 'Weekly schedule saved!',
      })
      await loadDashboard()
      setTimeout(() => {
        setShowScheduleModal(false)
        setScheduleMessage(null)
      }, 900)
    } catch (err: any) {
      setScheduleMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save schedule.',
      })
    } finally {
      setSavingSchedule(false)
    }
  }

  const statCards = [
    {
      label: "Today's Appointments",
      value: stats?.todayAppointments ?? 0,
      icon: Calendar,
      color: 'text-blue-700 bg-blue-50',
    },
    {
      label: 'Pending',
      value: stats?.pendingAppointments ?? 0,
      icon: Clock,
      color: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Completed',
      value: stats?.completedAppointments ?? 0,
      icon: CheckCircle2,
      color: 'text-green-700 bg-green-50',
    },
    {
      label: 'Total Patients',
      value: stats?.totalPatients ?? 0,
      icon: Users,
      color: 'text-purple-700 bg-purple-50',
    },
    {
      label: 'Remaining Leaves',
      value: stats?.remainingLeaves ?? 0,
      icon: CalendarOff,
      color: 'text-slate-700 bg-slate-100',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">
            Doctor Dashboard
          </h1>
          <p className="mt-2 text-slate-600">
            Manage your appointments, prescriptions, weekly schedule, and leave
            requests.
          </p>
        </div>

        {loading && (
          <div className="text-sm text-slate-500">Loading dashboard...</div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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

            {/* Appointments Table */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-700" />
                <h2 className="text-xl font-semibold text-slate-900">
                  Patient Appointments
                </h2>
              </div>

              {appointments.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
                  No appointments assigned yet.
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3 font-medium">Patient</th>
                        <th className="px-5 py-3 font-medium">Treatment</th>
                        <th className="px-5 py-3 font-medium">Date</th>
                        <th className="px-5 py-3 font-medium">Time</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {appointments.map((appt, idx) => {
                        const apptId = appt.appointmentId ?? appt.id
                        const status = (appt.status || 'BOOKED').toUpperCase()
                        const isBooked = status === 'BOOKED'
                        const isCompleted = status === 'COMPLETED'
                        return (
                          <tr key={apptId ?? idx}>
                            <td className="px-5 py-3">
                              <div className="font-medium text-slate-900">
                                {appt.patientName ||
                                  `Patient #${appt.patientId ?? '—'}`}
                              </div>
                              {appt.reason && (
                                <div className="text-xs text-slate-500">
                                  {appt.reason}
                                </div>
                              )}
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
                                  isCompleted
                                    ? 'bg-green-50 text-green-700'
                                    : status === 'NO_SHOW'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-blue-50 text-blue-700'
                                }`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {isBooked && apptId && (
                                  <>
                                    <button
                                      disabled={updatingId === apptId}
                                      onClick={() =>
                                        handleUpdateStatus(apptId, 'COMPLETED')
                                      }
                                      className="px-2.5 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-50 cursor-pointer"
                                    >
                                      Complete
                                    </button>
                                    <button
                                      disabled={updatingId === apptId}
                                      onClick={() =>
                                        handleUpdateStatus(apptId, 'NO_SHOW')
                                      }
                                      className="px-2.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-50 cursor-pointer"
                                    >
                                      No Show
                                    </button>
                                  </>
                                )}
                                {isCompleted && (
                                  <button
                                    onClick={() => openPrescriptionModal(appt)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                                  >
                                    <FilePlus2 className="w-3.5 h-3.5" />
                                    Prescribe
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Weekly Schedule */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-700" />
                  <h2 className="text-xl font-semibold text-slate-900">
                    Weekly Schedule
                  </h2>
                </div>
                <button
                  onClick={openScheduleModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition cursor-pointer"
                >
                  Edit Schedule
                </button>
              </div>

              {schedule.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
                  No weekly schedule configured yet. Click "Edit Schedule" to
                  set your working hours.
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3 font-medium">Day</th>
                        <th className="px-5 py-3 font-medium">Start</th>
                        <th className="px-5 py-3 font-medium">End</th>
                        <th className="px-5 py-3 font-medium">Slot Duration</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {DAYS_OF_WEEK.map((day) => {
                        const item = schedule.find((s) => s.dayOfWeek === day)
                        if (!item) return null
                        return (
                          <tr key={day}>
                            <td className="px-5 py-3 font-medium text-slate-900 capitalize">
                              {day.toLowerCase()}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {item.startTime}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {item.endTime}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {item.slotDuration} min
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                  item.active
                                    ? 'bg-green-50 text-green-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {item.active ? 'ACTIVE' : 'OFF'}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Leave Requests */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarOff className="w-5 h-5 text-blue-700" />
                  <h2 className="text-xl font-semibold text-slate-900">
                    My Leave Requests
                  </h2>
                </div>
                <button
                  onClick={openLeaveModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Request Leave
                </button>
              </div>

              {leaves.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
                  No leave requests submitted yet. Click "Request Leave" to
                  apply.
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3 font-medium">From</th>
                        <th className="px-5 py-3 font-medium">To</th>
                        <th className="px-5 py-3 font-medium">Days</th>
                        <th className="px-5 py-3 font-medium">Reason</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium">Admin Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leaves.map((leave) => {
                        const status = (leave.status || 'PENDING').toUpperCase()
                        return (
                          <tr key={leave.leaveId}>
                            <td className="px-5 py-3 text-slate-700">
                              {leave.startDate}
                            </td>
                            <td className="px-5 py-3 text-slate-700">
                              {leave.endDate}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {leave.totalDays}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {leave.reason}
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                  status === 'APPROVED'
                                    ? 'bg-green-50 text-green-700'
                                    : status === 'REJECTED'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-slate-500 text-xs">
                              {leave.adminRemarks || '—'}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Issue Prescription Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Issue Prescription
                </h3>
                <p className="text-sm text-blue-700">
                  {selectedAppointment.patientName ||
                    `Appointment #${
                      selectedAppointment.appointmentId ??
                      selectedAppointment.id
                    }`}
                </p>
              </div>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIssuePrescription} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Diagnosis
                </label>
                <input
                  type="text"
                  maxLength={1000}
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g., Mild hypertension"
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Instructions
                </label>
                <textarea
                  rows={2}
                  maxLength={2000}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="General advice, diet, follow-up..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-slate-700">
                    Medicines
                  </label>
                  <button
                    type="button"
                    onClick={addMedicineRow}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Medicine
                  </button>
                </div>

                {medicines.map((med, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-lg"
                  >
                    <input
                      type="text"
                      placeholder="Medicine name"
                      value={med.medicineName}
                      onChange={(e) =>
                        updateMedicine(idx, 'medicineName', e.target.value)
                      }
                      required
                      className="col-span-4 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Dosage (500mg)"
                      value={med.dosage}
                      onChange={(e) =>
                        updateMedicine(idx, 'dosage', e.target.value)
                      }
                      required
                      className="col-span-3 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Freq (2x/day)"
                      value={med.frequency}
                      onChange={(e) =>
                        updateMedicine(idx, 'frequency', e.target.value)
                      }
                      required
                      className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="5 days"
                      value={med.duration}
                      onChange={(e) =>
                        updateMedicine(idx, 'duration', e.target.value)
                      }
                      required
                      className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedicineRow(idx)}
                        className="col-span-1 text-red-500 hover:text-red-700 flex justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {rxMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs ${
                    rxMessage.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {rxMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRx}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {submittingRx ? 'Saving...' : 'Issue Prescription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Edit Weekly Schedule
                </h3>
                <p className="text-sm text-slate-500">
                  Set your active days, working hours, and slot duration (5–120
                  min).
                </p>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-3">
              {draftSchedule.map((item) => (
                <div
                  key={item.dayOfWeek}
                  className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-lg"
                >
                  <label className="col-span-3 flex items-center gap-2 text-sm font-medium text-slate-800 capitalize cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.active}
                      onChange={(e) =>
                        updateDraftDay(item.dayOfWeek, 'active', e.target.checked)
                      }
                      className="rounded border-slate-300 text-blue-600"
                    />
                    {item.dayOfWeek.toLowerCase()}
                  </label>
                  <input
                    type="time"
                    value={item.startTime}
                    disabled={!item.active}
                    onChange={(e) =>
                      updateDraftDay(item.dayOfWeek, 'startTime', e.target.value)
                    }
                    className="col-span-3 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs disabled:opacity-50"
                  />
                  <input
                    type="time"
                    value={item.endTime}
                    disabled={!item.active}
                    onChange={(e) =>
                      updateDraftDay(item.dayOfWeek, 'endTime', e.target.value)
                    }
                    className="col-span-3 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs disabled:opacity-50"
                  />
                  <div className="col-span-3 flex items-center gap-1">
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={item.slotDuration}
                      disabled={!item.active}
                      onChange={(e) =>
                        updateDraftDay(
                          item.dayOfWeek,
                          'slotDuration',
                          Number(e.target.value)
                        )
                      }
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs disabled:opacity-50"
                    />
                    <span className="text-xs text-slate-500">min</span>
                  </div>
                </div>
              ))}

              {scheduleMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs ${
                    scheduleMessage.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {scheduleMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSchedule}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {savingSchedule ? 'Saving...' : 'Save Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Request Leave Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Request Leave
                </h3>
                <p className="text-sm text-slate-500">
                  Remaining leaves: {stats?.remainingLeaves ?? 0}
                </p>
              </div>
              <button
                onClick={() => setShowLeaveModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={leaveStartDate}
                    min={today}
                    onChange={(e) => {
                      setLeaveStartDate(e.target.value)
                      if (leaveEndDate < e.target.value) {
                        setLeaveEndDate(e.target.value)
                      }
                    }}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={leaveEndDate}
                    min={leaveStartDate || today}
                    onChange={(e) => setLeaveEndDate(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Reason
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Briefly describe the reason for leave..."
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {leaveMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs ${
                    leaveMessage.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {leaveMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingLeave}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {submittingLeave ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default DoctorDashboard