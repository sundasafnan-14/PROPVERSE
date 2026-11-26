import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeftRight, ArrowRight, Bath, BedDouble, CheckCircle2, Heart, LayoutGrid, List, Mail, MapPin, MessageCircle, Phone, Ruler } from "lucide-react";
import { useApp, PropertyCard } from "./ui.jsx";
import { formatPKR, priceLabel, rentOf, FALLBACK_IMG } from "./data.js";

const CITIES = ["Lahore", "Islamabad", "Karachi", "Rawalpindi"];
const PK = /^(\+92|0)3\d{9}$/;
const Head = ({ eyebrow, title, sub }) => <div className="page-head"><span className="eyebrow lilac">✦ {eyebrow}</span><h1>{title}</h1><p>{sub}</p></div>;
const Empty = ({ text, to = "/buy", cta = "Browse properties" }) => <div className="empty-state"><b>{text}</b><Link className="btn" to={to}>{cta}</Link></div>;

function Count({ to, suffix = "" }) {
  const [v, setV] = useState(0), ref = useRef();
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = t => { const k = Math.min((t - t0) / 1400, 1); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [to]);
  return <b ref={ref}>{v.toLocaleString()}{suffix}</b>;
}

/* ---------- Buy / Rent ---------- */
const TYPES = ["House", "Apartment", "Plot", "Commercial"];
const PLURAL = { House: "Houses", Apartment: "Apartments", Plot: "Plots", Commercial: "Commercial properties" };
const PH = "923000000000"; // demo number — replace with your real agent / office number
const ago = p => { const d = p.id > 1e6 ? Math.floor((Date.now() - p.id) / 864e5) : ((p.id * 3) % 12) + 1; return d <= 0 ? "Posted today" : d === 1 ? "Posted yesterday" : `Posted ${d} days ago`; };

function ListCard({ p, rent }) {
  const { favorites, toggleFavorite, compare, toggleCompare } = useApp();
  const nav = useNavigate(), saved = favorites.includes(p.id), go = () => nav("/property/" + p.id);
  return (
    <article className="lcard">
      <div className="ph property-photo">
        <img src={p.image} alt={p.title} onClick={go} />
        <span className="verified"><CheckCircle2 size={12} />{p.tag}</span>
        <button className={saved ? "heart saved" : "heart"} onClick={() => toggleFavorite(p.id)} aria-label="Save property"><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
        <button className={compare.includes(p.id) ? "cmp on" : "cmp"} onClick={() => toggleCompare(p.id)} aria-label="Compare" title="Compare"><ArrowLeftRight size={15} /></button>
      </div>
      <div className="bd">
        <div className="pr">{rent ? formatPKR(rentOf(p)) + " / month" : p.priceLabel}</div>
        <h3><Link to={"/property/" + p.id}>{p.title}</Link></h3>
        <div className="loc"><MapPin size={14} />{p.location}</div>
        <div className="facts">{p.beds > 0 && <><span><BedDouble size={15} />{p.beds} Beds</span><span><Bath size={15} />{p.baths} Baths</span></>}<span><Ruler size={15} />{p.area}</span><span className="tp">{p.type}</span></div>
        <p className="snip">{p.title} in {p.location}. {p.sqft} sqft covered area. Details verified and ready for viewing.</p>
        <div className="foot"><small className="muted">{ago(p)}</small>
          <div className="acts">
            <a className="btn ghost" href={`tel:+${PH}`}><Phone size={15} />Call</a>
            <a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${PH}?text=${encodeURIComponent("Hi, I'm interested in " + p.title)}`}><MessageCircle size={15} />WhatsApp</a>
            <a className="btn ghost" href={`mailto:info@propverse.pk?subject=${encodeURIComponent(p.title)}`}><Mail size={15} />Email</a>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Listings({ mode }) {
  const { listings } = useApp();
  const [sp, setSp] = useSearchParams();
  const g = k => sp.get(k) || "";
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };
  const rent = mode === "Rent", view = g("view") || "list";
  const val = p => (rent ? rentOf(p) : p.price);
  const q = g("q").toLowerCase(), b = g("budget");
  let list = listings.filter(p =>
    (!g("city") || p.city === g("city")) && (!g("type") || p.type === g("type")) &&
    (!q || `${p.title} ${p.location}`.toLowerCase().includes(q)) && p.beds >= (+g("beds") || 0) &&
    (!b || (b === "Under 1 Crore" && p.price < 1e7) || (b === "1–3 Crore" && p.price >= 1e7 && p.price <= 3e7) || (b === "3 Crore+" && p.price > 3e7)));
  const s = g("sort");
  list = [...list].sort((x, y) => (s === "low" ? val(x) - val(y) : s === "high" ? val(y) - val(x) : s === "new" ? y.id - x.id : 0));
  const Sel = (k, label, opts) => <select aria-label={label} value={g(k)} onChange={e => set(k, e.target.value)}><option value="">{label}</option>{opts.map(o => <option key={o}>{o}</option>)}</select>;
  const title = `${PLURAL[g("type")] || "Properties"} for ${rent ? "Rent" : "Sale"}${g("city") ? " in " + g("city") : " in Pakistan"}`;
  return (
    <section className="section-wrap page-sec">
      <nav className="crumbs"><Link to="/">Home</Link> › {rent ? "Rent" : "Buy"}{g("city") && " › " + g("city")}</nav>
      <Head eyebrow={rent ? "Find your next home" : "Handpicked for you"} title={title} sub="Filter by city, type, budget and bedrooms. All listings are sample demo data." />
      <div className="filter-bar panel">
        <input placeholder="Search area or title…" value={g("q")} onChange={e => set("q", e.target.value)} />
        {Sel("city", "Any city", CITIES)}{Sel("type", "Any type", TYPES)}{Sel("budget", "Any budget", ["Under 1 Crore", "1–3 Crore", "3 Crore+"])}
        <select aria-label="Beds" value={g("beds")} onChange={e => set("beds", e.target.value)}><option value="">Any beds</option>{[2, 3, 4, 5].map(n => <option key={n} value={n}>{n}+ beds</option>)}</select>
        <select aria-label="Sort" value={s} onChange={e => set("sort", e.target.value)}><option value="">Sort: Featured</option><option value="new">Newest first</option><option value="low">Price: Low → High</option><option value="high">Price: High → Low</option></select>
        <button className="btn ghost" onClick={() => setSp({})}>Reset</button>
      </div>
      <div className="toolbar">
        <p className="count-note"><b>{list.length}</b> {rent ? "rentals" : "properties"} found{rent && " · rent is an illustrative estimate"}</p>
        <div className="seg"><button className={view === "list" ? "on" : ""} onClick={() => set("view", "list")}><List size={16} />List</button><button className={view === "grid" ? "on" : ""} onClick={() => set("view", "grid")}><LayoutGrid size={16} />Grid</button></div>
      </div>
      {view === "grid" ? <div className="property-grid">{list.map(p => <PropertyCard key={p.id} p={p} rent={rent} />)}</div> : <div className="lstack">{list.map(p => <ListCard key={p.id} p={p} rent={rent} />)}</div>}
      {!list.length && <Empty text="No properties match these filters." to={rent ? "/rent" : "/buy"} cta="Clear filters" />}
    </section>
  );
}

/* ---------- Contact / inquiry form ---------- */
function Contact({ subject }) {
  const { notify } = useApp();
  const [er, setEr] = useState("");
  const send = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!PK.test(d.phone.replace(/[\s-]/g, ""))) return setEr("Enter a valid Pakistani mobile number, e.g. 0300 1234567");
    setEr("");
    try { const k = "propverse-inquiries"; localStorage.setItem(k, JSON.stringify([...(JSON.parse(localStorage.getItem(k)) || []), { ...d, subject, at: Date.now() }])); } catch {}
    notify("Message sent! (demo — saved in this browser only)");
    e.target.reset();
  };
  return (
    <form className="form" onSubmit={send}>
      <label className="full">Name<input name="name" required /></label>
      <label className="full">Phone<input name="phone" required placeholder="03XX XXXXXXX" /></label>
      <label className="full">Message<textarea name="message" rows="3" required defaultValue={subject ? `Hi, I'm interested in ${subject}.` : ""} /></label>
      {er && <em className="full">{er}</em>}
      <button className="btn full">Send message</button>
    </form>
  );
}

/* ---------- Property detail ---------- */
export function Detail() {
  const { id } = useParams();
  const { listings, favorites, toggleFavorite } = useApp();
  const p = listings.find(x => String(x.id) === id);
  const [down, setDown] = useState(30), [yrs, setYrs] = useState(15), [rate, setRate] = useState(18);
  if (!p) return <section className="section-wrap page-sec"><Empty text="Property not found." /></section>;
  const loan = p.price * (1 - down / 100), r = rate / 1200, n = yrs * 12;
  const emi = r ? (loan * r) / (1 - Math.pow(1 + r, -n)) : loan / n;
  const similar = listings.filter(x => x.city === p.city && x.id !== p.id).slice(0, 3);
  const saved = favorites.includes(p.id);
  return (
    <section className="section-wrap page-sec">
      <Link className="back" to="/buy">← Back to listings</Link>
      <div className="detail">
        <div>
          <div className="detail-photo"><img src={p.image} alt={p.title} /></div>
          <h1 className="dt">{p.title}</h1>
          <p className="muted">{p.location} · {p.type} · {p.tag}</p>
          <div className="specs">{[["Bedrooms", p.beds], ["Bathrooms", p.baths], ["Plot / size", p.area], ["Covered area", p.sqft + " sqft"]].map(([a, b]) => <div className="panel" key={a}><b>{b}</b><small>{a}</small></div>)}</div>
          <p className="muted">{p.title} is a {p.beds}-bedroom {p.type.toLowerCase()} in {p.location} with {p.baths} bathrooms. Sample listing for demonstration — always verify ownership documents and visit in person before deciding.</p>
          <h3>Amenities</h3><div className="chips">{["Parking", "Garden", "Security", "Power backup", "Gas", "Near schools"].map(a => <span key={a}>✓ {a}</span>)}</div>
        </div>
        <aside className="side">
          <div className="panel">
            <strong className="price">{p.priceLabel}</strong><small className="muted">Est. rent ≈ {formatPKR(rentOf(p))}/mo</small>
            <div className="acts big"><a className="btn" href={`tel:+${PH}`}><Phone size={16} />Call</a><a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${PH}?text=${encodeURIComponent("Hi, I'm interested in " + p.title)}`}><MessageCircle size={16} />WhatsApp</a></div>
            <button className={saved ? "btn ghost saved-btn" : "btn ghost"} onClick={() => toggleFavorite(p.id)}><Heart size={16} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Save property"}</button>
            <div className="agent"><span className="av">AK</span><span><b>Ahmed Khan</b><small>Trusted agent · ★ 4.8</small></span></div><h3>Contact seller</h3><Contact subject={p.title} />
          </div>
          <div className="panel calc-mini">
            <h3>Monthly instalment (EMI)</h3>
            <label>Down payment <b>{down}%</b><input type="range" min="10" max="80" value={down} onChange={e => setDown(+e.target.value)} /></label>
            <label>Tenure <b>{yrs} yrs</b><input type="range" min="5" max="25" value={yrs} onChange={e => setYrs(+e.target.value)} /></label>
            <label>Markup rate <b>{rate}%</b><input type="range" min="8" max="25" value={rate} onChange={e => setRate(+e.target.value)} /></label>
            <div className="yield-result"><span>Estimated monthly payment</span><strong>{formatPKR(emi)}</strong><small>Illustrative only — confirm with your bank.</small></div>
          </div>
        </aside>
      </div>
      {similar.length > 0 && <><h2 className="sub-h">More in {p.city}</h2><div className="property-grid">{similar.map(x => <PropertyCard key={x.id} p={x} />)}</div></>}
    </section>
  );
}

/* ---------- Sell ---------- */
export function Sell() {
  const { addListing, notify } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ title: "", city: "Lahore", location: "", type: "House", price: "", area: "", beds: 3, baths: 3, image: "", phone: "" });
  const [er, setEr] = useState({});
  const up = k => e => setF({ ...f, [k]: e.target.value });
  const submit = e => {
    e.preventDefault();
    const x = {};
    if (f.title.trim().length < 4) x.title = "Enter a title (min 4 characters)";
    if (!(+f.price >= 100000)) x.price = "Enter a valid price in PKR (e.g. 15000000)";
    if (!PK.test(f.phone.replace(/[\s-]/g, ""))) x.phone = "Use a Pakistani mobile number, e.g. 0300 1234567";
    setEr(x);
    if (Object.keys(x).length) return;
    const id = Date.now();
    addListing({ id, title: f.title.trim(), location: `${f.location.trim() || "Prime location"}, ${f.city}`, city: f.city, type: f.type, price: +f.price, priceLabel: priceLabel(+f.price), area: f.area || "—", beds: +f.beds, baths: +f.baths, sqft: "—", image: f.image.trim() || FALLBACK_IMG, tag: "New" });
    notify("Your listing is live (demo — saved in this browser)");
    nav("/property/" + id);
  };
  const In = (k, label, props = {}) => <label>{label}<input value={f[k]} onChange={up(k)} {...props} />{er[k] && <em>{er[k]}</em>}</label>;
  const Se = (k, label, opts) => <label>{label}<select value={f[k]} onChange={up(k)}>{opts.map(o => <option key={o}>{o}</option>)}</select></label>;
  return (
    <section className="section-wrap page-sec">
      <Head eyebrow="List with confidence" title="Sell or Rent Your Property" sub="Fill in the details and your listing appears instantly in Buy and Rent." />
      <form className="panel form big" onSubmit={submit}>
        <div className="full">{In("title", "Listing title", { placeholder: "e.g. Modern 5 Marla House" })}</div>
        {Se("city", "City", CITIES)}{Se("type", "Property type", TYPES)}
        {In("location", "Society / area", { placeholder: "DHA Phase 5" })}{In("area", "Size", { placeholder: "5 Marla" })}
        {In("price", "Price (PKR)", { type: "number", placeholder: "15000000" })}{In("phone", "Mobile number", { placeholder: "03XX XXXXXXX" })}
        {In("beds", "Bedrooms", { type: "number", min: 1, max: 10 })}{In("baths", "Bathrooms", { type: "number", min: 1, max: 10 })}
        <div className="full">{In("image", "Photo URL (optional)", { placeholder: "https://…" })}</div>
        <button className="btn full">Publish listing <ArrowRight size={16} /></button>
      </form>
    </section>
  );
}

/* ---------- Invest ---------- */
const S = (label, v, set, min, max, step, show) => <label>{label} <b>{show}</b><input type="range" min={min} max={max} step={step} value={v} onChange={e => set(+e.target.value)} /></label>;
const PROJECTS = [
  { n: "Skyline Heights", c: "Lahore", p: 72, m: "Rs. 45 Lac", t: "Apartments · 2027" },
  { n: "Margalla Greens", c: "Islamabad", p: 48, m: "Rs. 80 Lac", t: "Villas · 2028" },
  { n: "Harbour Point", c: "Karachi", p: 91, m: "Rs. 60 Lac", t: "Commercial · 2026" },
];
export function Invest() {
  const [price, setPrice] = useState(15000000), [rent, setRent] = useState(75000), [grow, setGrow] = useState(8), [yrs, setYrs] = useState(5);
  const y = (rent * 12 / price) * 100, fut = price * Math.pow(1 + grow / 100, yrs), income = rent * 12 * yrs, roi = ((fut - price + income) / price) * 100;
  return (
    <section className="section-wrap page-sec">
      <Head eyebrow="Plan with confidence" title="Invest Smarter" sub="Model rental yield and long-term return, then explore sample projects. Illustrative only — not financial advice." />
      <div className="calculator-panel">
        {S("Property price", price, setPrice, 3e6, 6e7, 5e5, formatPKR(price))}
        {S("Monthly rent", rent, setRent, 15000, 3e5, 5000, formatPKR(rent))}
        {S("Yearly appreciation", grow, setGrow, 0, 20, 1, grow + "%")}
        {S("Holding period", yrs, setYrs, 1, 20, 1, yrs + " yrs")}
        <div className="stats">{[["Gross rental yield", y.toFixed(2) + "%"], ["Value in " + yrs + " yrs", formatPKR(fut)], ["Rental income", formatPKR(income)], ["Total return", roi.toFixed(1) + "%"]].map(([a, b]) => <div className="stat" key={a}><b className="sm">{b}</b><small>{a}</small></div>)}</div>
        <div className="bar"><i style={{ width: Math.min(roi, 100) + "%", transition: "width .5s" }} /></div>
      </div>
      <h2 className="sub-h">Sample investment projects</h2>
      <div className="cols">{PROJECTS.map(x => <div className="panel proj" key={x.n}><small className="muted">{x.c} · {x.t}</small><h3>{x.n}</h3><div className="bar"><i style={{ width: x.p + "%" }} /></div><p className="muted">{x.p}% sold · from {x.m}</p><Link className="btn ghost" to={`/buy?city=${x.c}`}>View {x.c} listings</Link></div>)}</div>
    </section>
  );
}

/* ---------- Explore ---------- */
export function Explore() {
  const { listings } = useApp();
  const rows = CITIES.map(c => {
    const l = listings.filter(p => p.city === c), avg = l.length ? l.reduce((a, p) => a + p.price, 0) / l.length : 0;
    const psf = l.map(p => p.price / +String(p.sqft).replace(/,/g, "")).filter(Number.isFinite);
    return { c, n: l.length, avg, psf: psf.length ? psf.reduce((a, b) => a + b, 0) / psf.length : 0, img: l[0]?.image || FALLBACK_IMG };
  });
  return (
    <section className="section-wrap page-sec">
      <Head eyebrow="Find your place" title="Explore Pakistan's Top Cities" sub="Compare cities using the sample listings on this site." />
      <div className="city-grid wide">{rows.map(r => <Link className="city-card" key={r.c} to={`/buy?city=${r.c}`}><img src={r.img} alt={r.c} /><span>{r.c} · {r.n} listings<ArrowRight size={16} /></span></Link>)}</div>
      <div className="panel" style={{ marginTop: 22, overflowX: "auto" }}>
        <table className="tbl"><thead><tr><th>City</th><th>Listings</th><th>Avg price</th><th>Avg price / sqft</th><th>Est. rent / mo</th></tr></thead>
          <tbody>{rows.map(r => <tr key={r.c}><td><b>{r.c}</b></td><td>{r.n}</td><td>{r.n ? formatPKR(r.avg) : "—"}</td><td>{r.psf ? formatPKR(r.psf) : "—"}</td><td>{r.n ? formatPKR(r.avg * 0.0045) : "—"}</td></tr>)}</tbody></table>
        <small className="muted">Figures are calculated from demo listings only — not live market data.</small>
      </div>
    </section>
  );
}

/* ---------- Favourites ---------- */
export function Favourites() {
  const { listings, favorites } = useApp();
  const list = listings.filter(p => favorites.includes(p.id));
  return (
    <section className="section-wrap page-sec">
      <Head eyebrow="Your shortlist" title="Saved Properties" sub={`${list.length} saved · stored in this browser`} />
      {list.length ? <div className="property-grid">{list.map(p => <PropertyCard key={p.id} p={p} />)}</div> : <Empty text="You haven't saved any property yet." />}
    </section>
  );
}

/* ---------- About + Contact ---------- */
export function About() {
  return (
    <section className="section-wrap page-sec">
      <Head eyebrow="About PropVerse" title="Real estate, made clearer" sub="We help people across Pakistan search, compare and invest with more confidence." />
      <div className="stats">{[[12000, "+", "Sample listings"], [4, "", "Major cities"], [98, "%", "Profiles verified (demo)"], [24, "/7", "Support (demo)"]].map(([n, s, l]) => <div className="panel stat" key={l}><Count to={n} suffix={s} /><small>{l}</small></div>)}</div>
      <div className="cols" style={{ marginTop: 22 }}>
        <div className="panel"><h3>Get in touch</h3><p className="muted">Questions about buying, selling or investing? Send a message and we'll reply.</p><Contact /></div>
        <div className="panel"><h3>Why PropVerse</h3><p className="muted">✦ Verification status on every listing<br />✦ Clear, local market context<br />✦ Simple tools: EMI and yield calculators<br />✦ Save and compare favourites</p><small className="muted">All content is demo/sample data.</small></div>
      </div>
    </section>
  );
}
