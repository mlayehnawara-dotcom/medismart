
import { Routes, Route, Navigate } from 'react-router-dom';
import useAppStore from '../store/appStore.js';
import Layout from '../components/layout/Layout.jsx';
import { ROUTE_ACCESS } from '../config/roleAccess.js';

import Landing from '../pages/Landing.jsx';
import Login from '../pages/Auth/Login.jsx';

import Dashboard from '../pages/Dashboard/Dashboard.jsx';
import PriorityQueue from '../pages/PriorityQueue/PriorityQueue.jsx';
import PatientDetails from '../pages/PatientDetails/PatientDetails.jsx';
import NewPatient from '../pages/Patients/NewPatient.jsx';
import Vitals from '../pages/Vitals/Vitals.jsx';
import Prescriptions from '../pages/Prescriptions/Prescriptions.jsx';
import TherapeuticTracking from '../pages/TherapeuticTracking/TherapeuticTracking.jsx';
import TherapeuticCalendar from '../pages/TherapeuticCalendar/TherapeuticCalendar.jsx';
import Alerts from '../pages/Alerts/Alerts.jsx';
import DecisionSupport from '../pages/DecisionSupport/DecisionSupport.jsx';

import Analytics from '../pages/Insights/Insights.jsx';
import ServiceActivity from '../pages/ServiceActivity/ServiceActivity.jsx';
import UserManagement from '../pages/UserManagement/UserManagement.jsx';
import AuditLogs from '../pages/AuditLogs/AuditLogs.jsx';
import Settings from '../pages/Settings/Settings.jsx';
import SystemMonitoring from '../pages/SystemMonitoring/SystemMonitoring.jsx';
import Profile from '../pages/Profile/Profile.jsx';
import NotFound from '../pages/NotFound/NotFound.jsx';

function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, currentUser } = useAppStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser?.role)) {
    return <Navigate to="/app" replace />;
  }

  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.dashboard}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="queue"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.queue}>
              <PriorityQueue />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients/new"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.newPatient}>
              <NewPatient />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients/:id"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.patientDetails}>
              <PatientDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="vitals"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.vitals}>
              <Vitals />
            </ProtectedRoute>
          }
        />
        <Route
          path="prescriptions"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.prescriptions}>
              <Prescriptions />
            </ProtectedRoute>
          }
        />
        <Route
          path="therapeutic"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.therapeutic}>
              <TherapeuticTracking />
            </ProtectedRoute>
          }
        />
        <Route
          path="therapeutic/calendar"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.therapeuticCalendar}>
              <TherapeuticCalendar />
            </ProtectedRoute>
          }
        />

        <Route
          path="alerts"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.alerts}>
              <Alerts />
            </ProtectedRoute>
          }
        />
        <Route
          path="decision"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.decision}>
              <DecisionSupport />
            </ProtectedRoute>
          }
        />

        <Route
          path="analytics"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.analytics}>
              <Analytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="activity"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.activity}>
              <ServiceActivity />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.users}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="audit"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.audit}>
              <AuditLogs />
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.settings}>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="monitoring"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.monitoring}>
              <SystemMonitoring />
            </ProtectedRoute>
          }
        />

        <Route
          path="profile"
          element={
            <ProtectedRoute allowedRoles={ROUTE_ACCESS.profile}>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
