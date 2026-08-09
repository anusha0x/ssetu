# SurplusSetu — Technical & Developer Guide

## 1. What is SurplusSetu?

SurplusSetu acts as a real-time bridge to connect people with surplus food to those who can distribute it. Large events and restaurants often waste food simply because finding an available NGO in time is too difficult. SurplusSetu solves this by providing a fast, location-based platform. Hosts can post leftover food in under 60 seconds, and nearby verified NGOs are instantly alerted via SMS and a real-time dashboard to claim it. The main goal is to eliminate food waste by making the donation process frictionless and automated.

### In one sentence

SurplusSetu is a real-time platform that instantly connects food donors with nearby charities using SMS alerts and live dashboards to prevent food waste.

### Core users

| User | What they do |
|------|--------------|
| Host | Posts surplus food, drops a location pin, and tracks the NGO's pickup status. |
| NGO | Receives SMS alerts, views live food requests on a dashboard, and accepts pickups. |

---

## 2. How the Project Works

This is the core flow of how data moves through SurplusSetu:

User
↓
Frontend (React)
↓
Backend Server Function / Firebase
↓
Database (Firestore) / Twilio API

1. **User interacts**: A Host fills out the food donation form and clicks "Post".
2. **Frontend handles**: The React application captures the form data and user's GPS coordinates.
3. **Database is updated**: The frontend writes the food post directly to the Firebase Firestore database.
4. **Backend processes**: The frontend calls a secure Server Function to trigger an SMS alert.
5. **External Service triggers**: The backend uses Twilio to send a text message to the NGO.
6. **Another user receives**: The NGO's live dashboard updates instantly via Firebase WebSockets to show the new post.

---

## 3. Architecture

```mermaid
graph TD
    Client[Frontend: React / TanStack Router]
    
    subgraph Services
        Backend[Backend: TanStack Start Server]
        Auth[Firebase Authentication]
        DB[(Firestore Database)]
        SMS[Twilio SMS API]
    end

    Client -->|Logs in| Auth
    Client -->|Reads/Writes Posts| DB
    Client -->|Triggers SMS| Backend
    Backend -->|Sends API Request| SMS
```

| Component | Technology | Responsibility |
|-----------|------------|----------------|
| Frontend | React 19, TanStack Router | Rendering UI, capturing user input, and displaying live data. |
| Backend | TanStack Start (Nitro) | Securely running Server Functions that require hidden API keys (e.g., Twilio). |
| Database | Firebase Firestore | Storing user profiles and food posts, and syncing data in real-time to the frontend. |

---

## 4. Tech Stack

| Layer | Technology | Why we use it |
|------|------------|---------------|
| Frontend | React 19 & TanStack Router | Fast, modern component rendering with file-based routing. |
| Styling | Tailwind CSS v4 | Rapid utility-first styling without leaving the component files. |
| Backend | TanStack Start (Nitro) | Allows us to write backend API functions in the same project as the frontend. |
| Database | Firebase Firestore | Provides real-time WebSocket updates out-of-the-box for the NGO dashboard. |
| Authentication | Firebase Auth | Secure, managed Google Sign-In with minimal setup. |
| Communication | Twilio API | Reliable programmatic SMS delivery to alert NGOs immediately. |
| Deployment | Cloudflare Workers (via Nitro) | Fast, edge-based deployment. |

---

## 5. Project Structure

```text
src/
├── components/
│   └── ui/
├── lib/
├── routes/
├── router.tsx
└── styles.css
```

| Folder/File | Purpose |
|-------------|---------|
| `src/routes/` | Contains all page routes (e.g., `auth.tsx`, `post.tsx`, `ngo.tsx`). |
| `src/components/` | Reusable React components (like `SidebarLayout.tsx` and `MapCanvas.tsx`). |
| `src/components/ui/` | Generic building blocks (Buttons, Dialogs) from Radix UI and shadcn. |
| `src/lib/` | Configuration and utility files (Firebase init, Twilio server functions). |
| `src/routes/__root.tsx`| The master layout wrapper and global error boundary for the entire app. |

---

## 6. Main Features

## 6.1 Food Posting (Host)

### What it does
Allows a Host to create a surplus food listing with details and a geographic location in under a minute.

### How it works
1. Host opens the dashboard (`/post`).
2. Host enters food type, quantity, and clicks to grab their GPS location.
3. Frontend writes a new document to the `posts` collection in Firestore.
4. Frontend triggers the `sendMatchSms` backend function.
5. Backend uses Twilio to text the NGO.

### Important files
| File | Role |
|------|------|
| `src/routes/post.tsx` | The UI and client-side logic for the food posting form. |
| `src/lib/sms.ts` | The backend Server Function that actually sends the text message. |

## 6.2 Live NGO Dashboard

### What it does
Displays a real-time feed of available food posts to NGOs so they can claim them.

### How it works
1. NGO opens the dashboard (`/ngo`).
2. Frontend opens a real-time listener (`onSnapshot`) to the Firestore `posts` collection.
3. When a Host creates a post, Firebase pushes it instantly to the NGO's screen.
4. NGO clicks "Accept".
5. Frontend updates the Firestore document status to `accepted` and attaches the NGO's ID.

### Important files
| File | Role |
|------|------|
| `src/routes/ngo.tsx` | The UI for the dashboard and the Firebase real-time subscription logic. |

## 6.3 Live Tracking

### What it does
Shows a map for the Host to track the status of their accepted food pickup.

### How it works
1. Host opens the tracking page (`/track`).
2. Frontend queries Firestore for posts belonging to the Host that are marked `accepted`.
3. Frontend renders a Leaflet map with a pin at the pickup location.

### Important files
| File | Role |
|------|------|
| `src/routes/track.tsx` | Queries the accepted post and displays status. |
| `src/components/MapCanvas.tsx` | Renders the actual interactive Leaflet map. |

---

## 7. Complete User Workflow

### Host Workflow

Login → Create food post → Save post → NGO accepts → Track status

1. **Login**: Host logs in with Google on the `/auth` page.
2. **Create food post**: Host fills out the food details and location on `/post`.
3. **Save post**: The post is saved to the database, and an SMS is sent to NGOs.
4. **NGO accepts**: An NGO accepts the post, changing its status in the database.
5. **Track status**: Host is redirected to `/track` to see the map and pickup confirmation.

### NGO Workflow

Login → View available food → Receive notification → Accept pickup → Complete pickup

1. **Login**: NGO logs in with Google and registers their details on `/auth`.
2. **View available food**: NGO lands on `/ngo` to see a live feed of open requests.
3. **Receive notification**: NGO gets an SMS on their phone about a new post.
4. **Accept pickup**: NGO clicks "Accept" on the dashboard, updating the database.
5. **Complete pickup**: (Future implementation) NGO marks the food as successfully retrieved.

---

## 8. Data Flow

Here is how a single **Food Post** moves through the system:

Host → Frontend → Firebase → Frontend (Backend call) → Twilio → NGO Phone → NGO Dashboard → Firebase → Host Dashboard

1. **Host** inputs food data on their device.
2. **Frontend** packages this into a JSON object and sends it to **Firebase**.
3. **Firebase** saves the data and assigns a unique ID.
4. **Frontend** calls the `sendMatchSms` Server Function on the **Backend**.
5. **Backend** securely connects to **Twilio** to send an SMS.
6. **NGO** receives the SMS on their physical phone.
7. **NGO** opens their frontend dashboard, which pulls the live data from **Firebase**.
8. **NGO** clicks accept, updating **Firebase**.
9. **Host** sees the updated status on their frontend via a real-time **Firebase** listener.

---

## 9. API / Backend

Because we use Firebase, most database reads/writes happen directly from the client. Our custom backend is only used for secure operations that require hidden API keys.

| Function / Endpoint | Purpose | Called By |
|---------------------|---------|-----------|
| `sendMatchSms` | Sends an SMS to an NGO via Twilio. | `src/routes/post.tsx` |

**Backend Logic**: 
The `sendMatchSms` function is defined in `src/lib/sms.ts` using TanStack's `createServerFn`. When the frontend calls this function, the framework automatically intercepts it and makes an HTTP POST request to the backend server. The backend securely reads the Twilio API keys from the `.env` file and executes the SMS sending logic.

---

## 10. Database

We use **Firebase Firestore**, a NoSQL document database.

| Collection | Purpose | Important fields |
|------------|---------|------------------|
| `users` | Stores user profiles and roles. | `uid`, `role` (host/ngo), `email`, `displayName` |
| `posts` | Stores surplus food listings. | `hostId`, `foodType`, `quantity`, `status`, `location` (lat/lng), `matchedNgoId` |

---

## 11. Authentication & Security

- **Login**: Handled entirely by Firebase Auth (Google Sign-In). 
- **Protected Routes**: Pages like `/post` and `/ngo` use React `useEffect` hooks to check if `auth.currentUser` exists. If not, the user is redirected to the login page.
- **Environment Variables**: Public Firebase keys are prefixed with `VITE_` and are safe for the browser. Secret Twilio keys are NOT prefixed and stay hidden on the server.

> ⚠️ **NEVER commit `.env` files, API keys, passwords, service-account credentials, or private keys to GitHub.**

---

## 12. Running the Project Locally

### Prerequisites
- Node.js (v18 or higher)
- A Firebase Project (for client keys)
- A Twilio Account (for SMS keys)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/anusha0x/ssetu.git
cd surplusSetu

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# (Open .env and fill in your Firebase and Twilio keys)

# 4. Start the development server
npm run dev
```

The application will now be running at `http://localhost:8080/`.
