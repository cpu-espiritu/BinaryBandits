import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function Reports({ onBack }) {
  const [locations, setLocations] = useState([]);
  const [features, setFeatures]   = useState([]);
  const [locationId, setLocationId] = useState("");
  const [featureId, setFeatureId]   = useState("");
  const [description, setDesc]      = useState("");
  const [errors, setErrors]         = useState({});
  const [loading, setLoading]       = useState(false);
  const [submitted, setSubmitted]   = useState(false);

  // Fetch all locations on mount
  useEffect(() => {
    supabase
      .from("locations")
      .select("id, name")
      .order("name")
      .then(({ data }) => setLocations(data || []));
  }, []);

  // Fetch features when a location is selected
  useEffect(() => {
    setFeatureId("");
    setFeatures([]);
    if (!locationId) return;
    supabase
      .from("accessibility_features")
      .select("id, type, description")
      .eq("location_id", locationId)
      .order("type")
      .then(({ data }) => setFeatures(data || []));
  }, [locationId]);

  function validate() {
    const e = {};
    if (!locationId)          e.location    = "Please select a location.";
    if (!featureId)           e.feature     = "Please select a feature.";
    if (description.length < 20) e.description = "Please add a description (at least 20 characters).";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("reports").insert({
      user_id:        user.id,
      feature_id:     featureId,
      description,
      status:         "pending",
      date_submitted: new Date().toISOString(),
    });

    setLoading(false);
    if (error) {
      setErrors({ submit: error.message });
    } else {
      setSubmitted(true);
    }
  }

  const selectedLocation = locations.find(l => l.id === locationId);
  const selectedFeature  = features.find(f => f.id === featureId);

  // ── Styles ─────────────────────────────────────────────────────────────────
  const s = {
    page:     { maxWidth: 560, padding: "1.5rem 0 3rem", fontFamily: "system-ui, sans-serif" , display: 'flex', position: 'relative', alignContent: 'center', flexDirection: 'column',},
    back:     { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#888", background: "none", border: "none", cursor: "pointer", marginBottom: "1.5rem", padding: 0 },
    h1:       { fontSize: 22, fontWeight: 500, color: "#111", marginBottom: 4 },
    sub:      { fontSize: 13, color: "#888", marginBottom: "2rem" },
    card:     { background: "#fff", border: "0.5px solid #e5e5e5", borderRadius: 12, padding: "1.5rem", marginBottom: "1rem" },
    cardTitle:{ fontSize: 13, fontWeight: 500, color: "#111", marginBottom: "1rem" },
    label:    { display: "block", fontSize: 12, fontWeight: 500, color: "#888", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" },
    select:   { width: "100%", padding: "10px 12px", border: "0.5px solid #e5e5e5", borderRadius: 8, fontSize: 14, fontFamily: "inherit", background: "#fff", color: "#111", height: 42 },
    selectDis:{ width: "100%", padding: "10px 12px", border: "0.5px solid #e5e5e5", borderRadius: 8, fontSize: 14, fontFamily: "inherit", background: "#f9f9f7", color: "#aaa", height: 42, cursor: "not-allowed" },
    textarea: { width: "100%", padding: "10px 12px", border: "0.5px solid #e5e5e5", borderRadius: 8, fontSize: 14, fontFamily: "inherit", minHeight: 120, resize: "vertical", lineHeight: 1.6, color: "#111" },
    hint:     { fontSize: 12, color: "#aaa", marginTop: 5, lineHeight: 1.5 },
    err:      { fontSize: 12, color: "#A32D2D", marginTop: 5 },
    featurePreview: { marginTop: 8, padding: "8px 12px", background: "#f5f5f3", borderRadius: 8, fontSize: 12, color: "#555", lineHeight: 1.5 },
    actions:  { display: "flex", gap: 8, marginTop: "1.5rem" },
    btnSubmit:{ flex: 1, background: "#111", color: "#fff", border: "none", borderRadius: 8, padding: "11px 20px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.6 : 1 },
    btnCancel:{ background: "none", border: "0.5px solid #e5e5e5", borderRadius: 8, padding: "11px 20px", fontSize: 14, cursor: "pointer", color: "#888", fontFamily: "inherit" },
  };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div style={s.page}>
        <div style={{ background: "#EAF3DE", border: "0.5px solid #97C459", borderRadius: 12, padding: "2rem", textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
          <div style={{ fontSize: 17, fontWeight: 500, color: "#3B6D11", marginBottom: 6 }}>Report submitted</div>
          <div style={{ fontSize: 13, color: "#639922", lineHeight: 1.6 }}>
            Your report for <strong>{selectedLocation?.name}</strong> has been received and is pending review.
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: "1.25rem" }}>
            <button
              onClick={() => { setLocationId(""); setFeatureId(""); setDesc(""); setErrors({}); setSubmitted(false); }}
              style={{ background: "none", border: "0.5px solid #639922", borderRadius: 8, padding: "9px 18px", fontSize: 13, cursor: "pointer", color: "#3B6D11" }}
            >
              Submit another
            </button>
            <button
              onClick={onBack}
              style={{ background: "none", border: "0.5px solid #639922", borderRadius: 8, padding: "9px 18px", fontSize: 13, cursor: "pointer", color: "#3B6D11" }}
            >
              Back to reports
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <div style={s.page}>
      <button style={s.back} onClick={onBack}>← Back to reports</button>
      <h1 style={s.h1}>New accessibility report</h1>
      <p style={s.sub}>Report an accessibility issue so it can be reviewed and resolved.</p>

      {/* Location + Feature */}
      <div style={s.card}>
        <div style={s.cardTitle}>Location &amp; feature</div>

        <div style={{ marginBottom: "1.25rem" }}>
          <label style={s.label}>Location <span style={{ color: "#E24B4A" }}>*</span></label>
          <select
            value={locationId}
            onChange={e => { setLocationId(e.target.value); setErrors(p => ({ ...p, location: null })); }}
            style={s.select}
          >
            <option value="">Select a location…</option>
            {locations.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          {errors.location && <div style={s.err}>{errors.location}</div>}
        </div>

        <div>
          <label style={s.label}>Feature <span style={{ color: "#E24B4A" }}>*</span></label>
          <select
            value={featureId}
            onChange={e => { setFeatureId(e.target.value); setErrors(p => ({ ...p, feature: null })); }}
            style={locationId ? s.select : s.selectDis}
            disabled={!locationId}
          >
            <option value="">{locationId ? (features.length ? "Select a feature…" : "No features found") : "Select a location first…"}</option>
            {features.map(f => (
              <option key={f.id} value={f.id}>{f.type}</option>
            ))}
          </select>
          {/* Show feature description as a hint once selected */}
          {featureId && selectedFeature?.description && (
            <div style={s.featurePreview}>{selectedFeature.description}</div>
          )}
          {errors.feature && <div style={s.err}>{errors.feature}</div>}
        </div>
      </div>

      {/* Description */}
      <div style={s.card}>
        <div style={s.cardTitle}>Description</div>
        <label style={s.label}>Describe the issue <span style={{ color: "#E24B4A" }}>*</span></label>
        <textarea
          value={description}
          onChange={e => { setDesc(e.target.value); if (e.target.value.length >= 20) setErrors(p => ({ ...p, description: null })); }}
          maxLength={1000}
          placeholder="Describe the problem, where exactly it is, and how it affects access…"
          style={s.textarea}
        />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
          <div style={s.hint}>Be as specific as possible — exact location, when you noticed it, who it affects.</div>
          <div style={{ fontSize: 11, color: description.length > 850 ? "#BA7517" : "#ccc", flexShrink: 0, marginLeft: 8 }}>
            {description.length}/1000
          </div>
        </div>
        {errors.description && <div style={s.err}>{errors.description}</div>}
      </div>

      {errors.submit && (
        <div style={{ ...s.err, marginBottom: "1rem" }}>Failed to submit: {errors.submit}</div>
      )}

      <div style={s.actions}>
        <button style={s.btnCancel} onClick={onBack}>Cancel</button>
        <button style={s.btnSubmit} onClick={handleSubmit} disabled={loading}>
          {loading ? "Submitting…" : "Submit report"}
        </button>
      </div>
    </div>
  );
}