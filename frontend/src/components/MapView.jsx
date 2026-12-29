import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useEffect, useRef } from 'react';

const TOKEN = import.meta.env.VITE_MAPBOX_KEY;
mapboxgl.accessToken = TOKEN;

// Marker colours per category
export const MARKER_COLORS = {
  hotels: '#0d7f7b',
  restaurants: '#d9622b',
  attractions: '#2563a8',
  fuel: '#7a3fa0',
  destination: '#062a4a',
  start: '#14a89d',
  end: '#c8322b',
  stop: '#0d7f7b',
  stay: '#b86e00',
};

const NONE = []; // shared, so a map without markers or routes doesn't redraw on every render

/**
 * Reusable Mapbox map.
 * Props:
 *  - center: { lng, lat }        -> map flies here when it changes
 *  - markers: [{ id, lng, lat, category, title, subtitle, label, size }]; size 'small' draws a dot, open shows its popup
 *  - routes:  [{ id, geometry }] -> GeoJSON lines; `selectedRouteId` is highlighted
 *  - fitMarkers                  -> zoom to show every marker when the list changes
 *  - onMarkerClick(marker)
 *  - onMapClick({ lng, lat })    -> e.g. to pick a route start/end point
 */
export default function MapView({ center, zoom = 12, markers = NONE, routes = NONE, fitMarkers = false, selectedRouteId, onMapClick, onMarkerClick, className = '' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRefs = useRef([]);
  const clickRef = useRef(onMapClick);
  clickRef.current = onMapClick; // always call the latest callback
  const markerClickRef = useRef(onMarkerClick);
  markerClickRef.current = onMarkerClick;

  // 1. Create the map once
  useEffect(() => {
    if (!TOKEN || mapRef.current) return;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: center ? [center.lng, center.lat] : [78.9629, 20.5937], // default: India
      zoom: center ? zoom : 3.5,
    });
    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(new mapboxgl.GeolocateControl({ trackUserLocation: true, showUserHeading: true }), 'top-right');
    map.on('click', (e) => clickRef.current?.({ lng: e.lngLat.lng, lat: e.lngLat.lat }));
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Fly to new center
  useEffect(() => {
    if (center && mapRef.current) mapRef.current.flyTo({ center: [center.lng, center.lat], zoom, essential: true });
  }, [center?.lng, center?.lat, zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  // 3. Re-draw markers when the list changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markerRefs.current.forEach((m) => m.remove());
    markerRefs.current = markers.map((m) => {
      const popup = new mapboxgl.Popup({ offset: 20 }).setHTML(
        `<strong>${escapeHtml(m.title)}</strong>${m.subtitle ? `<br/><span style="opacity:.7;font-size:12px">${escapeHtml(m.subtitle)}</span>` : ''}`,
      );
      const color = MARKER_COLORS[m.category] || '#0d7f7b';
      const marker = new mapboxgl.Marker(m.label || m.size === 'small' ? { element: pin(m.label, color) } : { color })
        .setLngLat([m.lng, m.lat])
        .setPopup(popup)
        .addTo(map);
      // Later, because the map closes popups on this same click
      marker.getElement().addEventListener('click', () => setTimeout(() => markerClickRef.current?.(m)));
      if (m.open) marker.togglePopup();
      return marker;
    });
    if (fitMarkers && markers.length) {
      const bounds = markers.reduce((b, m) => b.extend([m.lng, m.lat]), new mapboxgl.LngLatBounds());
      map.fitBounds(bounds, { padding: 60, maxZoom: 14, duration: 600 });
    }
  }, [markers, fitMarkers]);

  // 4. Draw route lines (selected route on top, brighter and thicker)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const draw = () => {
      // remove old route layers
      (map.getStyle()?.layers || []).filter((l) => l.id.startsWith('route-')).forEach((l) => map.removeLayer(l.id));
      Object.keys(map.getStyle()?.sources || {}).filter((s) => s.startsWith('route-')).forEach((s) => map.removeSource(s));

      const ordered = [...routes].sort((a) => (a.id === selectedRouteId ? 1 : -1)); // selected drawn last
      ordered.forEach((r) => {
        const id = `route-${r.id}`;
        const selected = r.id === selectedRouteId;
        map.addSource(id, { type: 'geojson', data: { type: 'Feature', geometry: r.geometry } });
        map.addLayer({
          id,
          type: 'line',
          source: id,
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': selected ? '#0d7f7b' : '#7694a4',
            'line-width': selected ? 6 : 4,
            'line-opacity': selected ? 0.95 : 0.6,
          },
        });
      });

      // Zoom to fit the selected route
      const sel = routes.find((r) => r.id === selectedRouteId);
      if (sel) {
        const bounds = sel.geometry.coordinates.reduce((b, c) => b.extend(c), new mapboxgl.LngLatBounds());
        map.fitBounds(bounds, { padding: 60, duration: 800 });
      }
    };

    if (map.isStyleLoaded()) draw();
    else map.once('load', draw);
  }, [routes, selectedRouteId]);

  if (!TOKEN) {
    return (
      <div className={`grid place-items-center rounded-2xl border border-dashed border-line-strong bg-mist p-6 text-center text-sm text-muted ${className}`}>
        <p>Add <code className="text-ocean-700">VITE_MAPBOX_KEY</code> to frontend/.env to see the map.</p>
      </div>
    );
  }
  return <div ref={containerRef} className={`overflow-hidden rounded-2xl ${className}`} />;
}

// Round pin with a label, used for the order of an itinerary's stops. Without a label it is a small dot.
function pin(label, color) {
  const el = document.createElement('div');
  el.className = label ? 'map-pin' : 'map-dot';
  el.style.background = color;
  if (label) el.textContent = label;
  return el;
}

// Prevent HTML injection through place names in popups
function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
