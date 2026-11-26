import { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Clock3,
  Coffee,
  Leaf,
  LoaderCircle,
  Salad,
  Utensils,
} from 'lucide-react';
import api from '../api.js';

const MEALS = [
  { name: 'Breakfast', time: '7:30 – 9:00 AM', icon: Coffee, accent: 'peach' },
  { name: 'Lunch', time: '12:30 – 2:00 PM', icon: Salad, accent: 'green' },
  { name: 'Dinner', time: '7:30 – 9:00 PM', icon: Utensils, accent: 'lavender' },
];

function StudentDashboard({ user, onUserUpdate }) {
  const [menu, setMenu] = useState(null);
  const [attendance, setAttendance] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [pendingMeal, setPendingMeal] = useState('');
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([api.get('/meals/today'), api.get('/meals/my-attendance')])
      .then(([menuResponse, attendanceResponse]) => {
        if (!active) return;
        setMenu(menuResponse.data);
        setAttendance(attendanceResponse.data.meals || {});
        onUserUpdate({ rewardPoints: attendanceResponse.data.rewardPoints });
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || 'Could not load today’s meals. Please try again.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onUserUpdate]);

  async function updateMeal(mealType, status) {
    if (!menu?.date) return;

    setPendingMeal(mealType);
    setNotice(null);
    setError('');
    try {
      const { data } = await api.post('/meals/toggle', {
        date: menu.date,
        mealType,
        status,
      });
      setAttendance((current) => ({ ...current, [mealType]: data.status }));
      onUserUpdate({ ...user, rewardPoints: data.rewardPoints });
      setNotice({
        type: 'success',
        message: data.pointsAwarded
          ? `${mealType} marked as skipping. You earned 10 reward points!`
          : `${mealType} updated to ${status.toLowerCase()}.`,
      });
    } catch (requestError) {
      setNotice({
        type: 'error',
        message: requestError.response?.data?.message || 'Could not update this meal. Please try again.',
      });
    } finally {
      setPendingMeal('');
    }
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-top page-shell">
        <div>
          <span className="section-kicker">YOUR MESS, YOUR CHOICE</span>
          <h1>Good morning, {user.name.split(' ')[0]} <span className="wave">✦</span></h1>
          <p>Make today’s meal plan work for you and your mess.</p>
        </div>
        <div className="room-pill"><span className="room-indicator" /> Room {user.roomNumber || '—'}</div>
      </div>

      <section className="student-summary page-shell">
        <article className="student-welcome-card">
          <div className="welcome-card-copy">
            <span className="summary-label">TODAY, TOGETHER</span>
            <h2>Every meal choice<br />helps us waste less.</h2>
            <p>Decide at least 4 hours before serving so the kitchen can plan just right.</p>
          </div>
          <div className="welcome-card-icon"><Leaf size={32} /></div>
          <div className="welcome-card-decoration" />
        </article>
        <article className="points-summary-card">
          <div className="points-card-top"><span className="summary-label">YOUR REWARDS</span><span className="points-icon"><Award size={20} /></span></div>
          <strong className="points-total">{user.rewardPoints || 0}</strong>
          <span className="points-caption">reward points</span>
          <div className="points-progress"><span style={{ width: `${Math.min(((user.rewardPoints || 0) % 100), 100)}%` }} /></div>
          <span className="points-next">{100 - ((user.rewardPoints || 0) % 100)} points to your next reward</span>
        </article>
      </section>

      <section className="student-meals-section page-shell">
        <div className="section-heading-row dashboard-section-heading">
          <div>
            <span className="section-kicker">A FRESH START</span>
            <h2>Today&apos;s meals</h2>
            <p>Choose what works for you. We&apos;ll let the kitchen know.</p>
          </div>
          <span className="meal-choice-note"><Clock3 size={15} /> Please choose 4 hrs ahead</span>
        </div>

        {notice && (
          <div className={`toast-message ${notice.type === 'error' ? 'toast-error' : ''}`} role="status">
            <span className="toast-check"><Check size={16} /></span>{notice.message}
            <button aria-label="Dismiss message" onClick={() => setNotice(null)} type="button">×</button>
          </div>
        )}
        {error && <p className="form-error dashboard-error" role="alert">{error}</p>}

        {isLoading ? (
          <div className="loading-panel"><LoaderCircle className="spin" size={24} /> Loading today&apos;s meals…</div>
        ) : (
          <div className="student-meal-grid">
            {MEALS.map(({ name, time, icon: Icon, accent }) => {
              const status = attendance[name];
              const isPending = pendingMeal === name;

              return (
                <article className={`student-meal-card student-meal-${accent}`} key={name}>
                  <div className="student-meal-header">
                    <span className={`meal-icon meal-icon-${accent}`}><Icon size={21} /></span>
                    <span className="meal-time"><Clock3 size={14} /> {time}</span>
                  </div>
                  <h3>{name}</h3>
                  <p className="student-meal-description">{menu?.[name] || 'Menu details coming soon'}</p>
                  {status ? (
                    <div className={`current-choice ${status === 'Skipping' ? 'current-choice-skip' : ''}`}>
                      <span className="choice-indicator" />
                      You&apos;re currently {status.toLowerCase()}
                    </div>
                  ) : (
                    <div className="current-choice choice-pending"><span className="choice-indicator" /> No choice yet</div>
                  )}
                  <div className="meal-toggle-actions">
                    <button
                      className={`meal-action meal-action-eat ${status === 'Eating' ? 'is-selected' : ''}`}
                      disabled={isPending}
                      onClick={() => updateMeal(name, 'Eating')}
                      type="button"
                    >
                      {isPending ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}
                      I&apos;m Eating
                    </button>
                    <button
                      className={`meal-action meal-action-skip ${status === 'Skipping' ? 'is-selected' : ''}`}
                      disabled={isPending}
                      onClick={() => updateMeal(name, 'Skipping')}
                      type="button"
                    >
                      {isPending ? <LoaderCircle className="spin" size={17} /> : <Leaf size={17} />}
                      Skip Meal (+10 Pts)
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <div className="student-tip"><span><Award size={17} /></span><p><strong>A little heads-up goes a long way.</strong> Update your choice at least 4 hours before serving to help the kitchen reduce food waste.</p></div>
      </section>
    </main>
  );
}

export default StudentDashboard;