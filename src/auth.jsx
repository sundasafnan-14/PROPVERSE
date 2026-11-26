import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { PropertyCard, useApp } from "./ui.jsx";
import { formatPKR, rentOf } from "./data.js";

const KEY = "propverse-accounts";
const accounts = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
const GID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const Head = ({ tag, title, sub }) => <div className="page-head"><span className="eyebrow lilac">✦ {tag}</span><h1>{title}</h1><p>{sub}</p></div>;

export function Auth() {
  const { user, signIn, notify } = useApp();
  const nav = useNavigate();
  const [tab, setTab] = useState("login");
  const [er, setEr] = useState({});
  const gref = useRef();

  // Real Google Sign-In (Google Identity Services) when VITE_GOOGLE_CLIENT_ID is set
  useEffect(() => {
    if (!GID || !gref.current) return;
    const init = () => {
      window.google.accounts.id.initialize({
        client_id: GID,
        callback: r => {
          const p = JSON.parse(decodeURIComponent(escape(atob(r.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))));
          signIn({ name: p.name, email: p.email, picture: p.picture, provider: "google" });
          nav("/dashboard");
        },
      });
      gref.current.innerHTML = "";
      window.google.accounts.id.renderButton(gref.current, { theme: "outline", size: "large", width: 340, text: "continue_with" });
    };
    if (window.google?.accounts) return init();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = init;
    document.head.appendChild(s);
  }, []);

  const demoGoogle = () => {
    signIn({ name: "Demo Google User", email: "demo@gmail.com", provider: "google" });
    notify("Demo mode — add VITE_GOOGLE_CLIENT_ID for real Google login");
    nav("/dashboard");
  };

  const submit = async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target)), x = {}, email = d.email.trim().toLowerCase(), up = tab === "signup";
    if (up && d.name.trim().length < 2) x.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(email)) x.email = "Enter a valid email";
    if (up && !(d.password.length >= 8 && /\d/.test(d.password))) x.password = "Min 8 characters with at least one number";
    if (up && d.password !== d.confirm) x.confirm = "Passwords do not match";
    setEr(x);
    if (Object.keys(x).length) return;
    const list = accounts(), h = await sha(email + d.password), found = list.find(a => a.email === email);
    if (up) {
      if (found) return setEr({ email: "Account already exists — please log in" });
      localStorage.setItem(KEY, JSON.stringify([...list, { name: d.name.trim(), email, h }]));
      signIn({ name: d.name.trim(), email });
    } else {
      if (!found || found.h !== h) return setEr({ password: "Incorrect email or password" });
      signIn({ name: found.name, email });
    }
    nav("/dashboard");
  };

  if (user) return <Navigate to="/dashboard" replace />;
  const F = (n, label, type = "text", extra = {}) => <label>{label}<input name={n} type={type} required {...extra} />{er[n] && <em>{er[n]}</em>}</label>;
  return (
    <section className="section-wrap page-sec">
      <div className="auth panel">
        <div className="auth-art"><h2>Find. Invest.<br /><em>Grow.</em></h2><p>Save properties, compare options and track your inquiries — all in one place.</p></div>
        <div className="auth-form">
          <h1>{tab === "login" ? "Welcome back" : "Create your account"}</h1>
          <div className="tabs">{[["login", "Log in"], ["signup", "Sign up"]].map(([k, t]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setEr({}); }}>{t}</button>)}</div>
          <div className="gwrap"><div ref={gref} />{!GID && <button className="gbtn" onClick={demoGoogle}><b className="g">G</b> Continue with Google</button>}</div>
          <div className="or"><span>or with email</span></div>
          <form className="form one" onSubmit={submit} key={tab} noValidate>
            {tab === "signup" && F("name", "Full name", "text", { autoComplete: "name" })}
            {F("email", "Email", "email", { autoComplete: "email" })}
            {F("password", "Password", "password", { autoComplete: tab === "login" ? "current-password" : "new-password" })}
            {tab === "signup" && F("confirm", "Confirm password", "password", { autoComplete: "new-password" })}
            <button className="btn">{tab === "login" ? "Log in" : "Create account"}</button>
          </form>
        </div>
      </div>
    </section>
  );
}

export function Dashboard() {
  const { user, signIn, listings, favorites, compare } = useApp();
  if (!user) return <Navigate to="/auth" replace />;
  const saved = listings.filter(p => favorites.includes(p.id)), mine = listings.filter(p => p.id > 1e6);
  let inq = []; try { inq = JSON.parse(localStorage.getItem("propverse-inquiries")) || []; } catch {}
  const Grid = ({ l, none, to }) => l.length ? <div className="property-grid">{l.map(p => <PropertyCard key={p.id} p={p} />)}</div> : <p className="muted">{none} <Link to={to}>Get started →</Link></p>;
  return (
    <section className="section-wrap page-sec">
      <Head tag="Dashboard" title={`Welcome back, ${user.name.split(" ")[0]}! 👋`} sub={user.email + (user.provider === "google" ? " · Google account" : "")} />
      <div className="stats">{[[saved.length, "Saved properties"], [compare.length, "In compare"], [mine.length, "My listings"], [inq.length, "Inquiries sent"]].map(([n, l]) => <div className="panel stat" key={l}><b>{n}</b><small>{l}</small></div>)}</div>
      <h2 className="sub-h">Saved properties</h2><Grid l={saved} none="Nothing saved yet." to="/buy" />
      <h2 className="sub-h">My listings</h2><Grid l={mine} none="You haven't listed a property." to="/sell" />
      <h2 className="sub-h">My inquiries</h2>
      {inq.length ? <div className="panel">{[...inq].reverse().map((i, k) => <p key={k} className="inq"><b>{i.subject || "General inquiry"}</b><span className="muted"> · {i.name} · {new Date(i.at).toLocaleDateString()}</span></p>)}</div> : <p className="muted">No inquiries yet.</p>}
      <button className="btn ghost" style={{ marginTop: 28 }} onClick={() => signIn(null)}>Sign out</button>
    </section>
  );
}

export function Compare() {
  const { listings, compare, toggleCompare } = useApp();
  const l = compare.map(id => listings.find(p => p.id === id)).filter(Boolean);
  const min = Math.min(...l.map(p => p.price));
  const rows = [["Price", p => p.priceLabel], ["Location", p => p.location], ["Type", p => p.type], ["Bedrooms", p => p.beds], ["Bathrooms", p => p.baths], ["Plot size", p => p.area], ["Covered area", p => p.sqft + " sqft"], ["Est. rent / mo", p => formatPKR(rentOf(p))]];
  return (
    <section className="section-wrap page-sec">
      <Head tag="Decide with clarity" title="Compare Properties" sub="Pick up to 3 properties with the ⇄ button on any card." />
      {l.length < 2 ? <div className="empty-state"><b>Select at least 2 properties to compare.</b><Link className="btn" to="/buy">Browse properties</Link></div> : (
        <div className="panel" style={{ overflowX: "auto" }}>
          <table className="tbl cmp-t">
            <thead><tr><th />{l.map(p => <th key={p.id}><img src={p.image} alt="" /><Link to={"/property/" + p.id}>{p.title}</Link><button className="x" onClick={() => toggleCompare(p.id)}>Remove</button></th>)}</tr></thead>
            <tbody>{rows.map(([n, f]) => <tr key={n}><td><b>{n}</b></td>{l.map(p => { const best = n === "Price" && p.price === min; return <td key={p.id} className={best ? "best" : ""}>{f(p)}{best && " ✓ lowest"}</td>; })}</tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
