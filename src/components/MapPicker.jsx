import { useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Navigation } from 'lucide-react';
import { BUSINESS } from '../data/config';
import { mapsLink } from '../utils/format';

const pin = L.divIcon({ className: '', html: '<div class="fresco-pin"></div>', iconSize: [26, 26], iconAnchor: [4, 26] });

function Clicks({ onPick }) {
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) });
  return null;
}
function Fly({ coords }) {
  const map = useMap();
  if (coords) map.flyTo(coords, Math.max(map.getZoom(), 16), { duration: 0.6 });
  return null;
}

export default function MapPicker({ coords, onChange }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const locate = () => {
    if (!navigator.geolocation) return setMsg('Tu navegador no permite GPS. Toca el mapa para marcar tu dirección.');
    setBusy(true); setMsg('');
    navigator.geolocation.getCurrentPosition(
      (p) => { onChange([p.coords.latitude, p.coords.longitude]); setBusy(false); },
      () => { setBusy(false); setMsg('No pudimos obtener tu ubicación. Activa el GPS y el permiso, o toca el mapa para marcarla.'); },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  return (
    <div className="space-y-2">
      <button type="button" onClick={locate} disabled={busy} className="btn btn-dark w-full">
        <Navigation size={16} /> {busy ? 'Buscando ubicación...' : 'Detectar mi ubicación GPS exacta'}
      </button>
      <div className="h-56 overflow-hidden rounded-xl border border-brand-dark/20">
        <MapContainer center={coords || BUSINESS.mapCenter} zoom={coords ? 16 : 14} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Clicks onPick={onChange} />
          <Fly coords={coords} />
          {coords && <Marker position={coords} icon={pin} draggable eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); onChange([p.lat, p.lng]); } }} />}
        </MapContainer>
      </div>
      {msg && <p role="alert" className="text-xs text-red-700">{msg}</p>}
      {coords
        ? <a href={mapsLink(coords)} target="_blank" rel="noreferrer" className="block text-xs font-semibold text-brand underline">Ver mi ubicación en Google Maps</a>
        : <p className="text-xs text-brand-dark/60">Toca el mapa o usa el GPS para marcar dónde entregamos. Puedes arrastrar el pin.</p>}
    </div>
  );
}
