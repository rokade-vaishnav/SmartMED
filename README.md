# ⚕️ SmartMed — Smart Medical Healthcare Management System

A full-stack healthcare platform built with **React**, **Node.js**, **Express**, and **MongoDB**.  
Connects patients, doctors, admins, and pharmacists in one unified system.

---

## 🚀 Features

| Module | Highlights |
|---|---|
| **Authentication** | JWT, OTP verification, password reset, role-based access |
| **Patient Dashboard** | Appointments, prescriptions, records, health profile, SOS |
| **Doctor Dashboard** | Schedule management, patient history, prescription writing |
| **Admin Dashboard** | User management, analytics charts, system overview |
| **Appointment System** | Doctor search, slot booking, video/audio/in-person types |
| **Digital Prescriptions** | Medicine dosage, frequency, duration, pharmacy sharing |
| **Medical Records** | File upload (PDF/JPG/PNG), Cloudinary storage, type filtering |
| **AI Assistant** | Symptom checker, health chatbot, specialist recommendation |
| **Video Consultation** | WebRTC peer-to-peer, Socket.io signaling, in-call chat |
| **Payments** | Stripe integration, invoice history, refunds |
| **Emergency SOS** | Location sharing, emergency contact alerts |
| **Notifications** | In-app, email, SMS (Twilio) |

---

## 🗂️ Project Structure

```
smartmed/
├── backend/
│   ├── config/          # DB, Cloudinary, Socket.io
│   ├── controllers/     # Business logic (auth, appointments, AI, etc.)
│   ├── middleware/       # JWT auth, role-based access
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   ├── utils/           # Email, SMS, notifications, seeder
│   ├── server.js        # Entry point
│   └── .env.example
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/  # DashboardLayout, shared UI
│       ├── context/     # AuthContext
│       ├── pages/
│       │   ├── auth/    # Login, Register, ForgotPassword
│       │   ├── patient/ # Dashboard, Doctors, Appointments, Prescriptions, Records, AI, Profile
│       │   ├── doctor/  # Dashboard, Appointments, Patients, WritePrescription, Profile
│       │   └── admin/   # Dashboard, Users, Appointments
│       ├── utils/       # Axios API instance
│       ├── App.js       # Router + protected routes
│       └── index.css    # Global design system
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Local Development Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/smartmed.git
cd smartmed
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env
# Edit .env — set MONGO_URI, JWT_SECRET, Cloudinary, Stripe, Twilio keys
npm install
npm run seed      # Creates demo users
npm run dev       # Starts on http://localhost:5000
```

### 3. Frontend setup
```bash
cd frontend
cp .env.example .env
# Edit .env — set REACT_APP_API_URL, REACT_APP_STRIPE_PK
npm install
npm start         # Starts on http://localhost:3000
```

---

## 🔐 Demo Accounts (after seeding)

| Role    | Email                    | Password      |
|---------|--------------------------|---------------|
| Admin   | admin@smartmed.com       | Admin@123     |
| Doctor  | priya@smartmed.com       | Doctor@123    |
| Patient | amit@example.com         | Patient@123   |

---

## 🐳 Docker Deployment

```bash
# Copy and fill in your env vars
cp backend/.env.example .env

# Build and start all services
docker-compose up -d --build

# Seed the database
docker exec smartmed-backend node utils/seeder.js
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/verify-otp | Verify email OTP |
| POST | /api/auth/forgot-password | Send reset email |
| PUT  | /api/auth/reset-password/:token | Reset password |
| GET  | /api/auth/me | Get current user |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/appointments | List appointments (role-filtered) |
| POST | /api/appointments | Book appointment |
| PUT | /api/appointments/:id | Update/cancel |
| GET | /api/appointments/slots/:doctorId | Available slots |

### Prescriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/prescriptions | Create prescription (doctor) |
| GET  | /api/prescriptions | List prescriptions |
| GET  | /api/prescriptions/:id | Get single prescription |

### Records
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/records | Upload medical record |
| GET  | /api/records | List records |
| DELETE | /api/records/:id | Delete record |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ai/symptom-check | Symptom analysis |
| POST | /api/ai/chat | Health chatbot |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/stats | Dashboard analytics |
| GET | /api/admin/users | All users |
| PUT | /api/admin/users/:id/toggle | Activate/deactivate |
| GET | /api/admin/appointments | All appointments |

---

## 🔒 Security Features

- Passwords hashed with **bcryptjs** (12 rounds)
- JWT tokens with expiry
- Role-based access control on every protected route
- HTTPS enforced in production
- File uploads validated and scanned by Cloudinary
- MongoDB injection protection via Mongoose
- CORS locked to frontend origin

---

## 🌐 Production Deployment (AWS)

```bash
# On your EC2 instance
sudo apt update && sudo apt install -y docker.io docker-compose git
git clone https://github.com/yourusername/smartmed.git
cd smartmed
# Set up .env with production values
docker-compose up -d --build

# Set up Nginx reverse proxy + SSL with Certbot
sudo apt install -y nginx certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## 🧪 Testing

```bash
# Backend API testing with Postman
# Import the collection: docs/SmartMed.postman_collection.json

# Run jest tests (add as needed)
cd backend && npm test
```

---

## 🔮 Future Enhancements

- [ ] Wearable device integration (Apple Health, Google Fit)
- [ ] AI-powered diagnosis prediction (ML model)
- [ ] Blockchain medical record storage
- [ ] Multi-language support (i18n)
- [ ] Mobile app with React Native (in-progress)
- [ ] Medicine reminder push notifications (FCM)
- [ ] Telemedicine with multi-party video (Agora SDK)
- [ ] Insurance claim automation
- [ ] Lab report AI interpretation
- [ ] IoT vital sign monitoring

---

## 🛠️ Tech Stack

**Frontend:** React 18, React Router 6, Tailwind (custom CSS), Recharts, Socket.io-client, Stripe.js  
**Backend:** Node.js, Express.js, Socket.io, JWT, bcryptjs, Multer, Node-cron  
**Database:** MongoDB with Mongoose ODM  
**Storage:** Cloudinary (files/images)  
**Payments:** Stripe  
**Communications:** Nodemailer (email), Twilio (SMS)  
**Video:** WebRTC (native browser API) + Socket.io signaling  
**DevOps:** Docker, Docker Compose, GitHub Actions, Nginx  

---

## 📄 License

MIT License — free to use for portfolio, educational, and commercial projects.

---

## 👨‍💻 Built With

> **SmartMed** was designed as a production-ready healthcare platform suitable for final year projects, startup MVPs, and portfolio demonstrations.

**Resume Line:**  
*Built a full-stack Smart Medical Healthcare Management System using React, Node.js, Express, and MongoDB with JWT auth, role-based dashboards, WebRTC video consultation, Stripe payments, AI symptom checker, and cloud-based medical record management.*
