# MediSync – Smart Hospital Management System Backend

## Overview

MediSync is a Smart Hospital Management System designed to manage patients, doctors, appointments, prescriptions, payments, leave requests and hospital administration.

## Technology Stack

- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- MySQL
- JWT Authentication
- BCrypt Password Encryption
- Jakarta Validation
- Maven
- Swagger / OpenAPI
- JUnit and Mockito
- Docker

## Backend Architecture

```text
Frontend (React)
       |
 REST API Requests
       |
Spring Security + JWT
       |
   Controllers
       |
Service Interfaces
       |
Service Implementations
       |
   Repositories
       |
  MySQL Database
```

## Project Structure

```text
backend/
├── src/
│   ├── main/
│   │   ├── java/com/medisync/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── enums/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── security/
│   │   │   ├── service/
│   │   │   └── MedisyncApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
├── Dockerfile
├── .dockerignore
├── pom.xml
├── mvnw
├── mvnw.cmd
└── README.md
```

## Backend Components

- 14 REST controllers
- 38 API endpoints
- 42 DTO classes
- 11 service interfaces
- JWT authentication infrastructure
- Role-based authorization
- Request validation
- Global exception handling
- Swagger documentation
- 40 independent test cases
- Multi-stage Docker configuration

Test execution and Docker build results must be verified before release.

## User Roles

| Role | Responsibilities |
|---|---|
| PATIENT | Book appointments, view prescriptions and make payments |
| DOCTOR | Manage appointments, schedules, leaves and prescriptions |
| SUPER_ADMIN | Manage doctors, departments, leaves and hospital analytics |

## Database Configuration

Database name:

```sql
CREATE DATABASE IF NOT EXISTS hospital_management_db;
```

Required environment variables:

```text
DB_USERNAME
DB_PASSWORD
JWT_SECRET
```

Optional environment variable:

```text
DB_URL
```

Default database URL:

```text
jdbc:mysql://localhost:3306/hospital_management_db
```

Never commit actual database passwords or JWT secrets.

## Running the Backend

Configure environment variables using PowerShell:

```powershell
$env:DB_USERNAME="root"

$env:DB_PASSWORD=[System.Net.NetworkCredential]::new("", (Read-Host "Enter MySQL password" -AsSecureString)).Password

$key = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($key)
$rng.Dispose()

$env:JWT_SECRET=[Convert]::ToBase64String($key)
```

Start the backend:

```powershell
.\mvnw.cmd spring-boot:run
```

The complete application requires database entities, repositories and service implementations.

Backend URL:

```text
http://localhost:8080
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

## API Modules

| Module | Base Endpoint |
|---|---|
| Authentication | /api/auth |
| Patient | /api/patient |
| Doctor | /api/doctor |
| Super Admin | /api/admin |
| Appointments | /api/appointments |
| Payments | /api/payments |
| Doctors Catalog | /api/doctors |
| Departments | /api/departments |
| Treatments | /api/treatments |

Refer to the root API_CONTRACT.md for detailed request and response structures.

## Authentication

Protected endpoints require a JWT Bearer token.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Testing

Run independent controller and security tests:

```powershell
.\mvnw.cmd "-Dtest=AuthControllerTest,PatientControllerTest,AdminControllerTest,JwtUtilTest,DoctorControllerTest,AppointmentControllerTest,JwtAuthenticationFilterTest,SecurityConfigTest" test
```

Run the complete test suite after integration:

```powershell
.\mvnw.cmd clean test
```

## Docker

Build the backend image:

```powershell
docker build -t medisync-backend:1.0 .
```

The container requires database connectivity, environment variables and completed service implementations.

## Team Responsibilities

### Member 1 – Frontend

- React user interface
- Patient portal
- Doctor portal
- Super Admin portal
- Axios API integration
- Form validation
- Dashboard visualization

### Member 2 – Backend and Security

- REST controllers
- DTOs
- Service interfaces
- JWT authentication
- Spring Security
- Database-backed authentication implementation
- Exception handling
- Swagger
- Controller and security testing
- Backend Dockerfile

### Member 3 – Database and Business Logic

- JPA entities
- Repository interfaces
- MySQL database
- Business service implementations
- Appointment conflict prevention
- Leave management
- Prescription management
- Payment processing
- Hospital analytics
- Docker Compose

## Pending Integration

- Database entities and repositories
- Business service implementations
- Database-backed authentication
- Account status enforcement
- Frontend and backend integration
- End-to-end testing
- Docker Compose integration

## Security Guidelines

- Store passwords using BCrypt.
- Never expose password hashes through API responses.
- Enforce resource ownership in service implementations.
- Validate doctor availability before booking appointments.
- Prevent unauthorized access to patient medical records.
- Verify account status during authentication and protected requests.
- Use synthetic patient data for hackathon demonstrations.

## Project Repository

https://github.com/SiddarthaGurrala/Smart-Hospital-Management-System

Developed as part of the HCLTech Hackathon.

## Backend Implementation Status

### Completed by Member 2

- Spring Boot backend architecture
- 42 DTO classes with request validation
- 14 REST controllers
- 38 REST API endpoint definitions
- 11 service interfaces
- Database-backed authentication implementation
- BCrypt password hashing
- JWT token generation and validation
- Role-based access control
- Database-backed account status verification
- Global exception handling
- Swagger/OpenAPI configuration
- MySQL configuration
- Backend Dockerfile
- 52 passing JUnit and Mockito tests

## Authentication Entities

The following entities are already implemented:

- User.java
- Patient.java
- Doctor.java
- Department.java

## Existing Repositories

- UserRepository.java
- PatientRepository.java
- DoctorRepository.java
- DepartmentRepository.java

## Existing Enums

- Role.java
- Gender.java
- DoctorStatus.java

## Authentication APIs

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated |

Public registration is restricted to patients.

## Test Results

- Total tests: 52
- Passed: 52
- Failures: 0
- Errors: 0
- Skipped: 0
- Build status: SUCCESS

## Docker

Docker image: medisync-backend:1.0

Build command:

    docker build -t medisync-backend:1.0 .

Docker image build verified successfully.

## Member 3 - Remaining Responsibilities

### Remaining Entities

- Treatment.java
- DoctorSchedule.java
- Appointment.java
- LeaveRequest.java
- Prescription.java
- PrescriptionItem.java
- Payment.java

### Remaining Repositories

- TreatmentRepository.java
- DoctorScheduleRepository.java
- AppointmentRepository.java
- LeaveRequestRepository.java
- PrescriptionRepository.java
- PrescriptionItemRepository.java
- PaymentRepository.java

### Remaining Enums

- AppointmentStatus.java
- LeaveStatus.java
- PaymentStatus.java
- PaymentMethod.java

### Service Implementations

Create implementations inside service/impl:

- AppointmentServiceImpl.java
- DoctorServiceImpl.java
- ScheduleServiceImpl.java
- LeaveServiceImpl.java
- PrescriptionServiceImpl.java
- PaymentServiceImpl.java
- PatientServiceImpl.java
- DashboardServiceImpl.java
- DepartmentServiceImpl.java
- TreatmentServiceImpl.java

AuthServiceImpl.java is already implemented.

### Additional Responsibilities

- Appointment slot availability
- Double-booking prevention
- Doctor working hours
- Leave limits and approval
- Appointment rescheduling
- Patient medical history
- Prescription management
- Simulated payment processing
- Dashboard analytics
- Super Admin account initialization
- Database seed data
- Docker Compose configuration

## Integration Guidelines

- Follow API_CONTRACT.md.
- Reuse existing entities, repositories and enums.
- Implement the existing service interfaces.
- Do not duplicate existing classes.
- Maintain existing DTO field names.
- Use authenticated user IDs for authorization.
- Enforce patient and doctor data ownership.
- Do not commit passwords or JWT secrets.

## Pending Integration Verification

- Full Spring Boot application startup
- Actual MySQL registration and login
- Database relationship verification
- Business service testing
- Frontend and backend integration
- End-to-end API testing
- Docker Compose execution

Member 2's selected unit and security tests have passed.
Full application readiness depends on the remaining
business service implementations and integration testing.
