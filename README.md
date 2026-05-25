# ChronoSafe 🛡️

> **Predict. Prevent. Protect.**

ChronoSafe is a React-based predictive safety platform that uses real device sensors and live APIs to detect, prevent, and log accident risks in real time.

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Sensors Used](#sensors-used)
- [APIs](#apis)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)

---

## ✨ Features

| Feature | Status |
|---------|--------|
| Login / Signup with validation | ✅ Active |
| Google Auth (mock) | ✅ Active |
| Live GPS speed tracking | ✅ Active (mobile required for speed) |
| Accelerometer / motion sensor | ✅ Active (mobile required) |
| Weather risk sensor (Open-Meteo) | ✅ Active — free, no key |
| TTC Calculator | ✅ Active |
| Leaflet map + ORS routing | ✅ Active |
| Traffic incident query builder | ✅ Active (HERE key required for live data) |
| Automated alert protocol reference | ✅ Documented |
| Incident audit log | ✅ Active (sessionStorage) |
| Protection layer dashboard | ✅ Active |
| Real-time clock + weather on dashboard | ✅ Active |

---

## 🖥️ Tech Stack

| Technology | Usage |
|------------|-------|
| React 18 | SPA framework, component architecture |
| React Context API | Auth state management |
| Leaflet + window.L | Interactive map (loaded via CDN) |
| CSS3 (vanilla) | Dark theme, CSS variables, responsive grid |
| localStorage | User accounts, session persistence |
| sessionStorage | Route count, incident log |

---

## 🔌 Sensors Used

### 1. GPS / GNSS — `navigator.geolocation`
- **Data**: latitude, longitude, speed, accuracy
- **Used for**: live tracking, speed detection, TTC input, route origin
- **Works on**: all modern browsers; speed field requires mobile GPS

### 2. Accelerometer + Gyroscope — `DeviceMotionEvent`
- **Data**: X/Y/Z acceleration, total G-force
- **Used for**: collision/hard-brake detection, impact scoring
- **Works on**: mobile browsers (iOS requires permission prompt)

### 3. Weather Telemetry — Open-Meteo API
- **Data**: temperature, wind speed, humidity, precipitation probability
- **Used for**: weather risk scoring, fog/rain alerts
- **Cost**: Free, no API key required

---

## 🔌 APIs

| API | Purpose | Cost | Key Required |
|-----|---------|------|-------------|
| [Open-Meteo](https://open-meteo.com) | Weather risk data | Free | ❌ No |
| [OpenRouteService](https://openrouteservice.org) | Road directions + routing | Free 2k/day | ✅ Yes (included) |
| [Nominatim / OSM](https://nominatim.org) | Geocoding place names | Free | ❌ No |
| [HERE Traffic API](https://developer.here.com) | Live road incidents | Free 250k/mo | ✅ Register at developer.here.com |
| [Twilio](https://twilio.com) | SMS / voice alerts | Paid (trial free) | ✅ For production |
| [SendGrid](https://sendgrid.com) | Email incident reports | Free 100/day | ✅ For production |
| [Roboflow / HuggingFace](https://roboflow.com) | CV object detection | Free tier | ✅ For production |

---

## 📁 Project Structure

```
chronosafe/
├── public/
│   └── index.html              # Root HTML, loads Leaflet CSS + Google Fonts
├── src/
│   ├── index.js                # React entry point
│   ├── index.css               # Global dark theme styles
│   ├── App.js                  # Root component + page router
│   ├── context/
│   │   └── AuthContext.js      # Auth state (login, signup, logout, googleAuth)
│   ├── components/
│   │   ├── Navbar.js           # Sticky nav with all page links
│   │   └── Footer.js           # Footer
│   └── pages/
│       ├── LoginPage.js        # Login form
│       ├── SignupPage.js       # Signup form
│       ├── HomePage.js         # Hero + mission/vision
│       ├── FeaturesPage.js     # Feature cards grid
│       ├── DashboardPage.js    # Stats + weather + clock
│       ├── PredictionPage.js   # Live sensors + TTC calculator + sensor reference
│       ├── PreventionPage.js   # Weather alerts + HERE traffic + alert protocols
│       ├── ProtectionPage.js   # Security layers + incident audit log
│       └── TrackingPage.js     # Leaflet map + GPS + ORS directions
├── package.json
└── README.md
```

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

> **Note**: Leaflet is loaded via CDN (`window.L`) in `public/index.html`, not as an npm package, to avoid SSR/bundling issues.

---

## 🔑 Adding API Keys

1. **HERE Traffic API** — register free at [developer.here.com](https://developer.here.com), then replace `YOUR_HERE_KEY` in `PreventionPage.js`
2. **OpenRouteService** — already included in `TrackingPage.js` (replace if expired at [openrouteservice.org](https://openrouteservice.org))
3. **Twilio / SendGrid** — add to a backend `.env` file (never expose in frontend)

---

## 📄 License

MIT License — see [LICENSE](LICENSE).

---

<p align="center">© 2026 ChronoSafe. All rights reserved.</p>
