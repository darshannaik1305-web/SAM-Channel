# SAM Channel – Backend Documentation

## 1. Project Overview
**SAM Channel** is a company communication and broadcast platform inspired by WhatsApp Channels. It provides a reliable one-way broadcast channel model where channel administrators publish announcements, job/internship opportunities, critical updates, and external application links to subscribed employees and members.

- **Broadcast Model:** Channel administrators post updates; users view content, react, and click links.
- **Phases Implemented:**
  - **Phase 1:** Foundation & Project Architecture.
  - **Phase 2:** Authentication, Roles, Email OTP & Security Foundation.
  - **Phase 3:** Channel Management & Scoped Channel Admin Assignments.

---

## 2. Technology Stack
| Component | Technology | Version |
| :--- | :--- | :--- |
| **Language** | Java | **21 (LTS)** |
| **Framework** | Spring Boot | **4.1.2** (Spring Framework 7.0.10) |
| **Build Tool** | Apache Maven | **3.9.16** |
| **Database** | MongoDB | Spring Data MongoDB 2026.0.2 / MongoDB Atlas |
| **Security** | Spring Security & JJWT | JJWT 0.12.6, BCrypt (strength 12) |
| **Email Delivery** | Spring Boot Starter Mail | Jakarta Mail / SMTP TLS |
| **Validation** | Jakarta Bean Validation | Hibernate Validator 9.x |
| **Testing** | JUnit 5 & Mockito | 64 automated unit & integration tests (0 failures) |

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
│   ├── AuthController.java              # REST endpoints (/api/auth/*)
│   └── ChannelController.java           # Channel REST endpoints (/api/channels/*)
│
├── dto/
│   ├── request/
│   │   ├── SendOtpRequest.java          # Validates email format
│   │   ├── RegisterRequest.java         # Name, email, OTP, password, confirmPassword
│   │   ├── LoginRequest.java            # Email and password
│   │   ├── CreateChannelRequest.java    # Channel name, description, channelType
│   │   └── AssignChannelAdminRequest.java # Target user ID to assign as admin
│   └── response/
│       ├── ApiResponse.java             # Standard wrapper: success, message, data
│       ├── AuthResponse.java            # Access token, tokenType, and UserResponse
│       ├── UserResponse.java            # Safe user projection (id, name, email, role)
│       ├── ChannelResponse.java         # Channel metadata projection
│       └── ChannelAdminResponse.java    # Assigned channel admin profile (without credentials)
│
├── entity/
│   ├── User.java                        # MongoDB document for users & roles
│   ├── EmailOtp.java                    # MongoDB document for OTP hash & rate limits
│   ├── Channel.java                     # MongoDB document for broadcast channels
│   └── ChannelAdminAssignment.java      # Scoped assignment relationship document
│
├── enums/
│   ├── Role.java                        # SUPER_ADMIN, CHANNEL_ADMIN, USER
│   └── ChannelType.java                 # PUBLIC, PRIVATE
│
├── exception/
│   ├── ApiException.java                # Base runtime API exception
│   ├── ResourceNotFoundException.java   # 404 Not Found (e.g. missing channel or user)
│   ├── ResourceAlreadyExistsException.java # 409 Conflict (duplicate email, channel, assignment)
│   ├── BadRequestException.java         # 400 Bad Request (invalid roles, IDs)
│   ├── InvalidCredentialsException.java # 401 Unauthorized
│   ├── InvalidOtpException.java         # 400 Bad Request (expired/incorrect OTP)
│   ├── OtpCooldownException.java        # 429 Too Many Requests (60s resend cooldown)
│   ├── AccountDisabledException.java    # 403 Forbidden (disabled accounts)
│   ├── EmailDeliveryException.java      # 500 Internal Server Error (SMTP errors)
│   └── GlobalExceptionHandler.java      # Centralized @RestControllerAdvice
│
├── repository/
│   ├── UserRepository.java              # MongoDB repository for users
│   ├── EmailOtpRepository.java          # MongoDB repository for OTPs
│   ├── ChannelRepository.java           # MongoDB repository for channels
│   └── ChannelAdminAssignmentRepository.java # MongoDB repository for channel admins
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
│   ├── ChannelService.java              # Channel creation, retrieval, and admin assignment
│   ├── EmailService.java                # SMTP email delivery with HTML template
│   ├── JwtService.java                  # Token generation, claims, and HMAC validation
│   ├── OtpService.java                  # OTP generation, BCrypt hash, rate limiting
│   └── UserService.java                 # User data access and DTO mappings
│
└── SamChannelBackendApplication.java    # Spring Boot entry point
```

---

## 4. Database Architecture & Collections

### A. Collection: `channels`
Represents broadcast channels created by a `SUPER_ADMIN`.
- **`id`** (`String` / ObjectId): Unique identifier.
- **`name`** (`String`): Channel title. Enforced unique (case-insensitive in business logic + unique index).
- **`description`** (`String`): Purpose of the channel.
- **`channelType`** (`ChannelType`): `PUBLIC` or `PRIVATE`.
- **`createdBy`** (`String`): User ID of the creating Super Admin (derived securely from the JWT session).
- **`createdAt`** (`Instant`): Creation timestamp.
- **`updatedAt`** (`Instant`): Last update timestamp.
- **`active`** (`boolean`): Active status flag (default `true`).

### B. Collection: `channel_admin_assignments`
Enforces channel-scoped administration without altering the user's global role.
- **`id`** (`String` / ObjectId): Unique assignment record ID.
- **`channelId`** (`String`): Reference to `channels.id`.
- **`userId`** (`String`): Reference to `users.id`.
- **`assignedBy`** (`String`): Super Admin User ID who granted the assignment.
- **`assignedAt`** (`Instant`): Timestamp of the assignment.
- **Index:** Compound unique index on `{ channelId: 1, userId: 1 }` to prevent duplicate assignments at both application and database layers.

### C. Scoped Channel-Admin Authorization Explained
Rather than mutating a user's role to a global `CHANNEL_ADMIN` inside the `users` table:
1. The user's account remains `Role.USER` in `users`.
2. Their administrative authority is strictly isolated to specific channels via the `channel_admin_assignments` table.
3. This ensures:
   - A user can administer Channel A without gaining privileges over Channel B.
   - The user retains normal member behavior in all other channels.
   - A single user can administer multiple channels simultaneously.
   - A single channel can have multiple independent admins.
   - Global `SUPER_ADMIN` accounts are prevented from being assigned as Channel Admins.

---

## 5. Phase 3 API Endpoint Documentation

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/channels` | `SUPER_ADMIN` | Create a new channel (PUBLIC / PRIVATE) |
| `GET` | `/api/channels` | `Authenticated` | List all channels |
| `GET` | `/api/channels/{channelId}` | `Authenticated` | Get channel details by ID |
| `POST` | `/api/channels/{channelId}/admins` | `SUPER_ADMIN` | Assign an existing USER as Channel Admin |
| `GET` | `/api/channels/{channelId}/admins` | `SUPER_ADMIN` | List all admins assigned to a channel |

---

### Endpoint 1: Create Channel
- **URL:** `POST /api/channels`
- **Auth:** Requires JWT with `ROLE_SUPER_ADMIN`
- **Headers:** 
  - `Content-Type: application/json`
  - `Authorization: Bearer <SUPER_ADMIN_JWT>`
- **Request Body (Public Channel):**
```json
{
  "name": "Company Announcements",
  "description": "Official company announcements and updates.",
  "channelType": "PUBLIC"
}
```
- **Request Body (Private Channel):**
```json
{
  "name": "Management Updates",
  "description": "Private channel for leadership communications.",
  "channelType": "PRIVATE"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Channel created successfully",
  "data": {
    "id": "67484df3a1b2c3d4e5f60789",
    "name": "Company Announcements",
    "description": "Official company announcements and updates.",
    "channelType": "PUBLIC",
    "createdBy": "67484cf0a1b2c3d4e5f60001",
    "createdAt": "2026-11-30T10:00:00Z",
    "updatedAt": "2026-11-30T10:00:00Z",
    "active": true
  }
}
```
- **Error Responses:**
  - `400 Bad Request` (Missing name, invalid channel type)
  - `401 Unauthorized` (Missing or invalid JWT token)
  - `403 Forbidden` (User does not hold `SUPER_ADMIN` role)
  - `409 Conflict` (Channel name already exists)

---

### Endpoint 2: Get All Channels
- **URL:** `GET /api/channels`
- **Auth:** Requires JWT (any authenticated user: `USER`, `CHANNEL_ADMIN`, or `SUPER_ADMIN`)
- **Headers:** `Authorization: Bearer <JWT>`
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Channels retrieved successfully",
  "data": [
    {
      "id": "67484df3a1b2c3d4e5f60789",
      "name": "Company Announcements",
      "description": "Official company announcements and updates.",
      "channelType": "PUBLIC",
      "createdBy": "67484cf0a1b2c3d4e5f60001",
      "createdAt": "2026-11-30T10:00:00Z",
      "updatedAt": "2026-11-30T10:00:00Z",
      "active": true
    }
  ]
}
```

---

### Endpoint 3: Get Channel by ID
- **URL:** `GET /api/channels/{channelId}`
- **Auth:** Requires JWT (any authenticated user)
- **Headers:** `Authorization: Bearer <JWT>`
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Channel details retrieved successfully",
  "data": {
    "id": "67484df3a1b2c3d4e5f60789",
    "name": "Company Announcements",
    "description": "Official company announcements and updates.",
    "channelType": "PUBLIC",
    "createdBy": "67484cf0a1b2c3d4e5f60001",
    "createdAt": "2026-11-30T10:00:00Z",
    "updatedAt": "2026-11-30T10:00:00Z",
    "active": true
  }
}
```
- **Error Responses:**
  - `404 Not Found` (Channel does not exist)

---

### Endpoint 4: Assign Channel Admin
- **URL:** `POST /api/channels/{channelId}/admins`
- **Auth:** Requires JWT with `ROLE_SUPER_ADMIN`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: Bearer <SUPER_ADMIN_JWT>`
- **Request Body:**
```json
{
  "userId": "67484ef1a1b2c3d4e5f60555"
}
```
- **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Channel admin assigned successfully",
  "data": {
    "userId": "67484ef1a1b2c3d4e5f60555",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "USER",
    "assignedAt": "2026-11-30T10:15:00Z"
  }
}
```
- **Error Responses:**
  - `400 Bad Request` (Attempting to assign a `SUPER_ADMIN` or invalid user role)
  - `403 Forbidden` (User does not hold `SUPER_ADMIN` role)
  - `404 Not Found` (Channel or User does not exist)
  - `409 Conflict` (User is already an assigned admin for this channel)

---

### Endpoint 5: Get Assigned Channel Admins
- **URL:** `GET /api/channels/{channelId}/admins`
- **Auth:** Requires JWT with `ROLE_SUPER_ADMIN`
- **Headers:** `Authorization: Bearer <SUPER_ADMIN_JWT>`
- **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Assigned channel admins retrieved successfully",
  "data": [
    {
      "userId": "67484ef1a1b2c3d4e5f60555",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "USER",
      "assignedAt": "2026-11-30T10:15:00Z"
    }
  ]
}
```
- **Error Responses:**
  - `403 Forbidden` (Non-Super Admin access)
  - `404 Not Found` (Channel does not exist)

---

## 6. Complete Postman Testing Sequence for Phase 3

Set up the following testing flow in Postman:

1. **Step 1: Super Admin Login**
   - `POST http://localhost:8080/api/auth/login`
   - Body:
     ```json
     {
       "email": "superadmin@samchannel.com",
       "password": "Admin@SecurePassword2026"
     }
     ```
   - Copy `data.accessToken` and save as `superAdminToken`.

2. **Step 2: Create a PUBLIC Channel (Super Admin)**
   - `POST http://localhost:8080/api/channels`
   - Header: `Authorization: Bearer {{superAdminToken}}`
   - Body:
     ```json
     {
       "name": "Company Announcements",
       "description": "General broadcast channel for the company",
       "channelType": "PUBLIC"
     }
     ```
   - Expect `201 Created`. Copy `data.id` as `publicChannelId`.

3. **Step 3: Create a PRIVATE Channel (Super Admin)**
   - `POST http://localhost:8080/api/channels`
   - Header: `Authorization: Bearer {{superAdminToken}}`
   - Body:
     ```json
     {
       "name": "Leadership Team",
       "description": "Confidential management channel",
       "channelType": "PRIVATE"
     }
     ```
   - Expect `201 Created`. Copy `data.id` as `privateChannelId`.

4. **Step 4: List All Channels**
   - `GET http://localhost:8080/api/channels`
   - Header: `Authorization: Bearer {{superAdminToken}}`
   - Expect `200 OK`. Both channels appear in the response.

5. **Step 5: Get Channel by ID**
   - `GET http://localhost:8080/api/channels/{{publicChannelId}}`
   - Header: `Authorization: Bearer {{superAdminToken}}`
   - Expect `200 OK`.

6. **Step 6: User Login & Verify RBAC Restrictions**
   - Log in with a normal registered user: `POST http://localhost:8080/api/auth/login`.
   - Copy `data.accessToken` as `userToken` and `data.user.id` as `targetUserId`.
   - Attempt Channel Creation with user token:
     `POST http://localhost:8080/api/channels`
     Header: `Authorization: Bearer {{userToken}}`
   - Expect **`403 Forbidden`** (Normal users cannot create channels).

7. **Step 7: Assign Normal User as Channel Admin**
   - `POST http://localhost:8080/api/channels/{{publicChannelId}}/admins`
   - Header: `Authorization: Bearer {{superAdminToken}}`
   - Body:
     ```json
     {
       "userId": "{{targetUserId}}"
     }
     ```
   - Expect `201 Created`.

8. **Step 8: Verify Duplicate Protection**
   - Re-send the exact same request from Step 7.
   - Expect **`409 Conflict`** ("User is already an assigned admin for this channel").

9. **Step 9: Assign Same User to Another Channel**
   - `POST http://localhost:8080/api/channels/{{privateChannelId}}/admins`
   - Header: `Authorization: Bearer {{superAdminToken}}`
   - Body: `{ "userId": "{{targetUserId}}" }`
   - Expect `201 Created` (Confirms a user can administer multiple channels).

10. **Step 10: List Assigned Admins**
    - `GET http://localhost:8080/api/channels/{{publicChannelId}}/admins`
    - Header: `Authorization: Bearer {{superAdminToken}}`
    - Expect `200 OK`. The assigned user is listed without credential leaks.

11. **Step 11: Security Verification for Admin Listing**
    - `GET http://localhost:8080/api/channels/{{publicChannelId}}/admins`
    - Header: `Authorization: Bearer {{userToken}}`
    - Expect **`403 Forbidden`** (Only Super Admin can list assigned admins).

---

## 7. Automated Test Suite Summary
Executed via `mvn test`:
- **Total Tests:** 64
- **Failures:** 0
- **Errors:** 0
- **Skipped:** 0
- **Build Status:** `BUILD SUCCESS`

### Breakdown:
- `ChannelServiceTest` (15 tests): Public/private channel creation, duplicate name rejection, retrieval, not found handling, assigning USER, rejecting SUPER_ADMIN assignment, duplicate assignment prevention, multiple assignments, listing channel admins.
- `ChannelControllerTest` (11 tests): REST contract validation, HTTP 201/200/400/404/409 responses, DTO validation.
- `AuthServiceTest` (9 tests): Registration, password BCrypt hashing, login, current user.
- `OtpServiceTest` (10 tests): OTP lifecycle, cooldown, brute force protection, TTL expiration.
- `JwtServiceTest` (4 tests): Token generation, signing, verification, and claims.
- `AuthControllerTest` (8 tests): Auth endpoint contracts.
- `SuperAdminBootstrapTest` (3 tests): Initial bootstrap creation and idempotency.
- `JwtAuthenticationFilterTest` (3 tests): Bearer token filtering and SecurityContext injection.
- `SamChannelBackendApplicationTests` (1 test): Application context smoke test.
