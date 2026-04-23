import { http } from './api.js';

const EMPTY_OVERVIEW = {
  kpiData: {
    totalPatientsToday: 0,
    averageAdherence: 0,
    averageWaitTime: '00:00',
    staffOnDuty: 0,
    bedOccupancy: 0,
    systemUptime: 0,
    alertsActive: 0,
    activePrescriptions: 0,
  },
  activityData: [],
  adherenceTrendData: [],
  priorityDistribution: [],
  weeklyAdmissions: [],
  alerts: [],
};

const EMPTY_SERVICE_ACTIVITY = {
  alertsActive: 0,
  events: [],
  hourlyBreakdown: [],
};

export const analyticsService = {
  async getOverview() {
    try {
      const data = await http.get('/analytics/overview');
      return {
        ...EMPTY_OVERVIEW,
        ...(data || {}),
        kpiData: {
          ...EMPTY_OVERVIEW.kpiData,
          ...(data?.kpiData || {}),
        },
      };
    } catch {
      return EMPTY_OVERVIEW;
    }
  },

  async getServiceActivity() {
    try {
      const data = await http.get('/analytics/service-activity');
      return {
        ...EMPTY_SERVICE_ACTIVITY,
        ...(data || {}),
      };
    } catch {
      return EMPTY_SERVICE_ACTIVITY;
    }
  },
};

export default analyticsService;
