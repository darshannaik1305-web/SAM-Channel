# SAM Channel Frontend - White & Purple Theme

Modern, elegant authentication suite built with a **White & Purple** aesthetic, tailored to connect seamlessly with the SAM Channel Spring Boot backend (`http://localhost:8080`).

---

## 🎨 Theme & Visual Design
- **Palette**: Deep Royal Purples (`#7e22ce`, `#9333ea`), Vibrant Violet (`#a855f7`), Lavender Glow (`#ede9fe`, `#f3e8ff`), and Crisp Clean White (`#ffffff`).
- **Cards**: Smooth rounded cards (`1.5rem`), soft purple ambient glow, gradient borders, and subtle elevation shadows.
- **Typography**: Inter & Plus Jakarta Sans via Google Fonts.

---

## 🚀 Pages & Features

### 1. **Login Page (`#login`)**
- Email and Password inputs with inline SVG icons.
- Show/Hide password toggle.
- "Remember me" option.
- Real-time client-side format validation + backend error alerts (`401 Invalid email or password`, `403 Account disabled`).
- Direct links to Register and Verify OTP pages.
- Submit button with smooth loading spinner.

### 2. **Register Page (`#register`)**
- Full Name input (2–100 characters).
- Email Address input with email validation.
- Password input with **Live Password Security Meter**:
  - Validates all backend constraints:
    - Minimum 8 characters
    - At least 1 uppercase letter (`A-Z`)
    - At least 1 lowercase letter (`a-z`)
    - At least 1 number (`0-9`)
    - At least 1 special character (`@$!%*?&#^()_+-=[]...`)
  - 4-tier visual strength bar (Weak, Fair, Good, Strong)
  - Live checkmark requirement checklist
- Confirm Password input with match validation.
- "Send OTP & Continue" action:
  - Calls `POST /api/auth/send-otp`
  - Handles 60-second cooldown (`429`) & duplicate emails (`409`)
  - Seamlessly navigates to the dedicated OTP Verification Page.

### 3. **OTP Verification Page (`#otp`)**
- Header with shield badge and recipient email display.
- **6-Digit Interactive OTP Grid**:
  - Individual digit boxes
  - Auto-advance to next box on typing
  - Backspace navigates to previous box
  - Left / Right arrow navigation
  - Paste support (pastes full 6-digit code across boxes)
- **60-Second Live Countdown**:
  - Synchronized with backend `RESEND_COOLDOWN_SECONDS = 60`
  - Disabled during cooldown, active when timer hits 0
  - Resend Code button triggers `POST /api/auth/send-otp`
- "Code expires in 5 minutes" reminder
- "Verify & Complete Registration" triggers `POST /api/auth/register` with `{ name, email, otp, password, confirmPassword }`
- Clear feedback for remaining attempts (e.g. `Invalid OTP. 4 attempt(s) remaining`) and expiration alerts.
- Celebratory confirmation screen on successful verification.

### 4. **User Dashboard / Session View (`#dashboard`)**
- Displays user profile (Name, Email, Role badge: `USER`, `CHANNEL_ADMIN`, `SUPER_ADMIN`, User ID).
- Bearer JWT token inspector with one-click copy.
- "Refresh Profile" (`GET /api/auth/me`).
- "Sign Out" to clear session and return to Login.

### 5. **Live Backend Connectivity Indicator**
- Navbar pill monitors connection to backend on port 8080 with a live pulsing indicator (Green = Online, Red = Disconnected).

---

## 🛠️ How to Run

### Development Server (Port 3000):
```bash
cd Frontend/frontend
npm run dev
```
or from the `Frontend` directory:
```bash
cd Frontend
npm run dev
```

The frontend runs on `http://localhost:3000` (matching the backend's allowed CORS origin) and proxies all `/api` requests to `http://localhost:8080`.

### Production Build:
```bash
cd Frontend/frontend
npm run build
```
The optimized bundle will be created in `Frontend/frontend/dist/`.
