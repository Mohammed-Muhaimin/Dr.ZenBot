<h1 align="center">Dr.ZenBot</h1>

<hr />

<p align="center">
  <strong>Mobile-First, AI-Powered Health Companion for Symptom Analysis and Care Guidance</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NEXT.JS-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TYPESCRIPT-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/TAILWIND-3.4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>
<p align="center">
  <img src="https://img.shields.io/badge/GOOGLE_GEMINI-3.8_FLASH-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini 3.8 Flash" />
  <img src="https://img.shields.io/badge/GENKIT-1.8-4DB6AC?style=for-the-badge" alt="Genkit 1.8" />
  <img src="https://img.shields.io/badge/LICENSE-MIT-6E56CF?style=for-the-badge" alt="MIT License" />
</p> 

<p align="center">
  <a href="#about">About</a> &bull;
  <a href="#key-features">Key Features</a> &bull; 
  <a href="#project-structure">Project Structure</a> &bull;
  <a href="#quickstart">Quickstart</a> &bull;
  <a href="#ai-flows">AI Flows</a> &bull;
  <a href="#customization">Customization</a> &bull;
  <a href="#tech-stack">Tech Stack</a>
</p>

<hr />

## About

**Dr.ZenBot** is a mobile-first health companion built with **Next.js 15**, **Genkit**, and **Google Gemini 3.8 Flash**. Describe symptoms, optionally set duration and severity, or upload an image or PDF medical report. Dr.ZenBot classifies urgency, highlights potential causes, suggests ranked possibilities with confidence scores, builds categorized lifestyle plans, and links to local specialists.

Users can paste their own free Gemini API key directly in the app (stored only in `localStorage`) so the hosted app works without sharing a server key. Completed checks are also saved locally on the device, allowing immediate progress tracking with no login barrier.

> **Disclaimer:** Dr.ZenBot is for informational purposes only and does not substitute professional medical advice, diagnosis, or treatment.

---

## Key Features

### 1. Symptom Analysis and Triage (`symptom-analyzer.ts`)

- **Urgency Classification:** Evaluates reported symptoms, duration, severity (`1` to `10`), and medical history to return a care level (`self_care`, `schedule_visit`, or `urgent`) with a concise explanation.
- **Structured Output:** Produces typed JSON via Zod schemas containing potential causes and actionable next steps.
- **One-Tap Examples:** Includes ready-to-run sample prompts so reviewers and first-time visitors can test the flow immediately.

### 2. Medical Report Extraction (`medical-report-analyzer.ts`)

- **Image and PDF Support:** Accepts `PNG`, `JPEG`, `WEBP`, and `PDF` files up to `8 MB`, with mobile camera capture support (`capture="environment"`).
- **Removable Finding Chips:** Displays extracted conditions and abnormal findings as removable tags synced directly into the medical history field.

### 3. Ranked Diagnosis Suggestions (`diagnosis-suggestion.ts`)

- **Unified Confidence Schema:** Pairs each possible condition with its own relative confidence score (`0` to `1`) and a short explanation.
- **Interactive Selection:** Users can tap any suggested diagnosis to generate a tailored lifestyle plan for that specific condition.

### 4. Categorized Lifestyle Plans (`lifestyle-adjustments.ts`)

- **Structured Categories:** Groups guidance into practical categories such as diet, sleep, daily activity, and recovery.
- **Care Escalation Note:** Includes concise guidance on warning signs that warrant consulting a clinician.

### 5. Local Care Directory (`doctor-service.ts`)

- **Relevance Scoring:** Matches diagnoses against a curated directory of 25 clinics and specialists in Mysore.
- **Mobile Actions:** Includes specialty filters, one-tap calling (`tel:`), and direct Google Maps links.

### 6. Local-First Progress Tracking (`local-history.ts`)

- **Zero-Auth Storage:** Persists up to 50 recent checks in `localStorage` with individual delete and clear-all controls.
- **Recharts Visualizations:** Tracks self-reported severity over time and care level breakdown inside the Progress view.

### 7. Mobile-First Design and PWA Support

- **App-Like Navigation:** Uses a sticky top header on desktop and a fixed bottom navigation bar with safe-area padding on mobile.
- **Summary Export:** Copy or share a clean plain-text visit summary using the native Web Share API or clipboard fallback.
- **Installable Manifest:** Ships with `public/manifest.json` and `public/icon.svg` for home-screen installation.

---

## Project Structure

```text
ZenBot/
├── public/
│   ├── icon.svg
│   └── manifest.json
├── src/
│   ├── ai/
│   │   ├── flows/
│   │   │   ├── diagnosis-suggestion.ts
│   │   │   ├── lifestyle-adjustments.ts
│   │   │   ├── medical-report-analyzer.ts
│   │   │   ├── recommend-doctors-flow.ts
│   │   │   └── symptom-analyzer.ts
│   │   ├── types/
│   │   │   └── *.types.ts
│   │   ├── dev.ts
│   │   └── genkit.ts
│   ├── app/
│   │   ├── assistant/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── DiagnosisDisplay.tsx
│   │   ├── Disclaimer.tsx
│   │   ├── DoctorRecommendationsDisplay.tsx
│   │   ├── DrZenBotLogo.tsx
│   │   ├── LifestyleAdjustmentsDisplay.tsx
│   │   ├── LoadingSkeleton.tsx
│   │   ├── PastAnalysesDisplay.tsx
│   │   ├── ProgressVisualization.tsx
│   │   ├── SettingsMenu.tsx
│   │   └── SymptomAnalyzerForm.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── hooks/
│   ├── lib/
│   │   ├── actions.ts
│   │   ├── firebase/config.ts
│   │   ├── local-history.ts
│   │   └── utils.ts
│   └── services/
│       ├── doctor-service.ts
│       └── user-service.ts
├── .env.example
├── next.config.ts
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## Quickstart

1. **Clone the repository**

   ```bash
   git clone https://github.com/Mohammed-Muhaimin/Dr.ZenBot.git
   cd Dr.ZenBot
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env.local` and add your Gemini API key:

   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:9002` in your browser.

5. **Optional: Inspect AI flows in the Genkit developer UI**

   ```bash
   npm run genkit:dev
   ```

6. **Verify types and production build**

   ```bash
   npm run typecheck
   npm run build
   ```

---

## AI Flows

All flows run server-side through Next.js Server Actions in `src/lib/actions.ts`.

| Flow | Input | Output |
| :--- | :--- | :--- |
| `symptomAnalyzerFlow` | Symptoms, duration, severity, history | Urgency level, summary, potential causes, next steps |
| `medicalReportAnalyzerFlow` | Base64 image or PDF data URI | Extracted findings array and summary string |
| `suggestDiagnosisFlow` | Symptoms, duration, severity, history | Ranked diagnoses with confidence scores and reasoning |
| `lifestyleAdjustmentsFlow` | Selected diagnosis name | Categorized adjustments and doctor escalation note |
| `recommendDoctorsFlow` | Diagnosis names, optional city | Scored list of matching doctors and clinics |

---

## Customization

- **AI Model:** Change the default model in `src/ai/genkit.ts` (currently `googleai/gemini-3.8-flash`).
- **Doctor Directory:** Update or replace `mockDoctors` in `src/services/doctor-service.ts` with your own city dataset or a Places API integration.
- **Theme Colors:** Adjust the HSL variables inside `src/app/globals.css` for both light and dark modes.
- **Cloud Sync (Optional):** Add the `NEXT_PUBLIC_FIREBASE_*` keys listed in `.env.example` if you want to enable Firestore persistence via `src/services/user-service.ts`.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 18, TypeScript 5
- **AI Orchestration:** Genkit 1.9, `@genkit-ai/googleai`, Google Gemini 3.8 Flash
- **Validation:** Zod, React Hook Form
- **Styling:** Tailwind CSS 3.4, Radix UI, Lucide Icons, Product Sans
- **Charts:** Recharts
- **Storage:** Local-first `localStorage` with optional Firebase Firestore support

---

## License

MIT License
