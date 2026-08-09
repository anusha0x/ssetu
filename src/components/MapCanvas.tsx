import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default Leaflet icon paths in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const customFoodIcon = new L.DivIcon({
  html: `<div class="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 15.007 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg></div><div class="absolute -inset-3 -z-10 animate-ping rounded-full bg-primary/30"></div>`,
  className: "bg-transparent border-0",
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const customNgoIcon = new L.DivIcon({
  html: `<div class="grid h-10 w-10 place-items-center rounded-full bg-[color:var(--amber-warm)] text-[color:var(--forest)] shadow-lg text-lg">🚐</div>`,
  className: "bg-transparent border-0",
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

function MapBoundsManager({ coords }: { coords: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (coords.length > 0) {
      map.fitBounds(coords, { padding: [40, 40] });
    }
  }, [map, coords]);
  return null;
}

export default function MapCanvas({ post, ngo }: { post: any; ngo: any }) {
  if (!post || !post.lat || !post.lng) {
    return (
      <div className="relative h-72 overflow-hidden sm:h-96 flex items-center justify-center bg-muted/20">
        <span className="text-sm text-muted-foreground animate-pulse">Waiting for location...</span>
      </div>
    );
  }

  // Use actual post location
  const postLocation: [number, number] = [post.lat, post.lng];

  // Use actual NGO location if available, otherwise offset slightly for demo purposes
  const ngoLocation: [number, number] = (ngo && ngo.lat && ngo.lng) 
    ? [ngo.lat, ngo.lng] 
    : [post.lat + 0.012, post.lng - 0.015];

  return (
    <div className="relative h-72 overflow-hidden sm:h-96 z-0">
      <MapContainer 
        center={postLocation} 
        zoom={13} 
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <MapBoundsManager coords={[postLocation, ngoLocation]} />

        <Marker position={postLocation} icon={customFoodIcon}>
          <Popup>Pickup Location</Popup>
        </Marker>
        
        <Marker position={ngoLocation} icon={customNgoIcon}>
          <Popup>{ngo?.displayName || "NGO Vehicle"}</Popup>
        </Marker>

        <Polyline 
          positions={[ngoLocation, postLocation]} 
          color="var(--forest)" 
          weight={4} 
          dashArray="8 8"
          opacity={0.8}
        />
      </MapContainer>
    </div>
  );
}
