# 🏥 MediSmart — Plateforme Web Intelligente de Gestion Hospitalière

> **Projet de Fin d'Année (PFA) **
> Réalisé par **Nour Mlayeh & Farah Boudagga** · Encadrant : **Prof. Hedi Nsibi**

---

## 🎯 Présentation

MediSmart est une plateforme web intelligente dédiée à la gestion des urgences hospitalières.
Elle repose sur 3 modules fonctionnels majeurs :

| Module | Description |
|--------|-------------|
| 🔴 **Priorisation Intelligente** | Score algorithmique en temps réel (inspiré MEWS + Canadian Triage Scale) |
| 💊 **Suivi Thérapeutique** | Monitoring de l'adhérence médicamenteuse, alertes de non-compliance |
| 🧠 **Aide à la Décision** | Système expert d'alertes hiérarchisées avec recommandations cliniques |

---

## 🚀 Lancement rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer en développement
npm run dev
# → http://localhost:5173

# 3. Build production
npm run build
npm run preview
```

---

## 🔑 Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Médecin Urgentiste | m.karoui@medismart.tn | `demo2025` |
| Infirmier(e) | a.trabelsi@medismart.tn | `demo2025` |
| Administrateur Hospitalier | s.baccouche@medismart.tn | `demo2025` |
| Super Administrateur | w.chaouachi@medismart.tn | `demo2025` |

> **Note :** En mode démo, n'importe quel mot de passe est accepté.

---

## 🗂️ Structure du projet

```
src/
├── components/
│   ├── common/          → Button, StatCard, AlertBanner, Modal, Input…
│   ├── layout/          → Sidebar, TopBar, Layout
│   └── medical/         → PatientCard, PriorityBadge, ScoreRing, VitalSign
├── pages/
│   ├── Auth/            → Login (sélection de rôle + formulaire)
│   ├── Dashboard/       → KPIs, charts, patients prioritaires
│   ├── PriorityQueue/   → File d'attente triée + surclassement manuel
│   ├── PatientDetails/  → Fiche complète + timeline
│   ├── Patients/        → Enregistrement nouveau patient
│   ├── Vitals/          → Saisie des constantes vitales
│   ├── Prescriptions/   → Gestion des prescriptions
│   ├── TherapeuticTracking/ → Suivi adhérence + graphes 7j/30j
│   ├── Alerts/          → Alertes hiérarchisées + acquittement
│   ├── DecisionSupport/ → Règles cliniques + recommandations IA
│   ├── Analytics/       → KPIs, rapports, export
│   ├── UserManagement/  → CRUD utilisateurs + rôles
│   ├── AuditLogs/       → Journal d'audit complet
│   ├── Settings/        → Seuils cliniques, sécurité, backup
│   ├── Profile/         → Profil utilisateur
│   └── NotFound/        → Page 404 élégante
├── services/
│   ├── api.js           → Simulateur réseau (latence réaliste)
│   ├── patientService.js → CRUD patients + intégration scoring
│   └── authService.js   → Auth simulée multi-rôle
├── hooks/
│   └── usePatients.js   → Hook React complet avec cache local
├── context/
│   └── AuthContext.jsx  → Context d'authentification
├── store/
│   └── appStore.js      → Zustand (auth, dark mode, sidebar)
├── utils/
│   ├── scoring.js       → Algorithme de priorisation clinique (null-safe)
│   └── helpers.js       → Formatters, couleurs statut
├── data/
│   └── mockData.js      → Données médicales réalistes (patients, alertes…)
└── routes/
    └── AppRoutes.jsx    → Routing protégé par rôle
```

---

## 🧮 Algorithme de scoring (scoring.js)

Inspiré du **MEWS** (Modified Early Warning Score) et de l'**Échelle canadienne de triage** :

```
Score total (0–100) = Vitaux (40%) + Symptômes (30%) + Antécédents (20%) + Conscience (10%)
```

| Score | Niveau | Description |
|-------|--------|-------------|
| 80–100 | 🔴 CRITIQUE | Prise en charge immédiate |
| 60–79  | 🟠 URGENT | Prise en charge < 15 min |
| 40–59  | 🔵 SEMI-URGENT | Prise en charge < 30 min |
| 0–39   | 🟢 NON-URGENT | Prise en charge différée |

**Robustesse aux données manquantes :** chaque paramètre absent est exclu du calcul
(score partiel proportionnel — jamais d'erreur sur données incomplètes).

---

## 🎨 Stack technique

| Technologie | Usage |
|------------|-------|
| React 18 + Vite | Framework UI + bundler |
| React Router v6 | Routing SPA + guards par rôle |
| Zustand | État global (auth, UI) |
| Tailwind CSS | Styles utilitaires + design system |
| Recharts | Graphiques (Area, Bar, Pie) |
| Lucide React | Icônes médicales |
| Google Fonts | Syne (titres) + DM Sans (corps) |

---

## 👥 Acteurs et permissions

| Acteur | Accès |
|--------|-------|
| **Médecin Urgentiste** | File priorisée, alertes critiques, prescriptions, surclassement, rapports |
| **Infirmier(e)** | Enregistrement patients, constantes vitales, prises médicamenteuses |
| **Admin. Hospitalier** | Supervision globale, KPIs, gestion utilisateurs, export |
| **Super Admin** | Configuration seuils, sécurité, backup, audit complet |

---

## 📦 Variables d'environnement (.env)

```env
VITE_APP_NAME=MediSmart
VITE_API_URL=/api/v1
VITE_DEMO_MODE=true
VITE_VERSION=2.1.0
```

---

*© 2025 MediSmart · Nour Mlayeh & Farah Boudagga ·*
