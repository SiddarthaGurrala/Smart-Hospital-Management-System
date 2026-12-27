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
      color: 'text-blue-700 bg-blue-50',
    },
    {
      label: 'Upcoming',
      value: stats?.upcomingAppointments ?? 0,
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
      label: 'Prescriptions',
      value: stats?.totalPrescriptions ?? 0,
      icon: FileText,
      color: 'text-purple-700 bg-purple-50',
    },
    {
      label: 'Pending Payments',
      value: stats?.pendingPayments ?? 0,
      subValue: `₹${stats?.pendingPaymentAmount ?? 0}`,
      icon: CreditCard,
      color: 'text-red-700 bg-red-50',
    },
  ]

  const filteredTreatments = selectedDoctor
    ? treatments.filter(
        (t) =>
          !t.departmentId || t.departmentId === selectedDoctor.departmentId
      )
    : treatments

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-blue-700">
            Patient Dashboard
          </h1>
          <p className="mt-2 text-slate-600">
            Welcome to your MediSync patient portal.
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
                    {card.subValue && (
                      <div className="text-xs text-slate-500 mt-1">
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
                <Stethoscope className="w-5 h-5 text-blue-700" />
                <h2 className="text-xl font-semibold text-slate-900">
                  Available Doctors
                </h2>
              </div>

              {doctors.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No doctors available right now.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctors.map((doctor) => (
                    <div
                      key={doctor.doctorId}
                      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {doctor.fullName}
                        </h3>
                        <p className="text-sm text-blue-700 font-medium">
                          {doctor.specialization} • {doctor.departmentName}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {doctor.experienceYears} years experience
                        </p>
                      </div>
                      <div className="text-right space-y-2">
                        <p className="text-lg font-bold text-slate-900">
                          ₹{doctor.consultationFee}
                        </p>
                        <button
                          onClick={() => openBookingModal(doctor)}
                          className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition cursor-pointer"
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
                <Calendar className="w-5 h-5 text-blue-700" />
                <h2 className="text-xl font-semibold text-slate-900">
                  My Appointments
                </h2>
              </div>

              {appointments.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
                  No appointments booked yet. Click "Book Appointment" on a
                  doctor above to schedule your first visit.
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3 font-medium">Doctor</th>
                        <th className="px-5 py-3 font-medium">Treatment</th>
                        <th className="px-5 py-3 font-medium">Date</th>
                        <th className="px-5 py-3 font-medium">Time</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {appointments.map((appt, idx) => {
                        const apptId = appt.appointmentId ?? appt.id
                        const paid = isAppointmentPaid(apptId)
                        const isBooked =
                          (appt.status || 'BOOKED').toUpperCase() === 'BOOKED'
                        return (
                          <tr key={apptId ?? idx}>
                            <td className="px-5 py-3 font-medium text-slate-900">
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
                              <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                                {appt.status || 'BOOKED'}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right">
                              {paid ? (
                                <span className="text-xs font-medium text-green-600">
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
                                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition cursor-pointer"
                                >
                                  Pay Now
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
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
                <CreditCard className="w-5 h-5 text-blue-700" />
                <h2 className="text-xl font-semibold text-slate-900">
                  Payments
                </h2>
              </div>

              {payments.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
                  No payment records yet.
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3 font-medium">Appointment</th>
                        <th className="px-5 py-3 font-medium">Amount</th>
                        <th className="px-5 py-3 font-medium">Method</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {payments.map((payment, idx) => {
                        const status = (
                          payment.paymentStatus ||
                          payment.status ||
                          'PAID'
                        ).toUpperCase()
                        const isPending = status === 'PENDING'
                        return (
                          <tr key={payment.paymentId ?? payment.id ?? idx}>
                            <td className="px-5 py-3 font-medium text-slate-900">
                              {payment.doctorName
                                ? `${payment.doctorName}${
                                    payment.treatmentName
                                      ? ` • ${payment.treatmentName}`
                                      : ''
                                  }`
                                : `Appointment #${payment.appointmentId ?? '—'}`}
                            </td>
                            <td className="px-5 py-3 text-slate-900 font-semibold">
                              ₹{payment.amount ?? 0}
                            </td>
                            <td className="px-5 py-3 text-slate-600">
                              {payment.paymentMethod || '—'}
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                                  isPending
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-green-50 text-green-700'
                                }`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right">
                              {isPending ? (
                                <button
                                  onClick={() => openPaymentModal(payment)}
                                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition cursor-pointer"
                                >
                                  Pay Now
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">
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
                <FileText className="w-5 h-5 text-blue-700" />
                <h2 className="text-xl font-semibold text-slate-900">
                  Prescriptions
                </h2>
              </div>

              {prescriptions.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
                  No prescriptions issued yet. They will appear here once a
                  doctor completes your appointment.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prescriptions.map((rx) => (
                    <div
                      key={rx.prescriptionId}
                      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {rx.doctorName}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Appointment #{rx.appointmentId} •{' '}
                            {rx.prescribedDate}
                          </p>
                        </div>
                        <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-purple-50 text-purple-700">
                          Rx #{rx.prescriptionId}
                        </span>
                      </div>

                      <div className="text-sm space-y-1">
                        <p className="text-slate-700">
                          <span className="font-medium text-slate-900">
                            Diagnosis:
                          </span>{' '}
                          {rx.diagnosis}
                        </p>
                        {rx.instructions && (
                          <p className="text-slate-600">
                            <span className="font-medium text-slate-900">
                              Instructions:
                            </span>{' '}
                            {rx.instructions}
                          </p>
                        )}
                      </div>

                      {rx.medicines && rx.medicines.length > 0 && (
                        <div className="border-t border-slate-100 pt-3 space-y-1.5">
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                            Medicines
                          </p>
                          <ul className="space-y-1 text-xs text-slate-700">
                            {rx.medicines.map((med, i) => (
                              <li
                                key={med.medicineId ?? i}
                                className="flex justify-between gap-2 bg-slate-50 px-3 py-1.5 rounded-lg"
                              >
                                <span className="font-medium text-slate-900">
                                  {med.medicineName || med.name || 'Medicine'}
                                </span>
                                <span className="text-slate-500">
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
      </div>

      {/* Booking Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Book Appointment
                </h3>
                <p className="text-sm text-blue-700">
                  {selectedDoctor.fullName} • {selectedDoctor.departmentName}
                </p>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Treatment
                </label>
                <select
                  value={treatmentId}
                  onChange={(e) => setTreatmentId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={appointmentDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Available Time Slots
                </label>
                {slotsLoading ? (
                  <p className="text-xs text-slate-500">Loading slots...</p>
                ) : slots.length === 0 ? (
                  <p className="text-xs text-amber-600">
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
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                        }`}
                      >
                        {slot.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Reason for Visit
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe your symptoms or reason..."
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {bookingMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs ${
                    bookingMessage.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {bookingMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={booking}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Complete Payment
                </h3>
                <p className="text-sm text-slate-500">
                  Amount due:{' '}
                  <span className="font-semibold text-slate-900">
                    ₹{selectedPayment.amount ?? 0}
                  </span>
                </p>
              </div>
              <button
                onClick={() => setSelectedPayment(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMakePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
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
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {paymentMessage && (
                <div
                  className={`px-3 py-2 rounded-lg text-xs ${
                    paymentMessage.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {paymentMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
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