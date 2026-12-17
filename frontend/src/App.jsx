import React from 'react';
import { useEffect, useState } from "react";
import {
  Menu, X, ArrowRight, Users, Clock, Award, Instagram, Facebook
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "https://slam-gym.onrender.com";

const programs = [
  { title: "Strength Training", desc: "Build muscle and develop powerful strength.", icon: "🏋️" },
  { title: "Cardio Training", desc: "Improve stamina, endurance and heart health.", icon: "🏃" },
  { title: "CrossFit", desc: "Challenge yourself with functional workouts.", icon: "🔥" },
  { title: "Personal Training", desc: "Get personalized coaching from expert trainers.", icon: "💪" }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mode, setMode] = useState("login");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("slamUser") || "null"); }
    catch { return null; }
  });
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [plans, setPlans] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingDate, setBookingDate] = useState("");
  const [program, setProgram] = useState(programs[0].title);
  const [busy, setBusy] = useState(false);

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...options.headers
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
  }

  async function loadBookings(token = localStorage.getItem("slamToken")) {
    if (!token) return;
    try {
      const data = await apiRequest("/api/bookings", { token });
      setBookings(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    apiRequest("/api/plans")
      .then(setPlans)
      .catch(() => setMessage("Could not load membership plans. Check that the backend is running."));
  }, []);

  useEffect(() => {
    loadBookings();
  }, []);

  async function submitAuth(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "register") {
        await apiRequest("/api/auth/register", {
          method: "POST",
          body: JSON.stringify(form)
        });
        setMessage("Registration successful. Please log in.");
        setMode("login");
        setForm({ name: "", email: form.email, password: "" });
      } else {
        const data = await apiRequest("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: form.email, password: form.password })
        });
        localStorage.setItem("slamToken", data.token);
        localStorage.setItem("slamUser", JSON.stringify(data.user));
        setUser(data.user);
        setMessage(`Welcome to SLAM, ${data.user.name}!`);
        setForm({ name: "", email: "", password: "" });
        await loadBookings(data.token);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function bookSession(event) {
    event.preventDefault();
    const token = localStorage.getItem("slamToken");
    if (!token) {
      setMessage("Please log in before booking a session.");
      document.getElementById("account")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setBusy(true);
    try {
      await apiRequest("/api/bookings", {
        method: "POST",
        token,
        body: JSON.stringify({ program, bookingDate })
      });
      setMessage("Your session has been booked!");
      setBookingDate("");
      await loadBookings(token);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("slamToken");
    localStorage.removeItem("slamUser");
    setUser(null);
    setBookings([]);
    setMessage("You have logged out.");
  }

  return (
    <div className="app">
      <header className="navbar">
        <a href="#home" className="logo">SLAM<span>.</span></a>
        <button className="menu-button" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? "nav-links active" : "nav-links"}>
          {["Home", "About", "Programs", "Membership", "Contact"].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{item}</a>
          ))}
          <a href="#account" className="nav-cta" onClick={() => setMenuOpen(false)}>JOIN NOW</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">WELCOME TO SLAM FITNESS CLUB</p>
            <h1>PUSH YOUR<br /><span>LIMITS.</span><br />OWN YOUR<br />STRENGTH.</h1>
            <p className="hero-desc">Your fitness journey starts here. Train harder, stay stronger and become the best version of yourself.</p>
            <div className="hero-actions">
              <a href="#membership" className="primary-btn">EXPLORE MEMBERSHIP <ArrowRight size={18} /></a>
              <a href="#programs" className="secondary-btn">OUR PROGRAMS</a>
            </div>
          </div>
          <div className="hero-tag"><span>01</span> TRAIN HARD. LIVE STRONG.</div>
        </section>

        <section className="stats">
          <div><strong>500+</strong><span>HAPPY MEMBERS</span></div>
          <div><strong>15+</strong><span>EXPERT TRAINERS</span></div>
          <div><strong>20+</strong><span>FITNESS PROGRAMS</span></div>
          <div><strong>7 DAYS</strong><span>OPEN EVERY WEEK</span></div>
        </section>

        <section className="about section" id="about">
          <div className="about-image">
            <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000" alt="Modern gym interior" />
            <div className="image-label">STRONGER EVERY DAY.</div>
          </div>
          <div className="about-content">
            <p className="eyebrow">ABOUT SLAM</p>
            <h2>MORE THAN A<br /><span>GYM.</span></h2>
            <p>SLAM is a fitness destination built for people who refuse to settle. We bring together modern equipment, experienced trainers and a motivating environment.</p>
            <p>Whether you are starting your fitness journey or working towards your next personal best, we are here to help you achieve your goals.</p>
            <a href="#account" className="primary-btn">START YOUR JOURNEY <ArrowRight size={18} /></a>
          </div>
        </section>

        <section className="programs section" id="programs">
          <div className="section-heading">
            <div><p className="eyebrow">WHAT WE OFFER</p><h2>OUR <span>PROGRAMS</span></h2></div>
            <p>Find your strength. Discover your potential.</p>
          </div>
          <div className="program-grid">
            {programs.map((item, index) => (
              <article className="program-card" key={item.title}>
                <span className="program-number">0{index + 1}</span>
                <div className="program-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <a href="#booking">EXPLORE <ArrowRight size={15} /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="membership section" id="membership">
          <div className="section-heading">
            <div><p className="eyebrow">INVEST IN YOURSELF</p><h2>MEMBERSHIP <span>PLANS</span></h2></div>
          </div>
          <div className="pricing-grid">
            {plans.map((plan, index) => (
              <article className={`price-card ${index === 1 ? "featured" : ""}`} key={plan.name}>
                {index === 1 && <span className="popular">POPULAR</span>}
                <h3>{plan.name}</h3>
                <p>{plan.duration}</p>
                <h2>₹{Number(plan.price).toLocaleString("en-IN")}</h2>
                <ul>
                  <li>✓ Access to gym facilities</li>
                  <li>✓ Modern workout equipment</li>
                  <li>✓ Fitness guidance</li>
                  <li>✓ Locker facilities</li>
                </ul>
                <a href="#account" className="primary-btn">JOIN THIS PLAN</a>
              </article>
            ))}
          </div>
          <p className="disclaimer">Prices are sample demonstration prices. Online payment and membership activation are not integrated.</p>
        </section>

        <section className="booking section" id="booking">
          <div><p className="eyebrow">BOOK YOUR SESSION</p><h2>MAKE YOUR<br /><span>MOVE.</span></h2><p>Choose a program and reserve your training date.</p></div>
          <form className="booking-form" onSubmit={bookSession}>
            <label htmlFor="program">SELECT PROGRAM</label>
            <select id="program" value={program} onChange={e => setProgram(e.target.value)}>
              {programs.map(p => <option key={p.title} value={p.title}>{p.title}</option>)}
            </select>
            <label htmlFor="bookingDate">SELECT DATE</label>
            <input id="bookingDate" type="date" required min={new Date().toISOString().split("T")[0]} value={bookingDate} onChange={e => setBookingDate(e.target.value)} />
            <button className="primary-btn" type="submit" disabled={busy}>BOOK YOUR SESSION <ArrowRight size={18} /></button>
          </form>
        </section>

        {user && (
          <section className="dashboard section">
            <div className="section-heading">
              <div><p className="eyebrow">MEMBER AREA</p><h2>WELCOME, <span>{user.name.toUpperCase()}</span></h2></div>
              <button className="secondary-btn" onClick={logout}>LOGOUT</button>
            </div>
            <h3>Your Bookings</h3>
            {bookings.length === 0 ? <p>You have no bookings yet.</p> : (
              <div className="booking-list">
                {bookings.map(b => <div className="booking-item" key={b._id}><strong>{b.program}</strong><span>{new Date(b.bookingDate).toLocaleDateString()}</span></div>)}
              </div>
            )}
          </section>
        )}

        <section className="account section" id="account">
          <div className="account-info">
            <p className="eyebrow">BECOME A SLAM MEMBER</p>
            <h2>YOUR NEXT<br /><span>CHAPTER.</span></h2>
            <p>Join our fitness community and start building a stronger you.</p>
            <div className="benefit"><Users /> Supportive fitness community</div>
            <div className="benefit"><Clock /> Flexible training sessions</div>
            <div className="benefit"><Award /> Professional guidance</div>
          </div>
          <form className="auth-form" onSubmit={submitAuth}>
            <div className="auth-tabs">
              <button type="button" className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setMessage(""); }}>LOGIN</button>
              <button type="button" className={mode === "register" ? "selected" : ""} onClick={() => { setMode("register"); setMessage(""); }}>REGISTER</button>
            </div>
            <h3>{mode === "login" ? "Welcome Back" : "Create Account"}</h3>
            {mode === "register" && <input type="text" placeholder="Full Name" autoComplete="name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />}
            <input type="email" placeholder="Email Address" autoComplete="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <input type="password" placeholder="Password (minimum 8 characters)" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength="8" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            <button type="submit" className="primary-btn" disabled={busy}>{busy ? "PLEASE WAIT..." : mode === "login" ? "LOGIN TO SLAM" : "CREATE ACCOUNT"} <ArrowRight size={18} /></button>
            {message && <p className="message" role="status">{message}</p>}
          </form>
        </section>

        <section className="contact section" id="contact">
          <p className="eyebrow">GET IN TOUCH</p>
          <h2>LET'S GET <span>STRONGER.</span></h2>
          <p>Have questions? Contact our fitness team.</p>
          <a href="mailto:info@slamgym.example" className="primary-btn">CONTACT SLAM <ArrowRight size={18} /></a>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="logo">SLAM<span>.</span></a>
        <p>TRAIN HARD. LIVE STRONG. STAY SLAM.</p>
        <div className="socials"><a href="#contact" aria-label="Instagram"><Instagram /></a><a href="#contact" aria-label="Facebook"><Facebook /></a></div>
        <small>© {new Date().getFullYear()} SLAM Fitness Club. All rights reserved.</small>
      </footer>
    </div>
  );
}

export default App;