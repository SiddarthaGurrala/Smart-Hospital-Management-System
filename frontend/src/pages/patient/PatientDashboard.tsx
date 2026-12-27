import { useEffect, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  CreditCard,
  Stethoscope,
  X,
} from 'lucide-react'
import api from '../../services/api'

interface DashboardStats {
  totalAppointments: number
  upcomingAppointments: number
  completedAppointments: number
  totalPrescriptions: number
  pendingPayments: number
  pendingPaymentAmount: number
}

interface Doctor {
  doctorId: number
  fullName: string
  specialization: string
  departmentId: number
  departmentName: string
  experienceYears: number
  consultationFee: number
  status: string
}

interface Treatment {
  treatmentId?: number
  id?: number
  treatmentName: string
  departmentId?: number
  price?: number
}

interface Appointment {
  appointmentId?: number
  id?: number
  doctorId?: number
  doctorName?: string
  treatmentName?: string
  appointmentDate?: string
  appointmentTime?: string
  consultationFee?: number
  amount?: number
  status?: string
  reason?: string
}

interface Payment {
  paymentId?: number
  id?: number
  appointmentId?: number
  doctorName?: string
  treatmentName?: string
  amount?: number
  paymentMethod?: string
  paymentStatus?: string
  status?: string
  paidAt?: string
  createdAt?: string
}

interface Medicine {
  medicineId?: number
  medicineName?: string
  name?: string
  dosage?: string
  frequency?: string
  duration?: string
  instructions?: string
}

interface Prescription {
  prescriptionId: number
  appointmentId: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  diagnosis: string
  instructions: string
  prescribedDate: string
  medicines: Medicine[]
}

const PAYMENT_METHODS = ['UPI', 'CARD', 'CASH'] as const

function PatientDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [treatments, setTreatments] = useState<Treatment[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Booking modal state
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [treatmentId, setTreatmentId] = useState<string>('')
  const [appointmentDate, setAppointmentDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  )
  const [slots, setSlots] = useState<string[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<string>('')
  const [reason, setReason] = useState<string>('')
  const [booking, setBooking] = useState(false)
  const [bookingMessage, setBookingMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Payment modal state
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [paymentMethod, setPaymentMethod] =
    useState<(typeof PAYMENT_METHODS)[number]>('UPI')
  const [paying, setPaying] = useState(false)
  const [paymentMessage, setPaymentMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const loadDashboard = async () => {
    try {
      const [
        dashboardRes,
        doctorsRes,
        treatmentsRes,
        appointmentsRes,
        paymentsRes,
        prescriptionsRes,
      ] = await Promise.all([
        api.get('/patient/dashboard'),
        api.get('/doctors'),
        api.get('/treatments'),
        api.get('/patient/appointments'),
        api.get('/patient/payments'),
        api.get('/patient/prescriptions'),
      ])
      setStats(dashboardRes.data.data)
      setDoctors(doctorsRes.data.data || [])
      setTreatments(treatmentsRes.data.data || [])
      setAppointments(appointmentsRes.data.data || [])
      setPayments(paymentsRes.data.data || [])
      setPrescriptions(prescriptionsRes.data.data || [])
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to load dashboard data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  // Fetch available slots whenever doctor or date changes in the modal
  useEffect(() => {
    if (!selectedDoctor || !appointmentDate) return

    const fetchSlots = async () => {
      setSlotsLoading(true)
      setSelectedSlot('')
      try {
        const res = await api.get(`/doctors/${selectedDoctor.doctorId}/slots`, {
          params: { date: appointmentDate },
        })
        const data = res.data.data
        const list = Array.isArray(data)
          ? data
          : data?.availableSlots || data?.slots || []
        setSlots(list)
      } catch {
        setSlots([])
      } finally {
        setSlotsLoading(false)
      }
    }

    fetchSlots()
  }, [selectedDoctor, appointmentDate])

  const openBookingModal = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setBookingMessage(null)
    setSelectedSlot('')
    setReason('')

    const deptTreatments = treatments.filter(
      (t) => !t.departmentId || t.departmentId === doctor.departmentId
    )
    const first = deptTreatments[0] || treatments[0]
    setTreatmentId(first ? String(first.treatmentId ?? first.id ?? '') : '')
  }

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDoctor || !treatmentId || !selectedSlot || !reason.trim()) {
      setBookingMessage({
        type: 'error',
        text: 'Please select a treatment, date, time slot, and enter a reason.',
      })
      return
    }

    setBooking(true)
    setBookingMessage(null)
    try {
      await api.post('/appointments', {
        doctorId: selectedDoctor.doctorId,
        treatmentId: Number(treatmentId),
        appointmentDate,
        appointmentTime: selectedSlot,
        reason: reason.trim(),
      })
      setBookingMessage({
        type: 'success',
        text: 'Appointment booked successfully!',
      })
      await loadDashboard()
      setTimeout(() => {
        setSelectedDoctor(null)
        setBookingMessage(null)
      }, 900)
    } catch (err: any) {
      setBookingMessage({
        type: 'error',
        text:
          err.response?.data?.message || 'Failed to book appointment.',
      })
    } finally {
      setBooking(false)
    }
  }

  const getAppointmentAmount = (appt: Appointment): number => {
    if (appt.consultationFee != null) return appt.consultationFee
    if (appt.amount != null) return appt.amount
    const matchingDoctor = doctors.find(
      (d) => d.doctorId === appt.doctorId || d.fullName === appt.doctorName
    )
    return matchingDoctor?.consultationFee ?? 0
  }

  const isAppointmentPaid = (apptId?: number): boolean => {
    if (!apptId) return false
    return payments.some(
      (p) =>
        p.appointmentId === apptId &&
        (p.paymentStatus || p.status || '').toUpperCase() !== 'PENDING'
    )
  }

  const openPaymentModal = (payment: Payment) => {
    setSelectedPayment(payment)
    setPaymentMethod('UPI')
    setPaymentMessage(null)
  }

  const handleMakePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPayment?.appointmentId) {
      setPaymentMessage({
        type: 'error',
        text: 'Missing appointment ID for this payment.',
      })
      return
    }

    setPaying(true)
    setPaymentMessage(null)
    try {
      await api.post('/payments', {
        appointmentId: selectedPayment.appointmentId,
        paymentMethod,
      })
      setPaymentMessage({
        type: 'success',
        text: 'Payment completed successfully!',
      })
      await loadDashboard()
      setTimeout(() => {
        setSelectedPayment(null)
        setPaymentMessage(null)
      }, 900)
    } catch (err: any) {
      setPaymentMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to process payment.',
      })
    } finally {
      setPaying(false)
    }
  }

  const statCards = [
    {
      label: 'Total Appointments',
      value: stats?.totalAppointments ?? 0,
      icon: Calendar,
      iconBg: 'bg-blue-500/15 text-blue-400 group-hover:bg-blue-500 group-hover:text-white',
    },
    {
      label: 'Upcoming',
      value: stats?.upcomingAppointments ?? 0,
      icon: Clock,
      iconBg: 'bg-amber-500/15 text-amber-400 group-hover:bg-amber-500 group-hover:text-white',
    },
    {
      label: 'Completed',
      value: stats?.completedAppointments ?? 0,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white',
    },
    {
      label: 'Prescriptions',
      value: stats?.totalPrescriptions ?? 0,
      icon: FileText,
      iconBg: 'bg-purple-500/15 text-purple-400 group-hover:bg-purple-500 group-hover:text-white',
    },
    {
      label: 'Pending Payments',
      value: stats?.pendingPayments ?? 0,
      subValue: `₹${stats?.pendingPaymentAmount ?? 0}`,
      icon: CreditCard,
      iconBg: 'bg-rose-500/15 text-rose-400 group-hover:bg-rose-500 group-hover:text-white',
    },
  ]

  const filteredTreatments = selectedDoctor
    ? treatments.filter(
        (t) =>
          !t.departmentId || t.departmentId === selectedDoctor.departmentId
      )
    : treatments

  return (
    <div className="space-y-8 bg-transparent">
      <div className="animate-fade-up">
        <h1 className="bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
          Patient Dashboard
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Welcome to your MediSync patient portal.
        </p>
      </div>

      {loading && (
        <div className="text-sm font-medium text-slate-400">
          Loading dashboard...
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statCards.map((card, i) => {
              const Icon = card.icon
              return (
                <div
                  key={card.label}
                  className="animate-fade-up card-pop group rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/30 backdrop-blur-sm"
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-slate-400">
                      {card.label}
                    </span>
                    <div className={`rounded-xl p-2.5 transition-colors duration-200 ${card.iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-slate-100">
                    {card.value}
                  </div>
                  {card.subValue && (
                    <div className="text-xs text-slate-400 mt-1">
                      {card.subValue}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Available Doctors */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-semibold text-slate-100">
                Available Doctors
              </h2>
            </div>

            {doctors.length === 0 ? (
              <p className="text-sm text-slate-400">
                No doctors available right now.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {doctors.map((doctor) => (
                  <div
                    key={doctor.doctorId}
                    className="animate-fade-up card-pop rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/30 backdrop-blur-sm flex items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-slate-100">
                        {doctor.fullName}
                      </h3>
                      <p className="text-sm text-blue-400 font-medium">
                        {doctor.specialization} • {doctor.departmentName}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {doctor.experienceYears} years experience
                      </p>
                    </div>
                    <div className="text-right space-y-2">
                      <p className="text-lg font-bold text-slate-100">
                        ₹{doctor.consultationFee}
                      </p>
                      <button
                        onClick={() => openBookingModal(doctor)}
                        className="btn-pop px-3.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl shadow-md shadow-blue-500/20 cursor-pointer"
                      >
                        Book Appointment
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Appointments */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-semibold text-slate-100">
                My Appointments
              </h2>
            </div>

            {appointments.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-sm text-slate-400 backdrop-blur-sm">
                No appointments booked yet. Click "Book Appointment" on a
                doctor above to schedule your first visit.
              </div>
            ) : (
              <div className="animate-fade-up rounded-2xl border border-slate-800 bg-slate-900/80 overflow-x-auto shadow-lg shadow-slate-950/30 backdrop-blur-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-800/60 text-slate-300 border-b border-slate-800">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Doctor</th>
                      <th className="px-5 py-3.5 font-semibold">Treatment</th>
                      <th className="px-5 py-3.5 font-semibold">Date</th>
                      <th className="px-5 py-3.5 font-semibold">Time</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {appointments.map((appt, idx) => {
                      const apptId = appt.appointmentId ?? appt.id
                      const paid = isAppointmentPaid(apptId)
                      const isBooked =
                        (appt.status || 'BOOKED').toUpperCase() === 'BOOKED'
                      const statusUpper = (appt.status || 'BOOKED').toUpperCase()
                      return (
                        <tr key={apptId ?? idx} className="row-pop transition-colors">
                          <td className="px-5 py-3.5 font-semibold text-slate-100">
                            {appt.doctorName || '—'}
                          </td>
                          <td className="px-5 py-3.5 text-slate-300">
                            {appt.treatmentName || '—'}
                          </td>
                          <td className="px-5 py-3.5 text-slate-300">
                            {appt.appointmentDate || '—'}
                          </td>
                          <td className="px-5 py-3.5 text-slate-300">
                            {appt.appointmentTime || '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                                statusUpper === 'COMPLETED'
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : statusUpper === 'CANCELLED' ||
                                    statusUpper === 'NO_SHOW'
                                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                  : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                              }`}
                            >
                              {appt.status || 'BOOKED'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {paid ? (
                              <span className="text-xs font-semibold text-emerald-400">
                                Paid
                              </span>
                            ) : isBooked ? (
                              <button
                                onClick={() =>
                                  openPaymentModal({
                                    appointmentId: apptId,
                                    doctorName: appt.doctorName,
                                    treatmentName: appt.treatmentName,
                                    amount: getAppointmentAmount(appt),
                                  })
                                }
                                className="btn-pop px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-500 rounded-lg shadow-sm cursor-pointer"
                              >
                                Pay Now
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500">—</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Payments History */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-semibold text-slate-100">
                Payments
              </h2>
            </div>

            {payments.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-sm text-slate-400 backdrop-blur-sm">
                No payment records yet.
              </div>
            ) : (
              <div className="animate-fade-up rounded-2xl border border-slate-800 bg-slate-900/80 overflow-x-auto shadow-lg shadow-slate-950/30 backdrop-blur-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-800/60 text-slate-300 border-b border-slate-800">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Appointment</th>
                      <th className="px-5 py-3.5 font-semibold">Amount</th>
                      <th className="px-5 py-3.5 font-semibold">Method</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {payments.map((payment, idx) => {
                      const status = (
                        payment.paymentStatus ||
                        payment.status ||
                        'PAID'
                      ).toUpperCase()
                      const isPending = status === 'PENDING'
                      return (
                        <tr
                          key={payment.paymentId ?? payment.id ?? idx}
                          className="row-pop transition-colors"
                        >
                          <td className="px-5 py-3.5 font-semibold text-slate-100">
                            {payment.doctorName
                              ? `${payment.doctorName}${
                                  payment.treatmentName
                                    ? ` • ${payment.treatmentName}`
                                    : ''
                                }`
                              : `Appointment #${payment.appointmentId ?? '—'}`}
                          </td>
                          <td className="px-5 py-3.5 text-slate-100 font-semibold">
                            ₹{payment.amount ?? 0}
                          </td>
                          <td className="px-5 py-3.5 text-slate-300">
                            {payment.paymentMethod || '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                                isPending
                                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              }`}
                            >
                              {status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {isPending ? (
                              <button
                                onClick={() => openPaymentModal(payment)}
                                className="btn-pop px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-500 rounded-lg shadow-sm cursor-pointer"
                              >
                                Pay Now
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500">
                                Paid
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Prescriptions */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-semibold text-slate-100">
                Prescriptions
              </h2>
            </div>

            {prescriptions.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-sm text-slate-400 backdrop-blur-sm">
                No prescriptions issued yet. They will appear here once a
                doctor completes your appointment.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prescriptions.map((rx) => (
                  <div
                    key={rx.prescriptionId}
                    className="animate-fade-up card-pop rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/30 backdrop-blur-sm space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-100">
                          {rx.doctorName}
                        </h3>
                        <p className="text-xs text-slate-400">
                          Appointment #{rx.appointmentId} •{' '}
                          {rx.prescribedDate}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                        Rx #{rx.prescriptionId}
                      </span>
                    </div>

                    <div className="text-sm space-y-1">
                      <p className="text-slate-300">
                        <span className="font-medium text-slate-100">
                          Diagnosis:
                        </span>{' '}
                        {rx.diagnosis}
                      </p>
                      {rx.instructions && (
                        <p className="text-slate-400">
                          <span className="font-medium text-slate-100">
                            Instructions:
                          </span>{' '}
                          {rx.instructions}
                        </p>
                      )}
                    </div>

                    {rx.medicines && rx.medicines.length > 0 && (
                      <div className="border-t border-slate-800 pt-3 space-y-1.5">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                          Medicines
                        </p>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {rx.medicines.map((med, i) => (
                            <li
                              key={med.medicineId ?? i}
                              className="flex justify-between gap-2 bg-slate-800/70 border border-slate-700/50 px-3 py-1.5 rounded-lg"
                            >
                              <span className="font-medium text-slate-100">
                                {med.medicineName || med.name || 'Medicine'}
                              </span>
                              <span className="text-slate-400">
                                {[med.dosage, med.frequency, med.duration]
                                  .filter(Boolean)
                                  .join(' • ')}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Booking Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="animate-fade-up bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/60 w-full max-w-md p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100">
                  Book Appointment
                </h3>
                <p className="text-sm text-blue-400">
                  {selectedDoctor.fullName} • {selectedDoctor.departmentName}
                </p>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Treatment
                </label>
                <select
                  value={treatmentId}
                  onChange={(e) => setTreatmentId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {filteredTreatments.map((t) => {
                    const id = t.treatmentId ?? t.id
                    return (
                      <option key={id} value={id}>
                        {t.treatmentName}
                        {t.price ? ` (₹${t.price})` : ''}
                      </option>
                    )
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={appointmentDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Available Time Slots
                </label>
                {slotsLoading ? (
                  <p className="text-xs text-slate-400">Loading slots...</p>
                ) : slots.length === 0 ? (
                  <p className="text-xs text-amber-400">
                    No slots available for this date (try a weekday Mon–Fri).
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto">
                    {slots.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-1.5 text-xs font-medium rounded-lg border transition cursor-pointer ${
                          selectedSlot === slot
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {slot.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Reason for Visit
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe your symptoms or reason..."
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {bookingMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs font-medium ${
                    bookingMessage.type === 'success'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {bookingMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={booking}
                  className="btn-pop px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl shadow-md shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {booking ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="animate-fade-up bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/60 w-full max-w-sm p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100">
                  Complete Payment
                </h3>
                <p className="text-sm text-slate-400">
                  Amount due:{' '}
                  <span className="font-semibold text-slate-100">
                    ₹{selectedPayment.amount ?? 0}
                  </span>
                </p>
              </div>
              <button
                onClick={() => setSelectedPayment(null)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMakePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-blue-400'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {paymentMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs font-medium ${
                    paymentMessage.type === 'success'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {paymentMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="btn-pop px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl shadow-md shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {paying ? 'Processing...' : `Pay ₹${selectedPayment.amount ?? 0}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PatientDashboard