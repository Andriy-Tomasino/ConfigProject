import styles from './app.module.css';
import { useEffect, useState, FormEvent } from 'react';
import { PlannerHero } from './components/PlannerHero';
import { SessionCatalog } from './components/SessionCatalog';
import { EnrollmentManager, EnrollmentFormValues } from './components/EnrollmentManager';
import { TrainingSession } from './types';
import { apiClient, EnrollmentPayload } from './utils/api';

export default function App() {
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [formValues, setFormValues] = useState<EnrollmentFormValues>({
    participantName: '',
    participantEmail: '',
  });
  const [submitState, setSubmitState] = useState<'idle' | 'submitting'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1. Fetch sessions and categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [sessionsData, categoriesData] = await Promise.all([
          apiClient.getSessions(),
          apiClient.getCategories(),
        ]);
        setSessions(sessionsData);
        setCategories(categoriesData);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to load sessions and categories');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // 2. Use SessionCatalog component to show sessions.
  //    2.1 Implement filtering by category
  const filteredSessions = selectedCategory === 'all'
    ? sessions
    : sessions.filter((session) => session.category === selectedCategory);

  //    2.2 Implement session selecting
  const selectedSession = selectedSessionId
    ? sessions.find((s) => s.id === selectedSessionId) || null
    : null;

  // 3. Additional AI task: Use EnrollmentManager component and Post "sessions/:id/enroll" endpoint
  const handleEnrollSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!selectedSessionId) {
      setError('Please select a session first');
      return;
    }

    setSubmitState('submitting');
    setError(null);
    setMessage(null);

    try {
      const updatedSession = await apiClient.enrollInSession(selectedSessionId, formValues);
      
      // Update the session in the sessions array
      setSessions((prev) =>
        prev.map((s) => (s.id === selectedSessionId ? updatedSession : s))
      );

      setMessage('Successfully enrolled in session!');
      setFormValues({ participantName: '', participantEmail: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enroll in session');
    } finally {
      setSubmitState('idle');
    }
  };

  const handleFieldChange = (field: keyof EnrollmentFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className={styles.app}>
      <PlannerHero />
      <SessionCatalog
        sessions={filteredSessions}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedSessionId={selectedSessionId}
        onSelectSession={setSelectedSessionId}
        loading={loading}
      />
      <EnrollmentManager
        session={selectedSession}
        formValues={formValues}
        state={submitState}
        message={message}
        error={error}
        onFieldChange={handleFieldChange}
        onSubmit={handleEnrollSubmit}
      />
    </div>
  );
}
