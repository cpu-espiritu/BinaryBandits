import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import Sidebar from "../components/Sidebar";
import "./Map.css";

// customMarkerIcon
function makeIcon(color) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0C7.373 0 2 5.373 2 12c0 9 12 24 12 24S26 21 26 12C26 5.373 20.627 0 14 0z"
            fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="14" cy="12" r="5" fill="white" opacity=".9"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -38],
  });
}

const ICONS = {
  operational: makeIcon("#22c55e"),
  under_repair: makeIcon("#f59e0b"),
  inaccessible: makeIcon("#ef4444"),
};

// prefMap
const PREF_MAP = {
  lift_access:    "lift",
  ramp_access:    "ramp",
  wide_paths:     "wide_path",
  tactile_paving: "tactile_paving",
  high_noise:     "high_noise",
  high_contrast:  "high_contrast",
  text_to_speech: "text_to_speech",
  crowded_areas:  "crowded_areas",
};


// markerCompenent
function BuildingMarker({ building, accessFeatures, userPrefs }) {
  const [showAll, setShowAll] = useState(false);

  const buildingFeatures = accessFeatures.filter(
    (f) => String(f.location_id) === String(building.id)
  );

  const relevantFeatures = userPrefs
    ? buildingFeatures.filter((f) =>
        Object.entries(PREF_MAP).some(
          ([prefKey, featureType]) =>
            f.type === featureType && userPrefs[prefKey] === true
        )
      )
    : buildingFeatures;

  const otherFeatures = buildingFeatures.filter(
    (f) => !relevantFeatures.includes(f)
  );

  return (
    <Marker
      position={[building.lat, building.lng]}
      icon={ICONS[building.status] || ICONS.operational}
    >
      <Popup>
  <div style={{ minWidth: 220, fontFamily: "sans-serif" }}>
    
    {/* title */}
    <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10, paddingBottom: 8, borderBottom: "1px solid #eee" }}>
      {building.name}
    </div>

    {/* userPreferences */}
    <div style={{ fontSize: 10, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
      User Preferences
    </div>

    {relevantFeatures.length === 0 ? (
      <div style={{ color: "#aaa", fontSize: 12, marginBottom: 8 }}>No matching preferences.</div>
    ) : (
      <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 8 }}>
        <tbody>
          {relevantFeatures.map((f) => (
            <tr key={f.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
              <td style={{ padding: "5px 8px 5px 0", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", textTransform: "capitalize" }}>
                {f.type.replace(/_/g, " ")}
              </td>
              <td style={{ padding: "5px 8px", fontSize: 12, color: "#555" }}>
                {f.description}
              </td>
              <td style={{ padding: "5px 0", fontSize: 11, whiteSpace: "nowrap", fontWeight: 600,
                color: f.status === "operational" ? "#22c55e" : f.status === "under_repair" ? "#f59e0b" : "#ef4444"
              }}>
                {f.status.replace(/_/g, " ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}

    {/* showAllToggle */}
    {otherFeatures.length > 0 && (
      <>
        <button
          onClick={() => setShowAll((v) => !v)}
          style={{ background: "none", border: "none", color: "#3b82f6", fontSize: 12, cursor: "pointer", padding: "4px 0", marginBottom: 4 }}
        >
          {showAll ? "Hide ▲" : `Show all features (${otherFeatures.length}) ▼`}
        </button>

        {showAll && (
          <table style={{ width: "100%", borderCollapse: "collapse", borderTop: "1px solid #eee", paddingTop: 6 }}>
            <tbody>
              {otherFeatures.map((f) => (
                <tr key={f.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: "5px 8px 5px 0", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", textTransform: "capitalize" }}>
                    {f.type.replace(/_/g, " ")}
                  </td>
                  <td style={{ padding: "5px 8px", fontSize: 12, color: "#555" }}>
                    {f.description}
                  </td>
                  <td style={{ padding: "5px 0", fontSize: 11, whiteSpace: "nowrap", fontWeight: 600,
                    color: f.status === "operational" ? "#22c55e" : f.status === "under_repair" ? "#f59e0b" : "#ef4444"
                  }}>
                    {f.status.replace(/_/g, " ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </>
    )}
  </div>
</Popup>
    </Marker>
  );
}

// mapCompenent
export default function Map() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locations, setLocations] = useState([]);
  const [accessFeatures, setAccessFeatures]     = useState([]);
  const [userPrefs, setUserPrefs]               = useState(null);
 
  useEffect(() => {
    async function fetchExtras() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
 
      const [featRes, prefRes] = await Promise.all([
        supabase.from("accessibility_features").select("*"),
        supabase
          .from("accessibility_preferences")
          .select("*")
          .eq("user_id", user.id)
          .single(),
      ]);
 
      if (featRes.data) setAccessFeatures(featRes.data);
      if (prefRes.data) setUserPrefs(prefRes.data);
    }
    fetchExtras();
  }, []);
 

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>

      {/* sidebar */}
      <Sidebar
        onLocationSelect={setSelectedLocation}
        selectedLocationId={selectedLocation?.id}
        onLocationsLoaded={setLocations}
      />

      {/* mapPane */}
      <div className="am-map">
        <MapContainer
          center={[52.4508, -1.9305]}
          zoom={17}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap contributors"
          />
          {locations.map((b) =>
          b.lat && b.lng ? (
          <BuildingMarker
          key={b.id}
          building={b}
          accessFeatures={accessFeatures}
          userPrefs={userPrefs}
          />
        ) : null
)}
        </MapContainer>
      </div>

    </div>
  );
}