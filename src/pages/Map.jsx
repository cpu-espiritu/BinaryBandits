import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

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

      </MapContainer>
    </div>
  );
}