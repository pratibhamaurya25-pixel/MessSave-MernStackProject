import { useEffect, useState } from 'react';
import {
  Check,
  Clock3,
  Coffee,
  Leaf,
  LoaderCircle,
  Save,
  Salad,
  Users,
  Utensils,
} from 'lucide-react';
import api from '../api.js';

const MEALS = [
  { name: 'Breakfast', time: '7:30 – 9:00 AM', icon: Coffee, accent: 'peach' },
  { name: 'Lunch', time: '12:30 – 2:00 PM', icon: Salad, accent: 'green' },
  { name: 'Dinner', time: '7:30 – 9:00 PM', icon: Utensils, accent: 'lavender' },
];

function ManagerDashboard({ user }) {
  const [headcount, setHeadcount] = useState(null);
  const [menu, setMenu] = useState({ breakfast: '', lunch: '', dinner: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([api.get('/manager/headcount'), api.get('/meals/today')])
      .then(([headcountResponse, menuResponse]) => {
        if (!active) return;
        setHeadcount(headcountResponse.data);
        setMenu({
          breakfast: menuResponse.data.Breakfast || '',
          lunch: menuResponse.data.Lunch || '',
          dinner: menuResponse.data.Dinner || '',
        });
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || 'Could not load the manager dashboard.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function updateMenuField(event) {
    setMenu((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function saveMenu(event) {
    event.preventDefault();
    setIsSaving(true);
    setNotice('');
    setError('');

    try {
      const { data } = await api.post('/manager/menu', menu);
      setMenu({
        breakfast: data.Breakfast,
        lunch: data.Lunch,
        dinner: data.Dinner,
      });
      setNotice('Today’s menu has been updated.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save the menu. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="dashboard-page manager-page">
      <div className="dashboard-top page-shell">
        <div>
          <span className="section-kicker">MESS OPERATIONS</span>
          <h1>Welcome, {user.name.split(' ')[0]}</h1>
          <p>Today&apos;s meal counts and menu, all in one place.</p>
        </div>
        <div className="manager-live-pill"><span className="room-indicator" /> TODAY&apos;S OVERVIEW</div>
      </div>

      <section className="manager-headcount-section page-shell">
        <div className="section-heading-row dashboard-section-heading">
          <div>
            <span className="section-kicker">LIVE HEADCOUNT</span>
            <h2>Meal attendance</h2>
            <p>Real-time student choices help you prep the right amount.</p>
          </div>
          {headcount && <span className="total-students-pill"><Users size={16} /> {headcount.totalStudents} registered students</span>}
        </div>

        {error && <p className="form-error dashboard-error" role="alert">{error}</p>}

        {isLoading ? (
          <div className="loading-panel"><LoaderCircle className="spin" size={24} /> Loading today&apos;s overview…</div>
        ) : (
          <div className="manager-meal-grid">
            {MEALS.map(({ name, time, icon: Icon, accent }) => {
              const meal = headcount?.meals?.[name] || { Eating: 0, Skipping: 0, estimatedFoodSavedKg: 0 };
              return (
                <article className="manager-meal-card" key={name}>
                  <div className="manager-card-heading">
                    <span className={`meal-icon meal-icon-${accent}`}><Icon size={20} /></span>
                    <div><h3>{name}</h3><span><Clock3 size={13} /> {time}</span></div>
                    <span className="manager-card-total"><strong>{headcount?.totalStudents || 0}</strong><small>STUDENTS</small></span>
                  </div>
                  <div className="manager-count-row">
                    <div className="manager-count manager-count-eating"><span>Confirmed Eating</span><strong>{meal.Eating}</strong></div>
                    <div className="manager-count manager-count-skipping"><span>Skipped</span><strong>{meal.Skipping}</strong></div>
                  </div>
                  <div className="food-saved-row">
                    <span><Leaf size={16} /> Estimated food saved</span>
                    <strong>{Number(meal.estimatedFoodSavedKg).toFixed(2)} kg</strong>
                  </div>
                  <div className="manager-progress" aria-label={`${meal.Eating} of ${headcount?.totalStudents || 0} students confirmed eating`}>
                    <span style={{ width: `${headcount?.totalStudents ? Math.min((meal.Eating / headcount.totalStudents) * 100, 100) : 0}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {headcount && (
          <div className="total-impact-banner">
            <span className="impact-icon impact-icon-green"><Leaf size={20} /></span>
            <div><strong>{Number(headcount.estimatedFoodSavedKg).toFixed(2)} kg</strong><span>estimated food saved across all meals today</span></div>
            <span className="impact-banner-label"><Check size={15} /> MAKING AN IMPACT</span>
          </div>
        )}
      </section>

      <section className="menu-editor-section page-shell">
        <div className="menu-editor-card">
          <div className="menu-editor-intro">
            <span className="section-kicker">KEEP EVERYONE IN THE LOOP</span>
            <h2>Update today&apos;s menu</h2>
            <p>Share what&apos;s cooking so residents can make a thoughtful meal choice.</p>
            <div className="menu-editor-tip"><Clock3 size={17} /><span>Try to post menu updates before meal choices open.</span></div>
          </div>
          <form className="menu-editor-form" onSubmit={saveMenu}>
            {MEALS.map(({ name, icon: Icon, accent }) => {
              const fieldName = name.toLowerCase();
              return (
                <label className="form-field" key={name}>
                  <span><i className={`editor-icon editor-icon-${accent}`}><Icon size={15} /></i>{name}</span>
                  <input name={fieldName} onChange={updateMenuField} placeholder={`Add ${name.toLowerCase()} items`} required value={menu[fieldName]} />
                </label>
              );
            })}
            {notice && <p className="form-success" role="status"><Check size={15} /> {notice}</p>}
            <button className="button button-primary menu-save-button" disabled={isSaving} type="submit">
              {isSaving ? <LoaderCircle className="spin" size={17} /> : <Save size={17} />}
              {isSaving ? 'Saving menu…' : 'Save today’s menu'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default ManagerDashboard;