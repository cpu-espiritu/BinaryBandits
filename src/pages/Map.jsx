import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { supabase } from "../lib/supabase";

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
 

// markerCompenent 
function BuildingMarker({ building }) {
  return (
    <Marker position={[building.lat, building.lng]} icon={ICONS[building.status] || ICONS.green}>
      <Popup>
        <b>{building.name}</b>
        <br />
        {building.description}
      </Popup>
    </Marker>
  );
}
 
// mapCompenent
export default function Map() {
  const [buildings, setBuildings] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
  async function fetchBuildings() {
    const { data, error } = await supabase
      .from("locations")
      .select("*");
    if (error) console.error(error);
    else setBuildings(data);
  }
  fetchBuildings();
}, []);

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
            <p className="am-section-label">Locations ({buildings.length})</p>
            <div className="am-loc-list">
              {buildings.map((b) => (
                <div
                  key={b.id}
                  className={`am-loc-item${selected === b.id ? " selected" : ""}`}
                        onClick={() => setSelected(b.id)}
                >
                  <span className={`am-dot am-dot-${b.status || "green"}`} />
                  <div>
                    <div className="am-loc-name">{b.name}</div>
                    <div className="am-loc-desc">{b.description}</div>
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
            {buildings.map((b) => (
              <BuildingMarker key={b.id} building={b} />
            ))}
          </MapContainer>
        </div>
      </div>
 
    </div>
  );
}