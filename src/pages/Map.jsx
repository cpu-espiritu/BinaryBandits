import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";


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
  green: makeIcon("#3fb950"),
  amber: makeIcon("#d29922"),
  red:   makeIcon("#f85149"),
};
 
// buildingDataSample
const BUILDINGS = [
  {
    id: "mainLibrary",
    name: "Main Library",
    desc: "University main library",
    coords: [52.451637, -1.931483],
    status: "green",
    features: { wheelchairAccess: "Yes", lift: "Yes", accessibleToilet: "Yes" },
  },
  {
    id: "tlb",
    name: "Teaching & Learning Building",
    desc: "Central teaching facility",
    coords: [52.45231, -1.931327],
    status: "green",
    features: { wheelchairAccess: "Yes", lift: "Yes", accessibleToilet: "Yes" },
  },
  {
    id: "compSci",
    name: "School of Computer Science",
    desc: "Engineering and Computer Science",
    coords: [52.450212, -1.935828],
    status: "amber",
    features: { wheelchairAccess: "Yes", lift: "Under Repair", accessibleToilet: "Yes" },
  },
  {
    id: "uniCtr",
    name: "University Centre",
    desc: "Student services hub",
    coords: [52.450984, -1.932229],
    status: "green",
    features: { wheelchairAccess: "Yes", lift: "Yes", accessibleToilet: "Yes" },
  },
  {
    id: "grtHall",
    name: "Aston Webb Great Hall",
    desc: "Historic ceremonial hall",
    coords: [52.448995, -1.930869],
    status: "red",
    features: { wheelchairAccess: "Limited", lift: "No", accessibleToilet: "No" },
  },
];
 
// helpers
function formatKey(key) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
}
 
// markerCompenent 
function BuildingMarker({ building }) {
  return (
    <Marker position={building.coords} icon={ICONS[building.status]}>
      <Popup>
        <b>{building.name}</b>
        <br />
        {Object.entries(building.features).map(([key, value]) => (
          <span key={key}>
            {formatKey(key)}: {value}
            <br />
          </span>
        ))}
      </Popup>
    </Marker>
  );
}
 
// mapCompenent
export default function Map() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="am-root">
 
      {/* topbar */}
      <nav className="am-nav">
        <a className="am-nav-logo" href="#">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="#58a6ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="4" r="2"/>
            <path d="M9 10h6l1 6H8l1-6z"/>
            <path d="M8 16l-2 4M16 16l2 4"/>
          </svg>
          AccessMap
        </a>
      </nav>
 
      {/* body */}
      <div className="am-body">

        {/* sidebar */}
                <aside className="am-sidebar">
          <div className="am-sidebar-inner">
            <p className="am-section-label">Locations ({BUILDINGS.length})</p>
            <div className="am-loc-list">
              {BUILDINGS.map((b) => (
                <div
                  key={b.id}
                  className={`am-loc-item${selected === b.id ? " selected" : ""}`}
                  onClick={() => setSelected(b.id)}
                >
                  <span className={`am-dot am-dot-${b.status}`} />
                  <div>
                    <div className="am-loc-name">{b.name}</div>
                    <div className="am-loc-desc">{b.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* mapLegend */}
          <div className="am-legend">
            <p className="am-legend-title">Map Legend</p>
             <div className="am-legend-row"><span className="am-dot am-dot-green" /><span>All features operational</span></div>
             <div className="am-legend-row"><span className="am-dot am-dot-amber" /><span>Some features under repair</span></div>
             <div className="am-legend-row"><span className="am-dot am-dot-red"  /><span>Feature inaccessible</span></div>
          </div>
        </aside>
 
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
            {BUILDINGS.map((b) => (
              <BuildingMarker key={b.id} building={b} />
            ))}
          </MapContainer>
        </div>
      </div>
 
    </div>
  );
}