import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { supabase } from "../lib/supabase";
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "./Map.css";

async function insertBuilding(inputName, inputDesc, inputLat, inputLng) {
  const { error } = await supabase.from("locations").insert({name: inputName, description: inputDesc, lat: inputLat, lng: inputLng});
}

async function deleteBuilding(bId) {
  const response = await supabase.from("locations").delete().eq('id',bId);
}

function ContextMenuHandler() {
  useMapEvents({
    contextmenu(e) {
      const {lat, lng} = e.latlng;
      alert(`Latitude: ${lat}, Longitude: ${lng}`);
      let buildingName = prompt("Enter the name of the building:");
      let buildingDesc = prompt("Enter the building's description:");
      insertBuilding(buildingName, buildingDesc, lat, lng);
    },
})
  return null;
}

export default function ModMap() {


  const [locations, setLocations] = useState([]);
  
  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        background: 'var(--bg)',
        color: 'var(--text)',
        minHeight: '100vh',
      }}
    >
      <div style={{display: "none"}}>
      <Sidebar
        // onLocationSelect={setSelectedLocation}
        // selectedLocationId={selectedLocation?.id}
        onLocationsLoaded={setLocations}
      />
      </div> 
        <MapContainer
          center={[52.4508, -1.9305]}
          zoom={17}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap contributors"
          />
          <ContextMenuHandler/>
          {locations.map((b) =>
          b.lat && b.lng ? (
          <Marker position={[b.lat, b.lng]}>
          <Popup>
          <b>{b.name}</b><br></br>
          <button style={{backgroundColor:"red", color: "white"}} onClick={() => deleteBuilding(b.id)}>Delete Building</button><div>&nbsp;</div>
          <button style={{backgroundColor:"blue", color: "white"}}>Edit Accessibility features</button>
          </Popup>
          </Marker>
        ) : null
)}
        </MapContainer>
    </div>
  );
}
