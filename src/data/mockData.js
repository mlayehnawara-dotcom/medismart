export const patients = [
  {
    id: "P001", firstName: "Sarra", lastName: "Mansouri", age: 67, gender: "F",
    bloodType: "A+", cin: "08567432", phone: "+216 22 345 678",
    address: "12 Rue de Carthage, Tunis",
    emergencyContact: { name: "Karim Mansouri", relation: "Fils", phone: "+216 55 876 543" },
    admissionTime: "2025-04-14T08:23:00", room: "Salle 3A",
    priorityLevel: "CRITIQUE", priorityScore: 92, scoreTrend: "up",
    chiefComplaint: "Douleur thoracique irradiante, dyspnée sévère",
    vitals: { hr: 118, bp: "165/98", spo2: 88, temp: 38.9, rr: 28, gcs: 13 },
    conditions: ["Fibrillation auriculaire", "HTA", "Diabète type 2"],
    allergies: ["Pénicilline", "Aspirine"],
    adherenceRate: 72, waitTime: "00:08", status: "EN_TRAITEMENT",
    physician: "Dr. Mehdi Karoui", nurse: "Inf. Amal Trabelsi",
    scoreBreakdown: { vitals: 35, symptoms: 28, history: 20, consciousness: 9 }
  },
  {
    id: "P002", firstName: "Ayoub", lastName: "Brahmi", age: 34, gender: "M",
    bloodType: "O-", cin: "12345678", phone: "+216 97 123 456",
    address: "7 Avenue Habib Bourguiba, Sfax",
    emergencyContact: { name: "Rim Brahmi", relation: "Épouse", phone: "+216 55 234 567" },
    admissionTime: "2025-04-14T09:15:00", room: "Salle 1B",
    priorityLevel: "URGENT", priorityScore: 74, scoreTrend: "stable",
    chiefComplaint: "Traumatisme crânien, perte de conscience brève",
    vitals: { hr: 95, bp: "145/88", spo2: 96, temp: 37.2, rr: 18, gcs: 14 },
    conditions: ["Traumatisme crânien léger"],
    allergies: [],
    adherenceRate: 95, waitTime: "00:22", status: "EN_ATTENTE",
    physician: "Dr. Mehdi Karoui", nurse: "Inf. Youssef Ben Ali",
    scoreBreakdown: { vitals: 25, symptoms: 22, history: 18, consciousness: 9 }
  },
  {
    id: "P003", firstName: "Leila", lastName: "Gharbi", age: 52, gender: "F",
    bloodType: "B+", cin: "05678901", phone: "+216 71 456 789",
    address: "23 Rue Ibn Khaldoun, Sousse",
    emergencyContact: { name: "Hichem Gharbi", relation: "Époux", phone: "+216 52 678 901" },
    admissionTime: "2025-04-14T10:45:00", room: "Salle 2C",
    priorityLevel: "SEMI-URGENT", priorityScore: 51, scoreTrend: "down",
    chiefComplaint: "Céphalées intenses, vertiges, nausées",
    vitals: { hr: 82, bp: "138/85", spo2: 98, temp: 37.6, rr: 16, gcs: 15 },
    conditions: ["Migraine chronique", "HTA légère"],
    allergies: ["Codéine"],
    adherenceRate: 88, waitTime: "00:45", status: "EN_ATTENTE",
    physician: "Dr. Fatma Jebali", nurse: "Inf. Amal Trabelsi",
    scoreBreakdown: { vitals: 15, symptoms: 18, history: 12, consciousness: 6 }
  },
  {
    id: "P004", firstName: "Mohamed Amine", lastName: "Zarrouk", age: 78, gender: "M",
    bloodType: "AB+", cin: "00234567", phone: "+216 73 890 123",
    address: "5 Rue des Jasmins, Monastir",
    emergencyContact: { name: "Nadia Zarrouk", relation: "Fille", phone: "+216 98 012 345" },
    admissionTime: "2025-04-14T11:30:00", room: "Salle 4A",
    priorityLevel: "CRITIQUE", priorityScore: 89, scoreTrend: "up",
    chiefComplaint: "Détresse respiratoire aiguë, cyanose périphérique",
    vitals: { hr: 128, bp: "180/110", spo2: 84, temp: 39.4, rr: 32, gcs: 12 },
    conditions: ["BPCO sévère", "ICC", "HTA", "Diabète type 2"],
    allergies: ["Sulfamides"],
    adherenceRate: 61, waitTime: "00:05", status: "EN_TRAITEMENT",
    physician: "Dr. Mehdi Karoui", nurse: "Inf. Youssef Ben Ali",
    scoreBreakdown: { vitals: 38, symptoms: 26, history: 22, consciousness: 3 }
  },
  {
    id: "P005", firstName: "Nour", lastName: "Ezzine", age: 28, gender: "F",
    bloodType: "O+", cin: "18901234", phone: "+216 25 678 901",
    address: "88 Rue de la République, Tunis",
    emergencyContact: { name: "Bilel Ezzine", relation: "Frère", phone: "+216 54 321 987" },
    admissionTime: "2025-04-14T12:10:00", room: "Salle 1A",
    priorityLevel: "NON-URGENT", priorityScore: 22, scoreTrend: "down",
    chiefComplaint: "Entorse cheville droite, douleur modérée",
    vitals: { hr: 72, bp: "118/75", spo2: 99, temp: 36.9, rr: 14, gcs: 15 },
    conditions: [],
    allergies: [],
    adherenceRate: 100, waitTime: "01:20", status: "EN_ATTENTE",
    physician: "Dr. Fatma Jebali", nurse: "Inf. Amal Trabelsi",
    scoreBreakdown: { vitals: 5, symptoms: 8, history: 6, consciousness: 3 }
  },
  {
    id: "P006", firstName: "Bilel", lastName: "Amri", age: 45, gender: "M",
    bloodType: "A-", cin: "07891234", phone: "+216 71 234 567",
    address: "34 Av. Mohamed V, Tunis",
    emergencyContact: { name: "Sirine Amri", relation: "Épouse", phone: "+216 55 432 109" },
    admissionTime: "2025-04-14T13:05:00", room: "Salle 3B",
    priorityLevel: "URGENT", priorityScore: 68, scoreTrend: "stable",
    chiefComplaint: "Douleur abdominale aiguë RLQ, fièvre",
    vitals: { hr: 102, bp: "132/84", spo2: 97, temp: 38.7, rr: 20, gcs: 15 },
    conditions: ["Suspicion appendicite"],
    allergies: ["Ibuprofen"],
    adherenceRate: 90, waitTime: "00:35", status: "EN_ATTENTE",
    physician: "Dr. Mehdi Karoui", nurse: "Inf. Youssef Ben Ali",
    scoreBreakdown: { vitals: 22, symptoms: 24, history: 16, consciousness: 6 }
  },
];

export const prescriptions = [
  {
    id: "PR001", patientId: "P001", patientName: "Sarra Mansouri",
    medication: "Amiodarone", dosage: "200mg", route: "IV",
    frequency: "Toutes les 8h", duration: "7 jours",
    prescribedBy: "Dr. Mehdi Karoui", prescribedAt: "2025-04-14T08:45:00",
    startDate: "2025-04-14", endDate: "2025-04-21",
    indication: "Fibrillation auriculaire",
    adherenceData: [
      { date: "8 Avr", rate: 100 }, { date: "9 Avr", rate: 67 }, { date: "10 Avr", rate: 100 },
      { date: "11 Avr", rate: 67 }, { date: "12 Avr", rate: 100 }, { date: "13 Avr", rate: 100 }, { date: "14 Avr", rate: 67 }
    ],
    dailyIntakes: [
      { time: "08:00", taken: true, takenAt: "08:12" },
      { time: "16:00", taken: true, takenAt: "16:05" },
      { time: "00:00", taken: false, takenAt: null },
    ],
    adherenceRate7d: 72, adherenceRate30d: 78, status: "ACTIVE",
    notes: "Surveiller QT long, ECG quotidien requis"
  },
  {
    id: "PR002", patientId: "P001", patientName: "Sarra Mansouri",
    medication: "Héparine sodique", dosage: "5000 UI", route: "SC",
    frequency: "Toutes les 12h", duration: "10 jours",
    prescribedBy: "Dr. Mehdi Karoui", prescribedAt: "2025-04-14T08:47:00",
    startDate: "2025-04-14", endDate: "2025-04-24",
    indication: "Anticoagulation FA",
    adherenceData: [
      { date: "8 Avr", rate: 100 }, { date: "9 Avr", rate: 100 }, { date: "10 Avr", rate: 100 },
      { date: "11 Avr", rate: 50 }, { date: "12 Avr", rate: 100 }, { date: "13 Avr", rate: 100 }, { date: "14 Avr", rate: 100 }
    ],
    dailyIntakes: [
      { time: "08:00", taken: true, takenAt: "08:15" },
      { time: "20:00", taken: true, takenAt: "20:08" },
    ],
    adherenceRate7d: 93, adherenceRate30d: 89, status: "ACTIVE",
    notes: "Contrôle TP/INR régulier"
  },
  {
    id: "PR003", patientId: "P002", patientName: "Ayoub Brahmi",
    medication: "Paracétamol", dosage: "1g", route: "PO",
    frequency: "Toutes les 6h", duration: "5 jours",
    prescribedBy: "Dr. Mehdi Karoui", prescribedAt: "2025-04-14T09:30:00",
    startDate: "2025-04-14", endDate: "2025-04-19",
    indication: "Douleur et fièvre post-traumatisme",
    adherenceData: [
      { date: "8 Avr", rate: 100 }, { date: "9 Avr", rate: 100 }, { date: "10 Avr", rate: 100 },
      { date: "11 Avr", rate: 100 }, { date: "12 Avr", rate: 75 }, { date: "13 Avr", rate: 100 }, { date: "14 Avr", rate: 100 }
    ],
    dailyIntakes: [
      { time: "09:00", taken: true, takenAt: "09:05" },
      { time: "15:00", taken: true, takenAt: "15:10" },
      { time: "21:00", taken: false, takenAt: null },
    ],
    adherenceRate7d: 96, adherenceRate30d: 94, status: "ACTIVE",
    notes: "Ne pas dépasser 4g/24h"
  },
  {
    id: "PR004", patientId: "P003", patientName: "Leila Gharbi",
    medication: "Sumatriptan", dosage: "50mg", route: "PO",
    frequency: "À la demande (max 2/24h)", duration: "30 jours",
    prescribedBy: "Dr. Fatma Jebali", prescribedAt: "2025-04-10T14:00:00",
    startDate: "2025-04-10", endDate: "2025-05-10",
    indication: "Migraine aiguë",
    adherenceData: [
      { date: "8 Avr", rate: 90 }, { date: "9 Avr", rate: 85 }, { date: "10 Avr", rate: 90 },
      { date: "11 Avr", rate: 85 }, { date: "12 Avr", rate: 90 }, { date: "13 Avr", rate: 85 }, { date: "14 Avr", rate: 88 }
    ],
    dailyIntakes: [
      { time: "10:45", taken: true, takenAt: "10:52" },
    ],
    adherenceRate7d: 88, adherenceRate30d: 85, status: "ACTIVE",
    notes: "Patient informée sur les contre-indications vasculaires"
  },
];

export const alerts = [
  {
    id: "A001", patientId: "P001", patientName: "Sarra Mansouri",
    type: "CRITICAL", category: "VITALS",
    title: "SpO2 critique — 88%",
    message: "La saturation en oxygène est inférieure à 90%. Risque d'hypoxémie sévère. Intervention immédiate requise.",
    triggeredAt: "2025-04-14T08:30:00", acknowledgedAt: null, acknowledgedBy: null, status: "ACTIVE",
    ruleTriggered: "RÈGLE_VITAUX_SPO2 : SpO2 < 90% → Alerte Critique",
    recommendations: [
      "Administrer oxygénothérapie nasale (2-4 L/min)",
      "Surveillance continue SpO2 et FC",
      "Préparer protocole intubation si SpO2 < 85%",
      "Bilan gazométrique artériel (GDS) urgent"
    ],
    severity: 10
  },
  {
    id: "A002", patientId: "P004", patientName: "Mohamed Amine Zarrouk",
    type: "CRITICAL", category: "RESPIRATORY",
    title: "Détresse respiratoire aiguë — FR 32/min",
    message: "Fréquence respiratoire très élevée (32/min) associée à SpO2 84%. BPCO décompensée probable.",
    triggeredAt: "2025-04-14T11:35:00", acknowledgedAt: null, acknowledgedBy: null, status: "ACTIVE",
    ruleTriggered: "RÈGLE_RESPI_AIGUË : FR > 30 ET SpO2 < 88% → Alerte Critique",
    recommendations: [
      "Ventilation non invasive (VNI) immédiate",
      "Bronchodilatateurs nébulisés en urgence",
      "Corticothérapie systémique IV",
      "Appel pneumologue de garde"
    ],
    severity: 10
  },
  {
    id: "A003", patientId: "P001", patientName: "Sarra Mansouri",
    type: "WARNING", category: "ADHERENCE",
    title: "Non-adhérence thérapeutique — 72%",
    message: "Le taux d'adhérence est inférieur à 80% sur les 7 derniers jours.",
    triggeredAt: "2025-04-14T10:00:00", acknowledgedAt: "2025-04-14T10:15:00",
    acknowledgedBy: "Dr. Mehdi Karoui", status: "ACKNOWLEDGED",
    ruleTriggered: "RÈGLE_ADHÉRENCE : Taux < 80% sur 7j → Alerte Warning",
    recommendations: ["Entretien motivationnel avec le patient", "Révision du schéma thérapeutique"],
    severity: 6
  },
  {
    id: "A004", patientId: "P004", patientName: "Mohamed Amine Zarrouk",
    type: "WARNING", category: "CARDIAC",
    title: "Tachycardie soutenue — FC 128 bpm",
    message: "Fréquence cardiaque > 120 bpm depuis plus de 30 minutes.",
    triggeredAt: "2025-04-14T11:40:00", acknowledgedAt: null, acknowledgedBy: null, status: "ACTIVE",
    ruleTriggered: "RÈGLE_CARDIO : FC > 120 persistante → Alerte Warning",
    recommendations: ["ECG 12 dérivations urgent", "Surveillance FC continue"],
    severity: 7
  },
  {
    id: "A005", patientId: "P006", patientName: "Bilel Amri",
    type: "WARNING", category: "FEVER",
    title: "Fièvre + douleur abdominale — Suspicion appendicite",
    message: "Association fièvre 38.7°C + douleur abdominale RLQ. Évaluation chirurgicale recommandée.",
    triggeredAt: "2025-04-14T13:10:00", acknowledgedAt: null, acknowledgedBy: null, status: "ACTIVE",
    ruleTriggered: "RÈGLE_DOULEUR_ABDO : Temp > 38.5 + Score douleur > 7 → Alerte Warning",
    recommendations: ["NFS + CRP urgent", "Échographie abdominale", "Consultation chirurgie viscérale"],
    severity: 7
  },
  {
    id: "A006", patientId: "P003", patientName: "Leila Gharbi",
    type: "INFO", category: "GENERAL",
    title: "Score de priorité en amélioration",
    message: "Score de priorité en baisse de 65 → 51 en 2h. Bonne réponse au traitement.",
    triggeredAt: "2025-04-14T12:45:00", acknowledgedAt: "2025-04-14T12:50:00",
    acknowledgedBy: "Inf. Amal Trabelsi", status: "ACKNOWLEDGED",
    ruleTriggered: "RÈGLE_AMÉLIORATION : Score diminue > 10pts en 2h → Info",
    recommendations: ["Continuer la surveillance standard", "Réévaluer dans 2h"],
    severity: 2
  },
];

export const users = [
  { id: "U001", firstName: "Mehdi", lastName: "Karoui", role: "MEDECIN", specialty: "Urgentiste", email: "m.karoui@medismart.tn", status: "ACTIVE", lastLogin: "2025-04-14T08:00:00", matricule: "MED-2019-0045" },
  { id: "U002", firstName: "Fatma", lastName: "Jebali", role: "MEDECIN", specialty: "Urgentiste Senior", email: "f.jebali@medismart.tn", status: "ACTIVE", lastLogin: "2025-04-14T07:45:00", matricule: "MED-2015-0028" },
  { id: "U003", firstName: "Amal", lastName: "Trabelsi", role: "INFIRMIER", specialty: "Soins d'urgence", email: "a.trabelsi@medismart.tn", status: "ACTIVE", lastLogin: "2025-04-14T07:30:00", matricule: "INF-2021-0112" },
  { id: "U004", firstName: "Youssef", lastName: "Ben Ali", role: "INFIRMIER", specialty: "Soins intensifs", email: "y.benali@medismart.tn", status: "ACTIVE", lastLogin: "2025-04-14T08:15:00", matricule: "INF-2020-0087" },
  { id: "U005", firstName: "Sihem", lastName: "Baccouche", role: "ADMIN_HOSPITAL", specialty: null, email: "s.baccouche@medismart.tn", status: "ACTIVE", lastLogin: "2025-04-13T16:00:00", matricule: "ADM-2018-0009" },
  { id: "U006", firstName: "Walid", lastName: "Chaouachi", role: "SUPER_ADMIN", specialty: null, email: "w.chaouachi@medismart.tn", status: "ACTIVE", lastLogin: "2025-04-14T09:00:00", matricule: "SYS-2017-0002" },
];

export const kpiData = {
  totalPatientsToday: 47, criticalCases: 2, urgentCases: 8,
  averageWaitTime: "00:34", averageAdherence: 82, alertsActive: 4,
  alertsAcknowledged: 12, bedOccupancy: 78, staffOnDuty: 14,
  systemUptime: 99.98,
};

export const activityData = [
  { time: "00h", patients: 12 }, { time: "02h", patients: 8 },
  { time: "04h", patients: 6 }, { time: "06h", patients: 9 },
  { time: "08h", patients: 18 }, { time: "10h", patients: 28 },
  { time: "12h", patients: 35 }, { time: "14h", patients: 42 },
  { time: "16h", patients: 47 }, { time: "18h", patients: 44 },
  { time: "20h", patients: 38 }, { time: "22h", patients: 26 },
];

export const adherenceTrendData = [
  { date: "8 Avr", global: 78, target: 85 }, { date: "9 Avr", global: 81, target: 85 },
  { date: "10 Avr", global: 79, target: 85 }, { date: "11 Avr", global: 83, target: 85 },
  { date: "12 Avr", global: 80, target: 85 }, { date: "13 Avr", global: 84, target: 85 },
  { date: "14 Avr", global: 82, target: 85 },
];

export const priorityDistribution = [
  { name: "CRITIQUE", value: 2, color: "#FF2D55" },
  { name: "URGENT", value: 8, color: "#FF9500" },
  { name: "SEMI-URGENT", value: 18, color: "#00D4FF" },
  { name: "NON-URGENT", value: 19, color: "#30D158" },
];

export const auditLogs = [
  { id: "L001", timestamp: "2025-04-14T13:45:00", user: "Dr. Mehdi Karoui", action: "OVERRIDE_PRIORITY", details: "Surclassement priorité P003 → URGENT", ipAddress: "192.168.1.45" },
  { id: "L002", timestamp: "2025-04-14T13:30:00", user: "Inf. Amal Trabelsi", action: "RECORD_VITALS", details: "Enregistrement constantes P001", ipAddress: "192.168.1.67" },
  { id: "L003", timestamp: "2025-04-14T13:15:00", user: "Dr. Fatma Jebali", action: "ACKNOWLEDGE_ALERT", details: "Acquittement alerte A003", ipAddress: "192.168.1.52" },
  { id: "L004", timestamp: "2025-04-14T13:00:00", user: "Inf. Youssef Ben Ali", action: "REGISTER_PATIENT", details: "Enregistrement nouveau patient P006", ipAddress: "192.168.1.71" },
  { id: "L005", timestamp: "2025-04-14T12:45:00", user: "Dr. Mehdi Karoui", action: "CREATE_PRESCRIPTION", details: "Prescription PR010 créée pour P006", ipAddress: "192.168.1.45" },
  { id: "L006", timestamp: "2025-04-14T12:30:00", user: "Inf. Amal Trabelsi", action: "RECORD_INTAKE", details: "Prise médicament enregistrée PR001", ipAddress: "192.168.1.67" },
  { id: "L007", timestamp: "2025-04-14T12:15:00", user: "Sihem Baccouche", action: "EXPORT_REPORT", details: "Export rapport activité journalière", ipAddress: "192.168.1.88" },
  { id: "L008", timestamp: "2025-04-14T12:00:00", user: "Walid Chaouachi", action: "UPDATE_THRESHOLD", details: "Seuil SpO2 critique modifié: 92% → 90%", ipAddress: "192.168.1.99" },
];

export const clinicalThresholds = [
  { id: "TH001", parameter: "SpO2", criticalLow: 90, warningLow: 94, unit: "%", description: "Saturation pulsée en oxygène" },
  { id: "TH002", parameter: "Fréquence cardiaque", criticalLow: 40, warningLow: 50, criticalHigh: 130, warningHigh: 110, unit: "bpm" },
  { id: "TH003", parameter: "Pression artérielle systolique", criticalLow: 80, warningLow: 90, criticalHigh: 190, warningHigh: 160, unit: "mmHg" },
  { id: "TH004", parameter: "Température", criticalLow: 35, warningLow: 36, criticalHigh: 40, warningHigh: 38.5, unit: "°C" },
  { id: "TH005", parameter: "Fréquence respiratoire", criticalLow: 8, warningLow: 10, criticalHigh: 30, warningHigh: 24, unit: "/min" },
  { id: "TH006", parameter: "GCS", criticalLow: 8, warningLow: 12, unit: "points" },
];

export const ROLES = {
  MEDECIN: { label: "Médecin Urgentiste", color: "#00D4FF", description: "Accès clinique complet" },
  INFIRMIER: { label: "Infirmier(e)", color: "#30D158", description: "Enregistrement et suivi patients" },
  ADMIN_HOSPITAL: { label: "Administrateur Hospitalier", color: "#BF5AF2", description: "Supervision et rapports" },
  SUPER_ADMIN: { label: "Super Administrateur", color: "#FF9500", description: "Configuration système avancée" },
};
