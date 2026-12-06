import { useEffect, useState } from "react";
import "./App.css";
import { getSession, setSession } from "./Store";
import Home from "./Home";
import RegisterPage from "./Registerpage";
import LoginPage from "./Loginpage";
import AdminLoginPage from "./Adminloginpage";
import CustomerDashboard from "./Customerdashboard";
import AdminDashboard from "./Admindashboard";

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash.replace("#", "") || "/home");
  const [session, setSessionState] = useState(getSession());

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash.replace("#", "") || "/home");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function go(r) { window.location.hash = r; }
  function logout() { setSession(null); setSessionState(null); go("/home"); }
  function refreshSession() { setSessionState(getSession()); }

  // route guards
  let activeRoute = route;
  if (session?.role === "customer" && !activeRoute.startsWith("/dashboard")) activeRoute = "/dashboard";
  if (session?.role === "admin" && !activeRoute.startsWith("/admin")) activeRoute = "/admin";
  if (!session && (activeRoute.startsWith("/dashboard") || activeRoute === "/admin" || activeRoute.startsWith("/admin/"))) activeRoute = "/login";

  return (
    <div>
      <div className="topbar">
        <button className="logo" onClick={() => go("/home")} aria-label="SmartRD home">
          <img className="mark" src="/smartrd-mark.svg" alt="" />
          <span className="brand-name">SmartRD</span>
          <span className="brand-tagline">RECURRING DEPOSITS</span>
        </button>
        <div className="topnav">
          {!session && ["/home", "/login", "/register", "/admin-login"].map(r => (
            <button key={r} className={activeRoute === r ? "on" : ""} onClick={() => go(r)}>
              {{ "/home": "Home", "/login": "Customer Login", "/register": "Register", "/admin-login": "Admin" }[r]}
            </button>
          ))}
          {session?.role === "customer" && <button className="on">My Dashboard</button>}
          {session?.role === "admin" && <button className="on">Admin Dashboard</button>}
        </div>
        <div className="who">
          {session && (
            <>
              <span>{session.role === "admin" ? "Signed in as " : "Hello, "}<b>{session.name || "Account"}</b></span>
              <button className="btn ghost sm" onClick={logout}>Log out</button>
            </>
          )}
        </div>
      </div>

      <main>
        {activeRoute === "/home" && <Home go={go} />}
        {activeRoute === "/login" && <LoginPage go={go} onAuthed={refreshSession} />}
        {activeRoute === "/register" && <RegisterPage go={go} onAuthed={refreshSession} />}
        {activeRoute === "/admin-login" && <AdminLoginPage go={go} onAuthed={refreshSession} />}
        {activeRoute.startsWith("/dashboard") && session && <CustomerDashboard user={session} />}
        {activeRoute.startsWith("/admin") && session && <AdminDashboard />}
      </main>
    </div>
  );
}