/**
 * MediSmart — usePatients Hook
 * Gère l'état et les opérations sur les patients avec cache local.
 */
import { useState, useEffect, useCallback } from 'react';
import { patientService } from '../services/patientService.js';
import { sortPatientsByPriority } from '../utils/scoring.js';

export function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await patientService.getAll();
      setPatients(sortPatientsByPriority(data));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateVitals = useCallback(async (id, vitals) => {
    const updated = await patientService.updateVitals(id, vitals);
    setPatients(prev => sortPatientsByPriority(prev.map(p => p.id === id ? updated : p)));
    return updated;
  }, []);

  const addPatient = useCallback(async (data) => {
    const created = await patientService.create(data);
    setPatients(prev => sortPatientsByPriority([...prev, created]));
    return created;
  }, []);

  const overridePriority = useCallback(async (id, level, reason, userId) => {
    const updated = await patientService.overridePriority(id, level, reason, userId);
    setPatients(prev => sortPatientsByPriority(prev.map(p => p.id === id ? updated : p)));
    return updated;
  }, []);

  const getById = useCallback((id) => patients.find(p => String(p.id) === String(id)) || null, [patients]);

  const stats = {
    total: patients.length,
    critical: patients.filter(p => p.priorityLevel === 'CRITIQUE').length,
    urgent:   patients.filter(p => p.priorityLevel === 'URGENT').length,
    semi:     patients.filter(p => p.priorityLevel === 'SEMI-URGENT').length,
    nonUrgent:patients.filter(p => p.priorityLevel === 'NON-URGENT').length,
    inTreatment: patients.filter(p => p.status === 'EN_TRAITEMENT').length,
  };

  return { patients, loading, error, stats, load, updateVitals, addPatient, overridePriority, getById };
}

export default usePatients;
