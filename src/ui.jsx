import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeftRight, ArrowRight, Bath, BedDouble, Building2, CheckCircle2, Heart, MapPin, Menu, Ruler, X } from "lucide-react";
import { properties, formatPKR, rentOf } from "./data.js";
import logo from "./assets/logo.png";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function Provider({ children }) {
  const [favorites, setFav] = useState(() => load("propverse-favorites", []));
  const [mine, setMine] = useState(() => load("propverse-listings", []));
  const [user, setUser] = useState(() => load("propverse-user", null));
  const [toast, setToast] = useState("");
  const [compare, setCmp] = useState(() => load("propverse-compare", []));
  const timer = useRef();
  const notify = m => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 2600); };
  const toggleFavorite = id => {
    const n = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
    setFav(n); store("propverse-favorites", n);
    notify(n.includes(id) ? "Saved to your favourites" : "Removed from favourites");
  };
  const toggleCompare = id => {
    if (!compare.includes(id) && compare.length >= 3) return notify("You can compare up to 3 properties");
    const n = compare.includes(id) ? compare.filter(x => x !== id) : [...compare, id];
    setCmp(n); store("propverse-compare", n);
    notify(n.includes(id) ? `Added to compare (${n.length}/3)` : "Removed from compare");
  };
  const addListing = l => { const n = [l, ...mine]; setMine(n); store("propverse-listings", n); };
  const signIn = u => { setUser(u); store("propverse-user", u); notify(u ? `Welcome, ${u.name}!` : "Signed out"); };
  const listings = useMemo(() => [...mine, ...properties], [mine]);
  return (
    <Ctx.Provider value={{ favorites, toggleFavorite, notify, listings, addListing, user, signIn, compare, toggleCompare }}>
      {children}
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </Ctx.Provider>
  );
}

export function PropertyCard({ p, rent }) {
  const { favorites, toggleFavorite, compare, toggleCompare } = useApp();
  const nav = useNavigate();
  const go = () => nav("/property/" + p.id);
  const saved = favorites.includes(p.id);
  return (
    <article className="property-card">
      <div className="property-photo">
        <img src={p.image} alt={p.title} onClick={go} style={{ cursor: "pointer" }} />
        <span className="verified"><CheckCircle2 size={12} />{p.tag}</span>
        <button className={saved ? "heart saved" : "heart"} onClick={() => toggleFavorite(p.id)} aria-label="Save property"><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
        <button className={compare.includes(p.id) ? "cmp on" : "cmp"} onClick={() => toggleCompare(p.id)} aria-label="Compare" title="Compare"><ArrowLeftRight size={15} /></button>
      </div>
      <div className="property-info">
        <div className="property-meta"><span><MapPin size={12} />{p.location}</span><span>{p.area}</span></div>
        <h3><Link to={"/property/" + p.id}>{p.title}</Link></h3>
        <strong>{rent ? formatPKR(rentOf(p)) + "/mo" : p.priceLabel}</strong>
        <div className="property-stats"><span><BedDouble size={14} />{p.beds}</span><span><Bath size={14} />{p.baths}</span><span><Ruler size={14} />{p.sqft} sqft</span><button onClick={go}><ArrowRight size={15} /></button></div>
      </div>
    </article>
  );
}

const LINKS = [["/", "Home"], ["/buy", "Buy"], ["/rent", "Rent"], ["/sell", "Sell"], ["/invest", "Invest"], ["/explore", "Explore"], ["/about", "About"]];
const REVEAL = ".section-wrap,.property-card,.city-card,.trust-strip>div,.steps>div,.ai-panel,.calculator-panel,.how-panel,.market-card,.panel,.stat,.proj,.detail-photo";

export function Layout() {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const { favorites, user, notify, compare } = useApp();

  useEffect(() => { setOpen(false); window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);

  // scroll-reveal animation for every card / section, including ones rendered later
  useEffect(() => {
    const seen = new WeakSet();
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; el.classList.add("in"); io.unobserve(el);
      setTimeout(() => { el.classList.remove("rv", "in"); el.style.transitionDelay = ""; }, 1100);
    }), { threshold: 0.1 });
    const scan = () => document.querySelectorAll(REVEAL).forEach((el, i) => {
      if (seen.has(el)) return;
      seen.add(el); el.classList.add("rv"); el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el);
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  const Brand = () => <Link className="brand" to="/" aria-label="PropVerse home"><img className="brand-logo" src={logo} alt="" /><span><strong>PropVerse</strong><small>Find. Invest. Grow.</small></span></Link>;

  return (
    <div className="site-shell">
      <header className="navbar">
        <Brand />
        <nav className={open ? "nav-links open" : "nav-links"}>
          {LINKS.map(([to, t]) => <NavLink key={to} to={to} end={to === "/"}>{t}</NavLink>)}
        </nav>
        <div className="nav-actions">
          <Link className="icon-button" to="/favourites" aria-label="Favourites"><Heart size={18} /><i>{favorites.length}</i></Link>
          <Link className="icon-button" to="/compare" aria-label="Compare" title="Compare"><ArrowLeftRight size={17} /><i>{compare.length}</i></Link>
          <button className="sign-in" onClick={() => nav(user ? "/dashboard" : "/auth")}>{user ? `Hi, ${user.name.split(" ")[0]}` : "Sign In"}</button>
        </div>
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      </header>

      <div key={pathname} className="page-wrap"><Outlet /></div>

      <footer id="footer">
        <div className="footer-main">
          <Brand />
          <p>A smarter, more thoughtful way to explore real estate in Pakistan.</p>
          <div className="footer-links">{LINKS.slice(1).map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}<Link to="/favourites">Favourites</Link></div>
          <form onSubmit={e => { e.preventDefault(); notify("Thanks for subscribing to the demo newsletter!"); e.target.reset(); }}>
            <label htmlFor="newsletter">Property insights, thoughtfully delivered</label>
            <div><input id="newsletter" type="email" required placeholder="Your email address" /><button aria-label="Subscribe"><ArrowRight /></button></div>
          </form>
        </div>
        <div className="footer-bottom"><span>© 2026 PROPVERSE. Demo frontend concept.</span><span>Built for Pakistan · Privacy · Terms</span></div>
      </footer>

    </div>
  );
}
