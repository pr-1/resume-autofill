import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .getProfile()
      .then((data) => setProfile(data.profile))
      .catch((err) => setStatus(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type === "application/pdf") {
      setStatus("PDF upload from the web dashboard isn't wired up yet — paste resume text below for now, or use the extension popup (which extracts PDF text locally).");
      return;
    }
    setResumeText(await file.text());
  }

  async function handleParse() {
    if (!resumeText.trim()) return;
    setStatus("Parsing with Claude...");
    try {
      const { profile } = await api.parseResume(resumeText);
      setProfile(profile);
      setStatus("Profile saved.");
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  }

  function handleLogout() {
    api.clearToken();
    navigate("/login");
  }

  if (loading) return <p className="center">Loading...</p>;

  return (
    <div className="dashboard">
      <header>
        <h1>Resume Autofill</h1>
        <button className="secondary" onClick={handleLogout}>
          Log out
        </button>
      </header>

      <section className="card">
        <h2>Resume</h2>
        <input type="file" accept=".txt,.pdf" onChange={handleFileChange} />
        <textarea
          rows={6}
          placeholder="...or paste your resume text here"
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
        />
        <button onClick={handleParse}>Parse resume</button>
        {status && <p className="hint">{status}</p>}
      </section>

      {profile && (
        <section className="card">
          <h2>Saved profile</h2>
          <p>
            <strong>
              {profile.personal?.firstName} {profile.personal?.lastName}
            </strong>{" "}
            — {profile.personal?.email}
          </p>
          <p className="hint">
            {profile.experience?.length || 0} job(s), {profile.education?.length || 0} education entr
            {(profile.education?.length || 0) === 1 ? "y" : "ies"}, {profile.skills?.length || 0} skills.
          </p>
        </section>
      )}

      <section className="card">
        <h2>Connect the extension</h2>
        <p className="hint">
          In the browser extension popup, log in with the same email and password. It talks to this
          same backend and API, so your profile carries over automatically.
        </p>
      </section>
    </div>
  );
}
