import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

// Placeholder data - replace with data pulled from supabase database
const buildingInfo = {
  mainLibrary: {wheelchairAccess: "Yes", lift: "yes", accessibleToilet: "yes"},
  tlb: {wheelchairAccess: "Yes", lift: "yes", accessibleToilet: "yes"},
}

function BuildingMarker({coordinates, title, accessibilityProperties}) {
  return (
    <Marker position={coordinates}>
      <Popup>
        <b>{title}</b><br/>
        Wheelchair access: {accessibilityProperties.wheelchairAccess}<br/>
        Lift: {accessibilityProperties.lift}<br/>
        Accessible toilet: {accessibilityProperties.accessibleToilet}<br/>
      </Popup>
    </Marker>
  );
}

export default function Map() {

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <MapContainer
        center={[52.4508, -1.9305]}
        zoom={17}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <Marker position={[52.4508, -1.9305]}>
          <Popup>University of Birmingham</Popup>
        </Marker>

        <BuildingMarker coordinates={[52.451637, -1.931483]} title={"Main Library"} accessibilityProperties={buildingInfo.mainLibrary}></BuildingMarker>
        <BuildingMarker coordinates={[52.452310, -1.931327]} title={"Teaching and Learning Building"} accessibilityProperties={buildingInfo.tlb}></BuildingMarker>

      </MapContainer>
    </div>
  );
}