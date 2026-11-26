import { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  Check,
  ChevronRight,
  Clock3,
  Coffee,
  Leaf,
  Salad,
  Sparkles,
  Utensils,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api.js';

const FALLBACK_MENU = {
  date: '',
  Breakfast: 'Poha, banana, and chai',
  Lunch: 'Dal, rice, roti, and seasonal vegetables',
  Dinner: 'Paneer curry, rice, and salad',
};

const MEALS = [
  { name: 'Breakfast', time: '7:30 – 9:00 AM', icon: Coffee, accent: 'peach' },
  { name: 'Lunch', time: '12:30 – 2:00 PM', icon: Salad, accent: 'green' },
  { name: 'Dinner', time: '7:30 – 9:00 PM', icon: Utensils, accent: 'lavender' },
];

function Home({ user }) {
  const [menu, setMenu] = useState(FALLBACK_MENU);
  const [menuError, setMenuError] = useState(false);
  const [impact, setImpact] = useState(null);
  const [attendanceState, setAttendanceState] = useState({ userId: null, meals: null });

  useEffect(() => {
    let active = true;

    api.get('/meals/today')
      .then(({ data }) => {
        if (active) {
          setMenu(data);
          setMenuError(false);
        }
      })
      .catch(() => {
        if (active) setMenuError(true);
      });

    api.get('/meals/impact')
      .then(({ data }) => {
        if (active) setImpact(data);
      })
      .catch(() => {
        if (active) setImpact(null);
      });

    if (user?.id) {
      api.get('/meals/my-attendance')
        .then(({ data }) => {
          if (active) setAttendanceState({ userId: user.id, meals: data.meals });
        })
        .catch(() => {
          if (active) setAttendanceState({ userId: user.id, meals: null });
        });
    }

    return () => {
      active = false;
    };
  }, [user]);

  const mealCount = impact?.mealsSavedToday ?? 0;
  const foodSaved = impact?.estimatedFoodSavedKg ?? 0;
  const residents = impact?.totalStudents ?? 0;
  const dashboardPath = user?.role === 'manager' ? '/manager' : '/student';
  const attendance = attendanceState.userId === user?.id ? attendanceState.meals : null;

  return (
    <main>
      <section className="hero-section">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="page-shell hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> A better way to dine together</div>
            <h1>Zero Food Waste.<br /><span>Smarter Hostel Dining.</span></h1>
            <p className="hero-description">
              Your meal choice makes a difference. Let the mess know at least 4 hours ahead,
              skip what you won&apos;t eat, and turn less waste into rewards.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary button-large" to={user ? dashboardPath : '/login'}>
                Mark Today&apos;s Meals <ArrowRight size={18} />
              </Link>
              <a className="text-link" href="#how-it-works">See how it works <ChevronRight size={16} /></a>
            </div>
            <div className="hero-trust">
              <span className="trust-icon"><Check size={15} /></span>
              <span>Small choices. A lighter footprint.</span>
            </div>
          </div>

          <div className="hero-art" aria-label="Illustration of a fresh hostel meal and food-saving impact">
            <div className="art-sun" />
            <div className="art-leaf art-leaf-one"><Leaf size={30} /></div>
            <div className="art-leaf art-leaf-two"><Leaf size={22} /></div>
            <div className="plate-shadow" />
            <div className="plate">
              <div className="plate-food food-rice" />
              <div className="plate-food food-curry" />
              <div className="plate-food food-greens" />
              <div className="plate-food food-dal" />
              <div className="plate-center"><Sparkles size={20} /></div>
            </div>
            <div className="floating-note note-top">
              <span className="note-icon note-icon-green"><Leaf size={17} /></span>
              <span><strong>Good food, less waste</strong><small>One meal at a time</small></span>
            </div>
            <div className="floating-note note-bottom">
              <span className="note-icon note-icon-amber"><Award size={18} /></span>
              <span><strong>Earn as you save</strong><small>+10 points per skipped meal</small></span>
            </div>
            <span className="art-sparkle sparkle-one">✦</span>
            <span className="art-sparkle sparkle-two">✧</span>
          </div>
        </div>
      </section>

      <section className="impact-section page-shell" aria-label="Live impact statistics">
        <div className="impact-heading">
          <span className="section-kicker">OUR SHARED IMPACT</span>
          <span className="live-indicator"><i /> LIVE TODAY</span>
        </div>
        <div className="impact-grid">
          <article className="impact-card">
            <span className="impact-icon impact-icon-green"><Leaf size={20} /></span>
            <div><p>Meals Saved Today</p><strong>{mealCount}</strong><span>meals marked as skipping</span></div>
            <ArrowDownRight className="impact-trend" size={20} />
          </article>
          <article className="impact-card">
            <span className="impact-icon impact-icon-mint"><Sparkles size={20} /></span>
            <div><p>Food Waste Prevented</p><strong>{Number(foodSaved).toFixed(2)} <small>kg</small></strong><span>estimated from skipped meals</span></div>
            <ArrowDownRight className="impact-trend" size={20} />
          </article>
          <article className="impact-card">
            <span className="impact-icon impact-icon-amber"><Users size={20} /></span>
            <div><p>Active Hostel Residents</p><strong>{residents}</strong><span>students in our community</span></div>
            <span className="impact-mini-dots"><i /><i /><i /></span>
          </article>
        </div>
      </section>

      <section className="menu-section section-space">
        <div className="page-shell">
          <div className="section-heading-row">
            <div>
              <span className="section-kicker">FRESH FROM THE MESS</span>
              <h2>Today&apos;s Mess Menu</h2>
              <p>Good food is better when it&apos;s planned together.</p>
            </div>
            <div className="menu-date"><span className="date-dot" /> Today&apos;s menu</div>
          </div>
          {menuError && <p className="inline-notice">Showing sample dishes while the mess menu is unavailable.</p>}
          <div className="menu-grid">
            {MEALS.map(({ name, time, icon: Icon, accent }) => (
              <article className={`menu-card menu-card-${accent}`} key={name}>
                <div className="menu-card-top">
                  <span className={`meal-icon meal-icon-${accent}`}><Icon size={21} /></span>
                  <span className="menu-status"><i /> MENU POSTED</span>
                </div>
                <span className="meal-time"><Clock3 size={14} /> {time}</span>
                <h3>{name}</h3>
                <p className="menu-items">{menu[name] || 'Menu details coming soon'}</p>
                {attendance?.[name] && (
                  <span className={`attendance-chip ${attendance[name] === 'Skipping' ? 'attendance-chip-skip' : ''}`}>
                    <Check size={13} /> You&apos;re {attendance[name].toLowerCase()}
                  </span>
                )}
              </article>
            ))}
          </div>
          <div className="menu-footer">
            <span><Clock3 size={16} /> Please update your meal choice 4 hours before serving.</span>
            <Link className="text-link" to={user ? dashboardPath : '/login'}>
              Choose your meals <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="how-section section-space" id="how-it-works">
        <div className="page-shell">
          <div className="center-heading">
            <span className="section-kicker">SIMPLE BY DESIGN</span>
            <h2>How it works</h2>
            <p>Three little steps make a big difference to your mess.</p>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <span className="step-icon step-icon-peach"><Utensils size={22} /></span>
              <h3>Check today&apos;s menu</h3>
              <p>See what&apos;s cooking for breakfast, lunch, and dinner.</p>
            </article>
            <span className="step-connector"><ArrowRight size={18} /></span>
            <article className="step-card">
              <span className="step-number">02</span>
              <span className="step-icon step-icon-green"><Clock3 size={22} /></span>
              <h3>Toggle skip 4 hrs early</h3>
              <p>Tell the kitchen in time so they can plan just the right amount.</p>
            </article>
            <span className="step-connector"><ArrowRight size={18} /></span>
            <article className="step-card">
              <span className="step-number">03</span>
              <span className="step-icon step-icon-amber"><Award size={22} /></span>
              <h3>Earn canteen rewards</h3>
              <p>Get 10 reward points for every meal you choose to skip.</p>
            </article>
          </div>
          <div className="closing-cta">
            <div><strong>Make your next meal count.</strong><span>Join your hostel in choosing a more thoughtful way to dine.</span></div>
            <Link className="button button-primary" to={user ? dashboardPath : '/login'}>
              Get started <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-shell footer-inner">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark"><Leaf size={18} /></span>
            <span className="brand-copy"><strong>MessSave</strong><span>Smart Hostel Dining</span></span>
          </Link>
          <span>Thoughtful meals. A happier planet. <span className="footer-heart">♥</span></span>
        </div>
      </footer>
    </main>
  );
}

export default Home;