# SAM Channel – Backend Documentation

## 1. Project Overview
**SAM Channel** is a company communication and broadcast platform inspired by WhatsApp Channels. It provides a reliable one-way broadcast channel model where channel administrators publish announcements, job/internship opportunities, critical updates, and external application links to subscribed employees and members.

- **Broadcast Model:** Channel administrators post updates; users view content, react, and click links.
- **Phase Implemented:** **Phase 2 – Authentication & Role Foundation**.

---

## 2. Technology Stack
| Component | Technology | Version |
| :--- | :--- | :--- |
| **Language** | Java | **21 (LTS)** |
| **Framework** | Spring Boot | **4.1.2** (Spring Framework 7.0.10) |
| **Build Tool** | Apache Maven | **3.9.16** |
| **Database** | MongoDB | Spring Data MongoDB 2026.0.2 |
| **Security** | Spring Security & JJWT | JJWT 0.12.6, BCrypt (strength 12) |
| **Email Delivery** | Spring Boot Starter Mail | Jakarta Mail / SMTP TLS |
| **Validation** | Jakarta Bean Validation | Hibernate Validator 9.x |
| **Testing** | JUnit 5 & Mockito | 38 automated unit & integration tests |

---

## 3. Package Structure
Located inside `sam-channel-backend/src/main/java/com/samchannel/sam_channel_backend`:
```
com.samchannel.sam_channel_backend
│
├── config/
│   ├── CorsConfig.java                  # CORS policy for frontend origin
│   ├── SecurityConfig.java              # Stateless Spring Security filter chain & beans
│   └── SuperAdminBootstrap.java         # Initial Super Admin seed on startup
│
├── controller/
│   └── AuthController.java              # REST endpoints (/api/auth/*)
│
├── dto/
│   ├── request/
│   │   ├── SendOtpRequest.java          # Validates email format
│   │   ├── RegisterRequest.java         # Name, email, OTP, password, confirmPassword
│   │   └── LoginRequest.java            # Email and password
│   └── response/
│       ├── ApiResponse.java             # Standard wrapper: success, message, data
│       ├── AuthResponse.java            # Access token, tokenType, and UserResponse
│       └── UserResponse.java            # Safe user projection (id, name, email, role)
│
├── entity/
│   ├── EmailOtp.java                    # MongoDB document for OTP hash & rate limits
│   └── User.java                        # MongoDB document for users & roles
│
├── enums/
│   └── Role.java                        # SUPER_ADMIN, CHANNEL_ADMIN, USER
│
├── exception/
│   ├── ApiException.java                # Base runtime API exception
│   ├── ResourceAlreadyExistsException.java # 409 Conflict (e.g. duplicate email)
│   ├── InvalidCredentialsException.java # 401 Unauthorized
│   ├── InvalidOtpException.java         # 400 Bad Request (expired/incorrect OTP)
│   ├── OtpCooldownException.java        # 429 Too Many Requests (60s resend cooldown)
│   ├── AccountDisabledException.java    # 403 Forbidden (disabled accounts)
│   └── GlobalExceptionHandler.java      # Centralized @RestControllerAdvice
│
├── repository/
│   ├── EmailOtpRepository.java          # MongoDB repository for OTPs
│   └── UserRepository.java              # MongoDB repository for users
│
├── security/
│   ├── CustomUserDetails.java           # Bridges User document to Spring UserDetails
│   ├── CustomUserDetailsService.java    # Loads user by normalized email
│   ├── CustomAccessDeniedHandler.java   # 403 JSON handler
│   ├── JwtAuthenticationEntryPoint.java # 401 JSON handler
│   └── JwtAuthenticationFilter.java     # Per-request Bearer token extractor & validator
│
├── service/
│   ├── AuthService.java                 # Coordinates OTP, registration, login, profile
│   ├── EmailService.java                # SMTP email delivery with HTML template
│   ├── JwtService.java                  # Token generation, claims, and HMAC validation
│   ├── OtpService.java                  # OTP generation, BCrypt hash, rate limiting
│   └── UserService.java                 # User data access and DTO mappings
│
└── SamChannelBackendApplication.java    # Spring Boot entry point
```

---

## 4. Roles and Permissions Matrix
| Role | Can Register Publicly? | Capabilities & Scope |
| :--- | :---: | :--- |
| **USER** | **Yes** | Verified via email OTP. Can join public channels, request to join private channels, view posts, react, click links. Cannot publish content. |
| **CHANNEL_ADMIN** | **No** | Assigned to specific channels by `SUPER_ADMIN` in Phase 3. Can publish posts, manage channel feed, approve/reject join requests for assigned channel. |
| **SUPER_ADMIN** | **No** | Bootstrapped securely via environment variables. Creates public/private channels and assigns Channel Admins. |

---

## 5. Environment Variables & Configuration
Credentials and environment-specific settings are externalized:

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `MONGODB_URI` | `mongodb://localhost:27017/sam_channel` | MongoDB connection URI |
| `MONGODB_DATABASE` | `sam_channel` | MongoDB database name |
| `JWT_SECRET` | *(Secure 256-bit fallback key)* | HMAC-SHA256 signing secret key |
| `JWT_EXPIRATION` | `86400000` (24 hours in ms) | JWT lifespan in milliseconds |
| `MAIL_HOST` | `smtp.gmail.com` | SMTP server host |
| `MAIL_PORT` | `587` | SMTP server port |
| `MAIL_USERNAME` | *(empty)* | SMTP username (e.g. your Gmail) |
| `MAIL_PASSWORD` | *(empty)* | SMTP App Password (not your account password) |
| `MAIL_FROM` | `noreply@samchannel.com` | From address in outbound emails |
| `SUPER_ADMIN_NAME` | `Super Admin` | Initial Super Admin name |
| `SUPER_ADMIN_EMAIL` | *(empty)* | Initial Super Admin email |
| `SUPER_ADMIN_PASSWORD` | *(empty)* | Initial Super Admin password (BCrypt hashed) |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | Allowed CORS origin for React frontend |

### Setting Environment Variables in Windows PowerShell
```powershell
$env:MONGODB_URI="mongodb://localhost:27017/sam_channel"
$env:JWT_SECRET="YourVeryLongAndSecure256BitSecretKeyHere1234567890"
$env:MAIL_HOST="smtp.gmail.com"
$env:MAIL_PORT="587"
$env:MAIL_USERNAME="youremail@gmail.com"
$env:MAIL_PASSWORD="your-16-char-app-password"
$env:MAIL_FROM="noreply@samchannel.com"
$env:SUPER_ADMIN_NAME="Super Admin"
$env:SUPER_ADMIN_EMAIL="admin@samchannel.com"
$env:SUPER_ADMIN_PASSWORD="Admin@SecurePassword2026"
$env:FRONTEND_ORIGIN="http://localhost:3000"
```

---

## 6. End-to-End Workflows

### A. OTP Verification Workflow
1. User provides email via `POST /api/auth/send-otp`.
2. Input is validated and normalized to lowercase.
3. System ensures email is not already registered.
4. Checks 60-second cooldown from the last issued OTP.
5. Invalidates any prior active OTPs for this email.
6. Generates a cryptographically secure 6-digit random number using `SecureRandom`.
7. Hashes OTP using BCrypt and saves in `email_otps` with a 5-minute validity (`expiresAt`) and 10-minute MongoDB TTL index.
8. Sends professional HTML email with the code.
9. Responds with generic safe confirmation: `"If the address is eligible, an OTP has been sent."` (Plain OTP is never returned).

### B. User Registration Workflow
1. User submits `name`, `email`, `otp`, `password`, `confirmPassword` to `POST /api/auth/register`.
2. Validates password complexity: minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 digit, and 1 special character.
3. Verifies `password` equals `confirmPassword`.
4. Checks email uniqueness in MongoDB.
5. Verifies OTP against stored BCrypt hash:
   - Rejects if expired.
   - Rejects if attempts exceed 5 (with remaining attempt feedback).
   - Consumes OTP atomically (`consumed = true`) to prevent replay attacks.
6. Hashes password using BCrypt (cost factor 12).
7. Automatically assigns `Role.USER`.
8. Saves user to `users` collection and returns `201 Created` with `UserResponse` (password and OTP are omitted).

### C. Login Workflow
1. User submits `email` and `password` to `POST /api/auth/login`.
2. Normalizes email and retrieves user record.
3. Verifies BCrypt password hash.
4. Checks `enabled` status.
5. Generates signed JWT token with claims: `id` (User ID), `email`, `role`, and `sub`.
6. Returns `200 OK` with `accessToken`, `tokenType: "Bearer"`, and `UserResponse`.

### D. Current User (`/api/auth/me`)
1. Client sends `Authorization: Bearer <accessToken>`.
2. `JwtAuthenticationFilter` validates token signature and expiration.
3. Loads user details from database into `SecurityContextHolder`.
4. Endpoint reads principal identity and returns user profile.

---

## 7. API Endpoint Contracts (For Frontend Integration)

### 1. Send OTP
- **URL:** `/api/auth/send-otp`
- **Method:** `POST`
- **Auth:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "email": "user@example.com"
}
```
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "If the address is eligible, an OTP has been sent."
}
```
- **Error Responses:**
  - `400 Bad Request` (Invalid email format)
  - `409 Conflict` (Email already registered)
  - `429 Too Many Requests` (Resend cooldown active, e.g. "Please wait 45 seconds before requesting another OTP")

---

### 2. Register
- **URL:** `/api/auth/register`
- **Method:** `POST`
- **Auth:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "Alex Morgan",
  "email": "user@example.com",
  "otp": "654321",
  "password": "Password@123",
  "confirmPassword": "Password@123"
}
```
- **Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": "67484df3a1b2c3d4e5f60789",
    "name": "Alex Morgan",
    "email": "user@example.com",
    "role": "USER"
  }
}
```
- **Error Responses:**
  - `400 Bad Request` (Invalid/expired OTP, password mismatch, or weak password)
  - `409 Conflict` (Email already registered)

---

### 3. Login
- **URL:** `/api/auth/login`
- **Method:** `POST`
- **Auth:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "user": {
      "id": "67484df3a1b2c3d4e5f60789",
      "name": "Alex Morgan",
      "email": "user@example.com",
      "role": "USER"
    }
  }
}
```
- **Error Responses:**
  - `401 Unauthorized` (Invalid email or password)
  - `403 Forbidden` (Account is disabled)

---

### 4. Get Current User
- **URL:** `/api/auth/me`
- **Method:** `GET`
- **Auth:** Requires JWT Bearer Token
- **Headers:** `Authorization: Bearer <accessToken>`
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User details fetched successfully",
  "data": {
    "id": "67484df3a1b2c3d4e5f60789",
    "name": "Alex Morgan",
    "email": "user@example.com",
    "role": "USER"
  }
}
```
- **Error Responses:**
  - `401 Unauthorized` (Missing, invalid, or expired JWT token)

---

## 8. Postman Testing Sequence

Follow this step-by-step sequence in Postman:

1. **Step 1: Request Registration OTP**
   - **Method:** `POST`
   - **URL:** `http://localhost:8080/api/auth/send-otp`
   - **Body (raw JSON):**
     ```json
     { "email": "testuser@yourdomain.com" }
     ```
   - **Expected Status:** `200 OK`.

2. **Step 2: Check Email Inbox**
   - Open recipient inbox and retrieve the 6-digit code.

3. **Step 3: Register User with OTP**
   - **Method:** `POST`
   - **URL:** `http://localhost:8080/api/auth/register`
   - **Body (raw JSON):**
     ```json
     {
       "name": "Test User",
       "email": "testuser@yourdomain.com",
       "otp": "ENTER_YOUR_6_DIGIT_OTP",
       "password": "TestPassword@123",
       "confirmPassword": "TestPassword@123"
     }
     ```
   - **Expected Status:** `201 Created`. Role will be `USER`.

4. **Step 4: Verify MongoDB Document**
   - In MongoDB Compass or `mongosh`:
     ```javascript
     use sam_channel
     db.users.find({ email: "testuser@yourdomain.com" })
     ```
   - Confirm password is a `$2a$12$...` BCrypt hash.

5. **Step 5: User Login**
   - **Method:** `POST`
   - **URL:** `http://localhost:8080/api/auth/login`
   - **Body (raw JSON):**
     ```json
     {
       "email": "testuser@yourdomain.com",
       "password": "TestPassword@123"
     }
     ```
   - **Expected Status:** `200 OK`.
   - Copy `data.accessToken` from the response.

6. **Step 6: Access Current User Profile**
   - **Method:** `GET`
   - **URL:** `http://localhost:8080/api/auth/me`
   - **Headers:**
     - `Authorization`: `Bearer <COPIED_ACCESS_TOKEN>`
   - **Expected Status:** `200 OK`. Returns profile of `testuser@yourdomain.com`.

7. **Step 7: Negative Tests**
   - Request `/api/auth/me` without Authorization header -> Expect `401 Unauthorized`.
   - Send tampered token -> Expect `401 Unauthorized`.
   - Re-attempt registration with same email -> Expect `409 Conflict`.
   - Request OTP twice within 60 seconds -> Expect `429 Too Many Requests`.

---

## 9. Running Backend & Automated Tests

### Build & Run Tests
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.12"
cd sam-channel-backend
D:\apache-maven-3.9.16\bin\mvn.cmd clean test
```

### Run the Spring Boot Application
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.12"
cd sam-channel-backend
D:\apache-maven-3.9.16\bin\mvn.cmd spring-boot:run
```

---

## 10. Automated Test Results Summary
Executed via Maven Surefire:
- **Total Tests:** 38
- **Failures:** 0
- **Errors:** 0
- **Skipped:** 0
- **Build Status:** `BUILD SUCCESS`

### Test Coverage Highlights:
- `OtpServiceTest` (10 tests): OTP generation, expiration, 60s cooldown, BCrypt hashing, attempt count increment, max 5 attempts lockout, invalidation of prior OTPs, duplicate registration rejection, email delivery error propagation.
- `AuthServiceTest` (9 tests): Registration assigning `USER` role, password hashing, password mismatch rejection, duplicate email conflict, login with valid credentials, incorrect password, disabled account rejection, current user retrieval.
- `JwtServiceTest` (4 tests): JWT token generation with claims (`id`, `email`, `role`), validation, signature verification, expiration check, claim extraction.
- `AuthControllerTest` (8 tests): Full REST contract testing with MockMvc, HTTP 200, 201, 400, 401, 409 status codes, validation constraint checks.
- `SuperAdminBootstrapTest` (3 tests): Initial seed of Super Admin, idempotency check, existing password protection, skipping on missing credentials.
- `JwtAuthenticationFilterTest` (3 tests): Bearer token parsing, SecurityContext authentication injection, rejection of invalid tokens.
- `SamChannelBackendApplicationTests` (1 test): Application context and repository wiring.

---

## 11. Prerequisites for Live Execution
1. **MongoDB Service:** Ensure MongoDB is running on `127.0.0.1:27017` (or provide `MONGODB_URI` pointing to your MongoDB Atlas cluster).
2. **SMTP Credentials:** If testing real email delivery, set `MAIL_USERNAME` and `MAIL_PASSWORD` with a valid Gmail App Password or organizational SMTP server. If omitted, the application will attempt to connect to localhost SMTP.
