import { useState } from "react";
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

// markerCompenent
function BuildingMarker({ building }) {
  return (
    <Marker
      position={[building.lat, building.lng]}
      icon={ICONS[building.status] || ICONS.operational}
    >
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
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locations, setLocations] = useState([]);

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
              <BuildingMarker key={b.id} building={b} />
            ) : null
          )}
        </MapContainer>
      </div>

    </div>
  );
}