
# MediSync – API Contract v1.0

## 1. Project Configuration

| Configuration | Value |
|---|---|
| Project Name | MediSync |
| Repository | Smart-Hospital-Management-System |
| Frontend | React + Vite + TypeScript |
| Backend | Java + Spring Boot |
| Database | MySQL |
| Frontend Port | 5173 |
| Backend Port | 8080 |
| MySQL Port | 3306 |
| Database Name | hospital_management_db |
| Java Base Package | com.medisync |
| API Base URL | http://localhost:8080/api |
| Authentication | JWT Bearer Token |
| Content Type | application/json |
| JSON Naming | camelCase |
| Database Naming | snake_case |
| ID Type | Long |
| Date Format | YYYY-MM-DD |
| Time Format | HH:mm |
| Time Zone | Asia/Kolkata |
| Currency | INR |

## 2. Team Responsibilities

### Part 1 - Frontend
- React UI for Patient, Doctor and Super Admin.
- Axios API integration.
- React Hook Form and Zod validation.
- Role-based navigation and protected routes.
- Frontend Dockerfile.
- Branch: frontend

### Part 2 - Backend and Security
- Spring Boot initialization.
- Authentication and JWT.
- Spring Security and authorization.
- REST controllers.
- Request and response DTOs.
- Validation and exception handling.
- Swagger documentation.
- JUnit and Mockito tests.
- Backend Dockerfile.
- Branch: backend

### Part 3 - Database and Business Logic
- MySQL database schema.
- JPA entities and repositories.
- Hospital business service implementations.
- Appointment conflict prevention.
- Leave management.
- Prescription and payment management.
- Dashboard analytics.
- Database seed data.
- Business logic tests.
- Docker Compose.
- Branch: database-services

## 3. Roles and Status Values

User Roles:
- PATIENT
- DOCTOR
- SUPER_ADMIN

Appointment Status:
- BOOKED
- COMPLETED
- CANCELLED
- RESCHEDULED
- NO_SHOW

Leave Status:
- PENDING
- APPROVED
- REJECTED

Payment Status:
- PENDING
- PAID
- FAILED

Doctor Status:
- ACTIVE
- INACTIVE

Gender:
- MALE
- FEMALE
- OTHER

Payment Methods:
- UPI
- CARD
- CASH

Working Days:
- MONDAY
- TUESDAY
- WEDNESDAY
- THURSDAY
- FRIDAY
- SATURDAY
- SUNDAY

## 4. Standard API Response

All API responses must follow this structure.

Success:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Operation failed",
  "data": null,
  "errors": {}
}
```

List responses must contain an array inside data.

### HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Resource Created |
| 400 | Invalid Request |
| 401 | Authentication Required |
| 403 | Access Denied |
| 404 | Resource Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

## 5. Authentication APIs

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated |

### Patient Registration

POST /api/auth/register

Request:

```json
{
  "fullName": "Rahul Kumar",
  "email": "rahul@example.com",
  "password": "Example@123",
  "phone": "9876543210",
  "gender": "MALE",
  "dateOfBirth": "2002-05-15"
}
```

Response data:

```json
{
  "userId": 1,
  "patientId": 1,
  "fullName": "Rahul Kumar",
  "email": "rahul@example.com",
  "role": "PATIENT"
}
```

Public registration always creates a PATIENT account.

### Login

POST /api/auth/login

Request:

```json
{
  "email": "rahul@example.com",
  "password": "Example@123"
}
```

Response data:

```json
{
  "token": "jwt_access_token",
  "tokenType": "Bearer",
  "userId": 1,
  "fullName": "Rahul Kumar",
  "email": "rahul@example.com",
  "role": "PATIENT"
}
```

### Current User

GET /api/auth/me

Response data:

```json
{
  "userId": 1,
  "fullName": "Rahul Kumar",
  "email": "rahul@example.com",
  "role": "PATIENT"
}
```

### Authorization Header

All protected APIs require:

Authorization: Bearer JWT_TOKEN

### Frontend Role Redirects

| Role | Route |
|---|---|
| PATIENT | /patient/dashboard |
| DOCTOR | /doctor/dashboard |
| SUPER_ADMIN | /admin/dashboard |

Logout clears the frontend token.

## 6. Patient APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/patient/dashboard | Dashboard |
| GET | /api/doctors | Browse Doctors |
| GET | /api/departments | Browse Departments |
| GET | /api/treatments | Browse Treatments |
| GET | /api/doctors/{id}/slots | Available Slots |
| POST | /api/appointments | Book Appointment |
| GET | /api/patient/appointments | Appointment History |
| GET | /api/patient/prescriptions | Prescriptions |
| POST | /api/payments | Simulated Payment |
| GET | /api/patient/payments | Payment History |
| GET | /api/patient/profile | View Profile |
| PUT | /api/patient/profile | Update Profile |

### Browse Doctors

GET /api/doctors?departmentId=1&search=Anil

Response data:

```json
[
  {
    "doctorId": 1,
    "fullName": "Dr. Anil Kumar",
    "specialization": "Cardiologist",
    "departmentId": 1,
    "departmentName": "Cardiology",
    "experienceYears": 10,
    "consultationFee": 500,
    "status": "ACTIVE"
  }
]
```

Both filters are optional.

### Browse Treatments

GET /api/treatments

Response data:

```json
[
  {
    "treatmentId": 1,
    "treatmentName": "General Consultation",
    "departmentId": 1,
    "departmentName": "General Medicine",
    "description": "General consultation",
    "price": 500
  }
]
```

### Available Slots

GET /api/doctors/1/slots?date=2026-12-28

Response data:

```json
{
  "doctorId": 1,
  "date": "2026-12-28",
  "availableSlots": [
    "09:00",
    "09:30",
    "10:00",
    "10:30"
  ]
}
```

### Book Appointment

POST /api/appointments

Request:

```json
{
  "doctorId": 1,
  "treatmentId": 1,
  "appointmentDate": "2026-12-28",
  "appointmentTime": "10:30",
  "reason": "General health checkup"
}
```

Response data:

```json
{
  "appointmentId": 101,
  "patientId": 1,
  "patientName": "Rahul Kumar",
  "doctorId": 1,
  "doctorName": "Dr. Anil Kumar",
  "treatmentId": 1,
  "treatmentName": "General Consultation",
  "appointmentDate": "2026-12-28",
  "appointmentTime": "10:30",
  "reason": "General health checkup",
  "status": "BOOKED",
  "amount": 500,
  "paymentStatus": "PENDING",
  "rescheduleReason": null
}
```

Patient identity is obtained from the authenticated JWT user.

GET /api/patient/appointments returns an array of appointment objects.

Optional filter:

GET /api/patient/appointments?status=BOOKED

### Patient Dashboard

GET /api/patient/dashboard

Response data:

```json
{
  "totalAppointments": 10,
  "upcomingAppointments": 2,
  "completedAppointments": 8,
  "totalPrescriptions": 5,
  "pendingPayments": 1,
  "pendingPaymentAmount": 500
}
```

### Patient Profile

GET /api/patient/profile

Response data:

```json
{
  "patientId": 1,
  "userId": 1,
  "fullName": "Rahul Kumar",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "gender": "MALE",
  "dateOfBirth": "2002-05-15",
  "address": "Hyderabad",
  "bloodGroup": "O+"
}
```

PUT /api/patient/profile

Request:

```json
{
  "fullName": "Rahul Kumar",
  "phone": "9876543210",
  "gender": "MALE",
  "dateOfBirth": "2002-05-15",
  "address": "Hyderabad",
  "bloodGroup": "O+"
}
```

Returns the updated patient profile.

### Payment

POST /api/payments

Request:

```json
{
  "appointmentId": 101,
  "paymentMethod": "UPI"
}
```

Response data:

```json
{
  "paymentId": 1,
  "appointmentId": 101,
  "amount": 500,
  "paymentMethod": "UPI",
  "paymentStatus": "PAID",
  "transactionId": "TXN10001",
  "paymentDate": "2026-12-27"
}
```

GET /api/patient/payments returns an array of payment objects.

The backend determines the amount and payment status.
No real banking details are required.

## 7. Doctor APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/doctor/dashboard | Dashboard |
| GET | /api/doctor/appointments | Appointments |
| GET | /api/doctor/schedule | Working Hours |
| PUT | /api/doctor/schedule | Update Schedule |
| POST | /api/doctor/leaves | Apply Leave |
| GET | /api/doctor/leaves | Leave History |
| GET | /api/doctor/patients/{id}/history | Patient History |
| POST | /api/doctor/prescriptions | Create Prescription |
| PATCH | /api/doctor/appointments/{id}/status | Update Status |
| GET | /api/doctor/profile | View Profile |
| PUT | /api/doctor/profile | Update Profile |

### Doctor Dashboard

GET /api/doctor/dashboard

Response data:

```json
{
  "todayAppointments": 8,
  "completedAppointments": 5,
  "pendingAppointments": 3,
  "totalPatients": 120,
  "remainingLeaves": 8
}
```

### Doctor Appointments

GET /api/doctor/appointments?date=2026-12-28

Returns an array of appointment objects assigned to the authenticated doctor.

Without the date filter, return all assigned appointments.

### Doctor Schedule

PUT /api/doctor/schedule

Request:

```json
{
  "schedules": [
    {
      "dayOfWeek": "MONDAY",
      "startTime": "09:00",
      "endTime": "17:00",
      "slotDuration": 30,
      "active": true
    },
    {
      "dayOfWeek": "TUESDAY",
      "startTime": "09:00",
      "endTime": "17:00",
      "slotDuration": 30,
      "active": true
    }
  ]
}
```

PUT replaces the complete weekly schedule.
Unlisted days are non-working days.
Slot duration is measured in minutes.

GET and PUT return the saved schedule object.

### Apply Leave

POST /api/doctor/leaves

Request:

```json
{
  "startDate": "2026-12-29",
  "endDate": "2026-12-30",
  "reason": "Personal work"
}
```

Response data:

```json
{
  "leaveId": 1,
  "doctorId": 1,
  "doctorName": "Dr. Anil Kumar",
  "startDate": "2026-12-29",
  "endDate": "2026-12-30",
  "totalDays": 2,
  "reason": "Personal work",
  "status": "PENDING",
  "adminRemarks": null,
  "affectedAppointmentIds": []
}
```

GET /api/doctor/leaves returns an array of leave objects.

### Update Appointment Status

PATCH /api/doctor/appointments/101/status

Request:

```json
{
  "status": "COMPLETED"
}
```

Allowed doctor actions:
- COMPLETED
- NO_SHOW

Returns the updated appointment object.

### Create Prescription

POST /api/doctor/prescriptions

Request:

```json
{
  "appointmentId": 101,
  "diagnosis": "Sample diagnosis",
  "instructions": "Follow prescribed instructions",
  "medicines": [
    {
      "medicineName": "Sample Medicine",
      "dosage": "As prescribed",
      "frequency": "As prescribed",
      "duration": "5 days"
    }
  ]
}
```

Response data:

```json
{
  "prescriptionId": 1,
  "appointmentId": 101,
  "patientId": 1,
  "patientName": "Rahul Kumar",
  "doctorId": 1,
  "doctorName": "Dr. Anil Kumar",
  "diagnosis": "Sample diagnosis",
  "instructions": "Follow prescribed instructions",
  "prescribedDate": "2026-12-28",
  "medicines": [
    {
      "medicineId": 1,
      "medicineName": "Sample Medicine",
      "dosage": "As prescribed",
      "frequency": "As prescribed",
      "duration": "5 days"
    }
  ]
}
```

GET /api/patient/prescriptions returns an array of prescription objects belonging to the authenticated patient.

### Patient History

GET /api/doctor/patients/1/history

Response data:

```json
{
  "patientId": 1,
  "patientName": "Rahul Kumar",
  "gender": "MALE",
  "dateOfBirth": "2002-05-15",
  "bloodGroup": "O+",
  "appointments": [],
  "prescriptions": []
}
```

Arrays contain appointment and prescription objects.
Access requires an authorized treatment relationship.

### Doctor Profile

GET /api/doctor/profile

Returns the doctor object with email and phone.

PUT /api/doctor/profile

Request:

```json
{
  "fullName": "Dr. Anil Kumar",
  "phone": "9876543210"
}
```

Returns the updated doctor profile.

## 8. Super Admin APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/admin/dashboard | Dashboard |
| GET | /api/admin/doctors | All Doctors |
| POST | /api/admin/doctors | Create Doctor |
| PUT | /api/admin/doctors/{id} | Update Doctor |
| PATCH | /api/admin/doctors/{id}/status | Doctor Status |
| GET | /api/admin/leaves | Leave Requests |
| PATCH | /api/admin/leaves/{id} | Approve/Reject Leave |
| GET | /api/admin/appointments | All Appointments |
| PATCH | /api/admin/appointments/{id} | Reschedule |
| GET | /api/admin/analytics | Analytics |
| POST | /api/admin/departments | Create Department |
| PUT | /api/admin/departments/{id} | Update Department |

### Create Doctor

POST /api/admin/doctors

Request:

```json
{
  "fullName": "Dr. Anil Kumar",
  "email": "anil@example.com",
  "password": "Example@123",
  "phone": "9876543210",
  "specialization": "Cardiologist",
  "departmentId": 1,
  "experienceYears": 10,
  "consultationFee": 500
}
```

Response data:

```json
{
  "doctorId": 1,
  "userId": 2,
  "fullName": "Dr. Anil Kumar",
  "email": "anil@example.com",
  "phone": "9876543210",
  "specialization": "Cardiologist",
  "departmentId": 1,
  "departmentName": "Cardiology",
  "experienceYears": 10,
  "consultationFee": 500,
  "role": "DOCTOR",
  "status": "ACTIVE"
}
```

GET /api/admin/doctors returns an array of doctor objects.

### Update Doctor

PUT /api/admin/doctors/1

Request:

```json
{
  "fullName": "Dr. Anil Kumar",
  "phone": "9876543210",
  "specialization": "Cardiologist",
  "departmentId": 1,
  "experienceYears": 11,
  "consultationFee": 600
}
```

Returns the updated doctor object.

### Doctor Status

PATCH /api/admin/doctors/1/status

Request:

```json
{
  "status": "INACTIVE"
}
```

Returns the updated doctor object.

### Approve or Reject Leave

PATCH /api/admin/leaves/1

Request:

```json
{
  "status": "APPROVED",
  "adminRemarks": "Leave approved"
}
```

Returns the updated leave object including affectedAppointmentIds.

GET /api/admin/leaves?status=PENDING

Returns an array of leave objects.
Status filter is optional.

### Reschedule Appointment

PATCH /api/admin/appointments/101

Request:

```json
{
  "doctorId": 1,
  "appointmentDate": "2026-12-31",
  "appointmentTime": "11:00",
  "reason": "Doctor unavailable"
}
```

Returns the updated appointment object with:

- status: RESCHEDULED
- rescheduleReason: Doctor unavailable

Rescheduled appointments remain active bookings.

GET /api/admin/appointments returns all appointment objects.

### Admin Dashboard

GET /api/admin/dashboard

Response data:

```json
{
  "totalDoctors": 15,
  "totalPatients": 250,
  "totalAppointments": 450,
  "todayAppointments": 25,
  "completedAppointments": 350,
  "pendingLeaveRequests": 4,
  "totalDepartments": 6,
  "totalRevenue": 125000
}
```

### Analytics

GET /api/admin/analytics?startDate=2026-12-01&endDate=2026-12-31

Response data:

```json
{
  "departmentVisits": [
    {
      "departmentId": 1,
      "departmentName": "Cardiology",
      "visits": 50
    }
  ],
  "doctorVisits": [
    {
      "doctorId": 1,
      "doctorName": "Dr. Anil Kumar",
      "visits": 30
    }
  ],
  "dailyVisits": [
    {
      "date": "2026-12-27",
      "visits": 15
    }
  ]
}
```

Visits represent completed appointments.

### Department Management

POST /api/admin/departments

PUT /api/admin/departments/1

Request:

```json
{
  "departmentName": "Cardiology",
  "description": "Heart-related consultations"
}
```

Response data:

```json
{
  "departmentId": 1,
  "departmentName": "Cardiology",
  "description": "Heart-related consultations"
}
```

GET /api/departments returns an array of department objects.

## 9. Database Entity Contract

| Entity | Table |
|---|---|
| User | users |
| Patient | patients |
| Doctor | doctors |
| Department | departments |
| Treatment | treatments |
| DoctorSchedule | doctor_schedules |
| Appointment | appointments |
| LeaveRequest | leave_requests |
| Prescription | prescriptions |
| PrescriptionItem | prescription_items |
| Payment | payments |

### User
- id
- fullName
- email
- passwordHash
- phone
- role
- active
- createdAt

### Patient
- id
- user
- gender
- dateOfBirth
- address
- bloodGroup

### Doctor
- id
- user
- department
- specialization
- experienceYears
- consultationFee
- status

### Department
- id
- departmentName
- description

### Treatment
- id
- department
- treatmentName
- description
- price

### DoctorSchedule
- id
- doctor
- dayOfWeek
- startTime
- endTime
- slotDuration
- active

### Appointment
- id
- patient
- doctor
- treatment
- appointmentDate
- appointmentTime
- reason
- status
- amount
- rescheduleReason
- createdAt

### LeaveRequest
- id
- doctor
- startDate
- endDate
- totalDays
- reason
- status
- adminRemarks

### Prescription
- id
- appointment
- diagnosis
- instructions
- prescribedDate

### PrescriptionItem
- id
- prescription
- medicineName
- dosage
- frequency
- duration

### Payment
- id
- appointment
- amount
- paymentMethod
- paymentStatus
- transactionId
- paymentDate

### Data Types

| Field | Java Type |
|---|---|
| ID | Long |
| Name, Email, Phone | String |
| Date | LocalDate |
| Time | LocalTime |
| Timestamp | LocalDateTime |
| Amount | BigDecimal |
| Experience | Integer |
| Slot Duration | Integer |
| Active | Boolean |
| Roles and Statuses | Enum |

JPA relationships use entity objects.
API DTOs expose corresponding IDs.
Never return raw JPA entities directly.

## 10. Shared Service Interfaces

Part 2 owns DTOs and authentication.
Part 3 implements hospital business services.

### AuthService - Part 2

```java
RegisterResponse register(RegisterRequest request);
LoginResponse login(LoginRequest request);
UserResponse getCurrentUser(Long userId);
```

### AppointmentService - Part 3

```java
AppointmentResponse bookAppointment(
    Long userId, AppointmentRequest request);

List<AppointmentResponse> getPatientAppointments(
    Long userId, AppointmentStatus status);

List<AppointmentResponse> getDoctorAppointments(
    Long userId, LocalDate date);

List<AppointmentResponse> getAllAppointments();

AppointmentResponse rescheduleAppointment(
    Long appointmentId, RescheduleRequest request);

AppointmentResponse updateAppointmentStatus(
    Long userId, Long appointmentId,
    AppointmentStatusRequest request);
```

### DoctorService - Part 3

```java
List<DoctorResponse> getDoctors(
    Long departmentId, String search);

List<DoctorResponse> getAllDoctors();

DoctorResponse createDoctor(
    CreateDoctorRequest request);

DoctorResponse updateDoctor(
    Long doctorId, UpdateDoctorRequest request);

DoctorResponse updateDoctorStatus(
    Long doctorId, DoctorStatusRequest request);

SlotResponse getAvailableSlots(
    Long doctorId, LocalDate date);

DoctorProfileResponse getProfile(Long userId);

DoctorProfileResponse updateProfile(
    Long userId, DoctorProfileRequest request);
```

### ScheduleService - Part 3

```java
ScheduleResponse getSchedule(Long userId);

ScheduleResponse updateSchedule(
    Long userId, ScheduleRequest request);
```

### LeaveService - Part 3

```java
LeaveResponse applyLeave(
    Long userId, LeaveRequestDto request);

List<LeaveResponse> getDoctorLeaves(Long userId);

List<LeaveResponse> getAllLeaves(
    LeaveStatus status);

LeaveResponse updateLeaveStatus(
    Long leaveId, LeaveStatusRequest request);
```

### PrescriptionService - Part 3

```java
PrescriptionResponse createPrescription(
    Long userId, PrescriptionRequest request);

List<PrescriptionResponse> getPatientPrescriptions(
    Long userId);

PatientHistoryResponse getPatientHistory(
    Long doctorUserId, Long patientId);
```

### PaymentService - Part 3

```java
PaymentResponse makePayment(
    Long userId, PaymentRequest request);

List<PaymentResponse> getPatientPayments(
    Long userId);
```

### PatientService - Part 3

```java
PatientProfileResponse getProfile(Long userId);

PatientProfileResponse updateProfile(
    Long userId, PatientProfileRequest request);
```

### DashboardService - Part 3

```java
PatientDashboardResponse getPatientDashboard(
    Long userId);

DoctorDashboardResponse getDoctorDashboard(
    Long userId);

AdminDashboardResponse getAdminDashboard();

AnalyticsResponse getAnalytics(
    LocalDate startDate, LocalDate endDate);
```

### DepartmentService - Part 3

```java
List<DepartmentResponse> getDepartments();

DepartmentResponse createDepartment(
    DepartmentRequest request);

DepartmentResponse updateDepartment(
    Long departmentId, DepartmentRequest request);
```

### TreatmentService - Part 3

```java
List<TreatmentResponse> getTreatments();
```

All userId parameters refer to the authenticated
account ID, not the patient or doctor profile ID.

Optional filters may be null.

DTO field names must match the JSON examples.

## 11. Business Rules

1. Default appointment duration is 30 minutes.
2. Default annual leave limit is 12 days.
3. Leave days are calculated inclusively.
4. Prevent double booking using transactional checks
   and database constraints.
5. Prevent appointments in the past.
6. Prevent booking during approved leave.
7. Prevent booking outside working hours.
8. Prevent duplicate successful payments.
9. Public registration creates patients only.
10. Only Super Admin can create doctors.
11. Passwords must be hashed using BCrypt.
12. Prescriptions require a completed appointment.
13. Doctors can access only authorized patient records.
14. Patients can access only their own records.
15. Payments are simulated.
16. JWT expiration is 24 hours for the prototype.
17. Approved leave identifies affected appointments.
18. Admin must reschedule affected appointments.
19. Rescheduled appointments reserve the new slot.
20. Inactive doctors cannot log in or receive bookings.
21. Treatment must belong to the doctor's department.
22. Treatment price determines the appointment amount.
23. Historical appointment amounts remain unchanged.
24. Use fictional patient data for demonstration.
25. Do not expose password hashes in API responses.

## 12. Frontend Axios Configuration

File: frontend/src/api/client.ts

```typescript
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "/api",

  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization =
      `Bearer ${token}`;
  }

  return config;
});

export default api;
```

Example:

```typescript
const response = await api.get("/doctors");
const doctors = response.data.data;
```

Login:

```typescript
const response = await api.post(
  "/auth/login",
  { email, password }
);

localStorage.setItem(
  "token",
  response.data.data.token
);
```

Use Vite proxy for development:

```typescript
server: {
  port: 5173,
  proxy: {
    "/api": {
      target: "http://localhost:8080",
      changeOrigin: true
    }
  }
}
```

For Docker, configure the frontend web server
to proxy /api to the backend container.

Local storage is used only for the hackathon prototype.

## 13. Project Folder Structure

```text
Smart-Hospital-Management-System/
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── backend/
│   ├── src/main/java/com/medisync/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── security/
│   │   ├── config/
│   │   ├── exception/
│   │   ├── entity/
│   │   ├── repository/
│   │   ├── enums/
│   │   ├── service/
│   │   └── MedisyncApplication.java
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── src/test/
│   ├── Dockerfile
│   └── pom.xml
├── database/
│   └── seed.sql
├── API_CONTRACT.md
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 14. GitHub Branch Strategy

- main: Final integrated application.
- frontend: Part 1 development.
- backend: Part 2 development.
- database-services: Part 3 development.

Part 2 must initialize the Spring Boot project first.

Part 3 must use the same Spring Boot project.
Do not create a separate backend application.

## 15. Integration Rules

1. All members must follow this API contract.
2. Do not change endpoints without informing the team.
3. Do not change DTO fields without informing the team.
4. Use the same enum values everywhere.
5. Use mock data matching API responses until APIs are ready.
6. Test backend APIs using Postman.
7. Write JUnit tests for backend functionality.
8. Use environment variables for database credentials.
9. Never commit passwords or JWT secrets.
10. Never commit real patient medical information.
11. Integrate and test all three roles together.
12. Keep this document updated whenever changes are agreed.

## 16. Contract Approval

Version: 1.0

Status: Proposed - pending team confirmation.

Confirm these configurable defaults before development:
- Appointment duration: 30 minutes.
- Annual leave limit: 12 days.
- JWT expiration: 24 hours.
- Payment: Simulated.
- Pricing: Treatment-based.

All team members must approve changes to shared
API and service contracts before implementation.
