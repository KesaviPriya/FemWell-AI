# 🌸 FemWell AI — Women's Preventive Health Screening Platform

[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)

> FemWell AI is a premium, startup-grade preventive women's screening and wellness portal. It leverages clinical consensus parameters to calculate relative risk indexes for PCOS, PCOD, thyroid dysfunctions, fibroids, and endometrial mutations, while supplying synchronized wellness logs.

---

## 🚀 Live Demo & Showcase
- **Live Platform Demo:** [https://femwell-ai.vercel.app](https://femwell-ai.vercel.app) *(Placeholder)*
- **Product Walkthrough Video:** [YouTube Video Tour](https://youtube.com) *(Placeholder)*

---

## 🔑 Demo Account Credentials
Populated via the automatic database seeder script for instant evaluation:
*   **Email:** `demo@femwell.ai`
*   **Password:** `Demo@123`
*   **Status:** Preloaded with 6 months of cycle logs, 3 detailed risk assessments, activity trackers, water consumption history, and chat dialogues.

---

## 🎨 Design System & Colors
*   **Primary (Rose Pink):** `#FF6B9A` (Vibrant pink accents, gauges, and droplet flow states)
*   **Secondary (Soft Violet):** `#9B87F5` (Cycle phases, AI bubbles, and headers)
*   **Accent (Mint Green):** `#7ED6A7` (Fertile window cells, checklist checkmarks)
*   **Background (Blush White):** `#FFF8FB`
*   **Typography:** *Playfair Display* (headings/hero), *Inter* (UI/forms), *JetBrains Mono* (scores/dates)

---

## ⚙️ Core System Architecture
```mermaid
graph TD
    Client[React SPA - Vite] -->|API Requests - Axios| Server[Node.js - Express]
    Server -->|Mongoose ODM| DB[(MongoDB Local / Atlas)]
    Server -->|RAG retriever| LocalDB[(Knowledge Base JSON)]
    Server -->|AI Synthesis| GeminiAPI[Google Gemini 1.5 Pro]
    Server -->|Fallback Synthesis| OpenAI[OpenAI API]
```

---

## 📦 Directory Structure
- `/client`: Frontend Single Page Application (Vite + React + Redux Toolkit + Recharts + TailwindCSS).
- `/server`: Node Express API backend, Mongoose schemas, RAG services, and validation middlewares.

---

## 🔧 Installation & Setup

### 1. Database Configuration
Ensure a local MongoDB server is running on `mongodb://127.0.0.1:27017/femwell`, or supply a MongoDB Atlas Connection String.

### 2. Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Copy environment variables and fill out keys
cp .env.example .env

# Seed the database with core knowledge and demo user
npm run seed:knowledge
node scripts/seedDemo.js

# Run backend server in development mode
npm run dev
```

### 3. Frontend Setup
```bash
# Navigate to client directory
cd ../client

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Run Vite dev server
npm run dev
```

---

## 🗺️ Core API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/auth/register` | Register a new patient/clinician | No |
| **POST** | `/api/v1/auth/login` | Log in and receive access token | No |
| **POST** | `/api/v1/assessment/submit` | Submit condition questionnaire | **Yes** |
| **GET** | `/api/v1/cycle` | Fetch patient menstrual logs | **Yes** |
| **GET** | `/api/v1/nutrition/plan` | Retrieve daily meal plans | **Yes** |
| **POST** | `/api/v1/nutrition/swap-meal` | Swap a meal using AI engine | **Yes** |
| **POST** | `/api/v1/fitness/activity` | Log workout active minutes | **Yes** |
| **POST** | `/api/v1/chat/sessions/:id/messages` | Converse with RAG wellness assistant | **Yes** |
| **GET** | `/api/v1/blog` | Fetch educational articles | No |

---

## ⚖️ Clinical Citations & Reference
- **PCOS Screening:** Grounded in the **Rotterdam Criteria (2003)** (evaluates oligo/anovulation, hyperandrogenism, and cystic ovaries).
- **Thyroid Evaluations:** Follows diagnostic recommendations from the **American Thyroid Association (ATA)**.
- **Fibroids Screening:** Aligned with **ACOG Clinical Practice Guidelines**.
- **Endometriosis Guidelines:** Aligned with **ESHRE Guidelines**.
