import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Search, MapPin, ChevronDown, Heart, BedDouble, Bath,
  Ruler, ShieldCheck, ChartNoAxesCombined, Scale, Handshake, Star,
  Menu, X, Bell, UserRound, Sparkles, Calculator, SlidersHorizontal,
  CheckCircle2, Building2, House, KeyRound, TrendingUp
} from "lucide-react";

import { useApp } from "./ui.jsx";
import { formatPKR } from "./data.js";
import karachiImg from "./assets/karachi.webp";
import rawalpindiImg from "./assets/rawalpindi.jpg";

export default function Home() {
  const nav = useNavigate();
  const { favorites, toggleFavorite, notify, listings } = useApp();
  const [mode, setMode] = useState("Buy");
  const [city, setCity] = useState("Any city");
  const [type, setType] = useState("Any property");
  const [budget, setBudget] = useState("Any budget");
  const [query, setQuery] = useState("");
  const [searchApplied, setSearchApplied] = useState(false);
  const [calcPrice, setCalcPrice] = useState(10000000);
  const [monthlyRent, setMonthlyRent] = useState(60000);
  const [aiText, setAiText] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");

  const visibleProperties = useMemo(() => listings.filter(p => {
    const matchCity = city === "Any city" || p.city === city;
    const matchType = type === "Any property" || p.type === type;
    const q = query.toLowerCase();
    const matchQuery = !q || `${p.title} ${p.location} ${p.city} ${p.type}`.toLowerCase().includes(q);
    const matchBudget = budget === "Any budget" ||
      (budget === "Under 1 Crore" && p.price < 10000000) ||
      (budget === "1–3 Crore" && p.price >= 10000000 && p.price <= 30000000) ||
      (budget === "3 Crore+" && p.price > 30000000);
    return matchCity && matchType && matchQuery && matchBudget;
  }), [city, type, query, budget, listings]);

  const doSearch = () => {
    const p = new URLSearchParams();
    if (city !== "Any city") p.set("city", city);
    if (type !== "Any property") p.set("type", type);
    if (budget !== "Any budget") p.set("budget", budget);
    nav(mode === "Invest" ? "/invest" : (mode === "Rent" ? "/rent" : "/buy") + "?" + p);
  };

  const submitAI = () => {
    if (!aiText.trim()) return notify("Please describe the property you are looking for.");
    const t = aiText.toLowerCase(), p = new URLSearchParams();
    ["Lahore", "Islamabad", "Karachi", "Rawalpindi"].forEach(c => t.includes(c.toLowerCase()) && p.set("city", c));
    if (/apartment|flat/.test(t)) p.set("type", "Apartment"); else if (/house|home|villa/.test(t)) p.set("type", "House");
    if (/(under|below) 1 crore/.test(t)) p.set("budget", "Under 1 Crore"); else if (/3 crore\+|above 3|3 crore plus/.test(t)) p.set("budget", "3 Crore+"); else if (/crore/.test(t)) p.set("budget", "1–3 Crore");
    nav("/buy?" + p);
  };

  const netYield = ((monthlyRent * 12) / calcPrice) * 100;

  return (
    <main id="top">
        <section className="hero">
          <div className="hero-image" />
          <div className="hero-overlay"/>
          <div className="hero-content">
            <span className="eyebrow"><span className="flag">🇵🇰</span> Pakistan's smarter real estate platform</span>
            <h1>Find Your<br/><em>Dream</em> Property<span className="sparkle">✦</span></h1>
            <p>Buy, rent, sell and invest in Pakistan's most promising locations with complete trust and smart insights.</p>
            <div className="search-panel" id="search-box">
              <div className="mode-tabs">
                {["Buy","Rent","Invest"].map(m => <button key={m} className={mode === m ? "active" : ""} onClick={() => setMode(m)}>{m === "Buy" ? <House size={16}/> : m === "Rent" ? <KeyRound size={16}/> : <TrendingUp size={16}/>} <span>{m}</span></button>)}
              </div>
              <div className="search-fields">
                <label><MapPin size={17}/><span><small>Location</small><select value={city} onChange={e=>setCity(e.target.value)}><option>Any city</option><option>Lahore</option><option>Islamabad</option><option>Karachi</option><option>Rawalpindi</option></select></span><ChevronDown size={14}/></label>
                <label><Building2 size={17}/><span><small>Property type</small><select value={type} onChange={e=>setType(e.target.value)}><option>Any property</option><option>House</option><option>Apartment</option><option>Plot</option><option>Commercial</option></select></span><ChevronDown size={14}/></label>
                <label><SlidersHorizontal size={17}/><span><small>Budget</small><select value={budget} onChange={e=>setBudget(e.target.value)}><option>Any budget</option><option>Under 1 Crore</option><option>1–3 Crore</option><option>3 Crore+</option></select></span><ChevronDown size={14}/></label>
                <button className="search-submit" onClick={doSearch}><Search size={17}/> Search Properties <ArrowRight size={16}/></button>
              </div>
            </div>
          </div>
          <div className="hero-note"><span className="note-orb"><Sparkles size={20}/></span><div><b>Modern Living</b><i>Bigger Dreams</i></div></div>
        </section>

        <section className="trust-strip">
          <div><ShieldCheck/><span><b>Trusted listings</b><small>Verification status shown</small></span></div>
          <div><ChartNoAxesCombined/><span><b>Market insights</b><small>Data-led decisions</small></span></div>
          <div><Scale/><span><b>Legal guidance</b><small>Know what to check</small></span></div>
          <div><Handshake/><span><b>Expert support</b><small>Here when you need us</small></span></div>
          <div><Star/><span><b>Made for Pakistan</b><small>Local property discovery</small></span></div>
        </section>

        <section className="featured-section section-wrap" id="featured">
          <div className="section-intro">
            <span className="eyebrow lilac">✦ Handpicked for you</span>
            <h2>Featured<br/>Properties</h2>
            <p>Discover beautiful homes and smart opportunities across Pakistan.</p>
            <button className="text-link" onClick={() => nav("/buy")}>View all properties <ArrowRight size={15}/></button>
          </div>
          <div className="property-area">
            {searchApplied && <div className="results-note">Showing {visibleProperties.length} demo results for {mode.toLowerCase()} <button onClick={()=>{setSearchApplied(false);setQuery("");}}>Clear filters</button></div>}
            <div className="property-grid">
              {visibleProperties.slice(0,4).map(p => <article className="property-card" key={p.id}>
                <div className="property-photo"><img src={p.image} alt={p.title} onClick={()=>nav("/property/"+p.id)} style={{cursor:"pointer"}}/><span className="verified"><CheckCircle2 size={12}/>{p.tag}</span><button className={favorites.includes(p.id) ? "heart saved" : "heart"} onClick={()=>toggleFavorite(p.id)} aria-label="Save property"><Heart size={17} fill={favorites.includes(p.id) ? "currentColor" : "none"}/></button></div>
                <div className="property-info"><div className="property-meta"><span><MapPin size={12}/>{p.location}</span><span>{p.area}</span></div><h3><Link to={"/property/"+p.id}>{p.title}</Link></h3><strong>{p.priceLabel}</strong><div className="property-stats"><span><BedDouble size={14}/>{p.beds}</span><span><Bath size={14}/>{p.baths}</span><span><Ruler size={14}/>{p.sqft} sqft</span><button onClick={()=>nav("/property/"+p.id)}><ArrowRight size={15}/></button></div></div>
              </article>)}
              {visibleProperties.length === 0 && <div className="empty-state"><Search size={28}/><b>No demo properties match those filters.</b><span>Try another city, property type or budget.</span><button onClick={()=>{setCity("Any city");setType("Any property");setBudget("Any budget");}}>Reset filters</button></div>}
            </div>
          </div>
          <aside className="market-card"><span className="market-title"><ChartNoAxesCombined/> Market Insights</span><div className="city-pills"><button className="selected">Lahore</button><button>Islamabad</button><button>Karachi</button></div><strong>Market snapshot</strong><h3>Explore local trends</h3><p>Compare neighbourhoods and review available market information before making a decision.</p><div className="chart-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><button onClick={()=>nav("/explore")}>Explore insights <ArrowRight size={14}/></button><small>Illustrative preview — not live market data.</small></aside>
        </section>

        <section className="feature-panels section-wrap">
          <div className="ai-panel">
            <div className="panel-copy"><span className="eyebrow">✦ Your smart property companion</span><h2>AI Property<br/><em>Finder</em></h2><p>Tell us what you're looking for in your own words.</p><div className="ai-input"><input value={aiText} onChange={e=>setAiText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitAI()} placeholder="e.g. 5 marla home in Lahore under 1 crore"/><button onClick={submitAI} aria-label="Find property"><ArrowRight/></button></div>{aiAnswer && <div className="ai-answer">{aiAnswer}</div>}<small>Demo assistant uses sample listings; no live AI service is connected.</small></div>
            <div className="bot-illustration"><div className="bot-head"><span/><span/></div><div className="bot-body"><Sparkles/></div><div className="bot-arm left"/><div className="bot-arm right"/></div>
          </div>
          <div className="calculator-panel" id="investment">
            <span className="eyebrow">✦ Plan with confidence</span><h2><Calculator size={23}/> Investment Calculator</h2><p>Estimate a property's gross rental yield.</p>
            <label>Property price <b>{formatPKR(calcPrice)}</b><input type="range" min="3000000" max="60000000" step="500000" value={calcPrice} onChange={e=>setCalcPrice(+e.target.value)}/></label>
            <label>Monthly rent <b>{formatPKR(monthlyRent)}</b><input type="range" min="15000" max="300000" step="5000" value={monthlyRent} onChange={e=>setMonthlyRent(+e.target.value)}/></label>
            <div className="yield-result"><span>Estimated gross rental yield</span><strong>{netYield.toFixed(2)}%</strong><small>Before taxes, vacancy and maintenance costs.</small></div>
          </div>
          <div className="how-panel">
            <span className="eyebrow">✦ A clearer way forward</span><h2>How It Works</h2><p>Four simple steps to a more confident property decision.</p>
            <div className="steps"><div><i>01</i><b>Search</b><small>Find a property</small></div><ArrowRight/><div><i>02</i><b>Review</b><small>Check the details</small></div><ArrowRight/><div><i>03</i><b>Visit</b><small>See it in person</small></div><ArrowRight/><div><i>04</i><b>Decide</b><small>Move forward</small></div></div>
          </div>
        </section>

        <section className="cities-section section-wrap" id="cities">
          <div><span className="eyebrow lilac">✦ Find your place</span><h2>Explore Pakistan's<br/><em>Top Cities</em></h2></div>
          <div className="city-grid">
            {[["Lahore","https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=700&q=80"],["Islamabad","https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=700&q=80"],["Karachi",karachiImg],["Rawalpindi",rawalpindiImg]].map(([name,img])=><button className="city-card" key={name} onClick={()=>nav("/buy?city="+name)}><img src={img} alt={`${name} city`}/><span>{name}<ArrowRight size={16}/></span></button>)}
          </div>
        </section>
      
        <section className="cta-band"><div><h2>Selling or renting out?</h2><p>List your property for free and reach thousands of buyers across Pakistan.</p></div><Link className="btn" to="/sell">Post your ad <ArrowRight size={16}/></Link></section>
        <section className="section-wrap pop"><h2>Popular searches</h2><div className="pop-grid">{[["Houses for sale in Lahore","/buy?city=Lahore&type=House"],["Apartments in Karachi","/buy?city=Karachi&type=Apartment"],["Houses in Islamabad","/buy?city=Islamabad&type=House"],["Plots in Lahore","/buy?city=Lahore&type=Plot"],["Commercial in Karachi","/buy?city=Karachi&type=Commercial"],["Rentals in Rawalpindi","/rent?city=Rawalpindi"],["Homes under 1 Crore","/buy?budget=Under%201%20Crore"],["Invest in real estate","/invest"]].map(([x,to]) => <Link key={x} to={to}>{x}<ArrowRight size={14}/></Link>)}</div></section>
      </main>

  );
}

