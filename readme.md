# VIRTUAL-LAB 🔬
### A Real-Time 2D Physics Sandbox & Digital Twin

A collaborative physics simulation platform built for the Coding club even sem project . Spawn physics objects, connect them with springs, load pre-built lab templates, and collaborate in real-time with multiple users in the same room.

---

## ✨ Features

- **2D Physics Engine** — Powered by Matter.js with realistic gravity, friction, restitution, and collision detection
- **Multiple Shape Types** — Rectangles, circles, and polygons with customizable properties
- **Constraint Tools** — Spring joints, distance constraints, and fixed pivots
- **Real-Time Collaboration** — Multiple users can join the same room and see each other's actions live via Socket.io
- **Analytics Dashboard** — Live energy tracking (KE, PE, Total) with interactive charts. Right-click any body to inspect it
- **Lab Templates** — Pre-built physics demonstrations:
  - Simple Pendulum (SHM)
  - Newton's Cradle (elastic collisions)
  - Spring-Mass Oscillator (Hooke's Law)
- **Force Vector Overlay** — Visualize velocity and force vectors on all bodies
- **Gravity Control** — Adjust gravity in real-time from the sidebar
- **Room System** — Auto-generated room IDs in the URL — share the link to collaborate

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Physics | Matter.js |
| State | Zustand |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Backend | Node.js + Express |
| Real-time | Socket.io |
| Database | MongoDB Atlas |
| Icons | Lucide React |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/YOUR_USERNAME/virtual-lab.git
cd virtual-lab
```

**2. Install frontend dependencies**

```bash
cd frontend
npm install
```

**3. Install backend dependencies**

```bash
cd ../backend
npm install
```

**4. Configure environment**

Create `backend/.env`:

PORT=3001

MONGODB_URI=your_mongodb_uri_here

CORS_ORIGIN=http://localhost:5173

### Running the App

Open **two terminals**:

**Terminal 1 — Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🎮 How to Use

| Action | How |
|--------|-----|
| Spawn shape | Select tool from toolbar, click on canvas |
| Select / move body | Switch to Select tool, click and drag |
| Connect with spring | Select Spring tool, click body 1, then body 2 |
| Connect rigid | Select Distance tool, click body 1, then body 2 |
| Pin to fixed point | Select Pivot tool, click a body |
| Delete body | Select Delete tool, click a body |
| Inspect body energy | Right-click any body with Analytics panel open |
| Load template | Scroll down in Properties panel, click a template |
| Collaborate | Share the URL (includes room code) with another user |
| Toggle analytics | Click the bar chart icon in the toolbar |
| Toggle force vectors | Click the arrows icon in the toolbar |
| Toggle grid | Click the grid icon in the toolbar |
| Pause simulation | Click the pause icon at the bottom of toolbar |

---

## 📐 Physics Concepts Demonstrated

- **Newton's Laws of Motion** — F = ma, inertia, action-reaction pairs
- **Simple Harmonic Motion** — Pendulum and spring oscillation
- **Energy Conservation** — Kinetic + Potential energy tracked in real-time charts
- **Hooke's Law** — F = -kx demonstrated via spring-mass oscillator
- **Elastic Collisions** — Newton's Cradle momentum and energy transfer
- **Angular Momentum** — Rotating bodies with angular velocity tracking
- **Friction & Restitution** — Customizable surface properties per body

---

## 🔴 Live Demo

Open two browser tabs at the same URL to see real-time collaboration in action.

Example: `http://localhost:5173/?room=ABC123`

Both users will see:
- Each other's spawned shapes in real-time
- Template loads synced instantly
- Spring/constraint connections synced
- User count in the top bar

---

## 📁 Project Structure

virtual-lab/

├── frontend/                  # React + Vite application

│   └── src/

│       ├── components/

│       │   ├── Canvas/        # Physics canvas + engine hook + mouse hook

│       │   ├── Toolbar/       # Tool selection buttons

│       │   ├── Sidebar/       # Properties panel + templates

│       │   └── Analytics/     # Energy chart + body stats

│       ├── hooks/

│       │   ├── useLabStore.js # Global Zustand state

│       │   └── useSocket.js   # Socket.io client hook

│       └── utils/

│           ├── serializer.js  # World save/load

│           └── templates.js   # Predefined lab configs

├── backend/                   # Node.js + Express server

│   └── src/

│       ├── socket/

│       │   └── roomEngine.js  # Socket.io room management

│       ├── routes/

│       │   ├── labs.js        # Lab CRUD API

│       │   └── rooms.js       # Room creation API

│       └── models/

│           └── Lab.js         # MongoDB schema

└── shared/

└── socketEvents.js        # Shared event constants

---

## 🧪 Lab Templates

### Simple Pendulum
Demonstrates simple harmonic motion. A ball suspended from a fixed point swings back and forth with zero air resistance — energy is perfectly conserved.

### Newton's Cradle
Five steel balls suspended by strings. Pulling one ball back and releasing demonstrates conservation of momentum and elastic collision — only the opposite end ball swings out.

### Spring-Mass Oscillator
A mass connected to a fixed wall via a spring with zero gravity. Demonstrates Hooke's Law (F = -kx) — the mass oscillates indefinitely without damping.

---

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | `3001` |
| `MONGODB_URI` | MongoDB connection string | — |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |

---

## 👨‍💻 Built By

**Lakshya Chahar**


Built with React, Matter.js, Socket.io, Node.js, and MongoDB Atlas.