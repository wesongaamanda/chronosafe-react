import React, { useState, useEffect, useRef } from 'react';

const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjhkOWJhYjI4YTVmNzRlNTZiM2UwOTBhMGE5OWE2NGE0IiwiaCI6Im11cm11cjY0In0=';

export default function TrackingPage() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const userMarkerRef = useRef(null);
  const accuracyCircleRef = useRef(null);
  const routeLayerRef = useRef(null);
  const watchIdRef = useRef(null);

  const [userLatLng, setUserLatLng] = useState(null);
  const [coords, setCoords] = useState('Not tracking yet');
  const [accuracy, setAccuracy] = useState('');
  const [origin, setOrigin] = useState('');
  const [dest, setDest] = useState('');
  const [routeError, setRouteError] = useState('');
  const [routeInfo, setRouteInfo] = useState(null);
  const [steps, setSteps] = useState([]);
  const [routeCount, setRouteCount] = useState(() => parseInt(sessionStorage.getItem('cs_routes') || '0'));
  const [routeLoading, setRouteLoading] = useState(false);

  // Init Leaflet map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const L = window.L;
    const map = L.map(mapRef.current).setView([-1.2921, 36.8219], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const startTracking = () => {
    if (!navigator.geolocation) { alert('Geolocation not supported.'); return; }
    setCoords('Locating...');
    setAccuracy('');
    const L = window.L;
    const map = mapInstanceRef.current;

    watchIdRef.current = navigator.geolocation.watchPosition(
      pos => {
        const { latitude, longitude, accuracy: acc } = pos.coords;
        const latlng = [latitude, longitude];
        setUserLatLng(latlng);
        setCoords(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        setAccuracy(`Accuracy: ±${Math.round(acc)}m`);

        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng(latlng);
        } else {
          userMarkerRef.current = L.circleMarker(latlng, {
            radius: 10, fillColor: '#ffffff', color: '#000', weight: 2,
            opacity: 1, fillOpacity: 0.9,
          }).addTo(map).bindPopup('You are here');
        }

        if (accuracyCircleRef.current) {
          accuracyCircleRef.current.setLatLng(latlng).setRadius(acc);
        } else {
          accuracyCircleRef.current = L.circle(latlng, {
            radius: acc, color: '#ffffff', fillColor: '#ffffff',
            fillOpacity: 0.06, weight: 1,
          }).addTo(map);
        }

        map.setView(latlng, 15);
      },
      err => setCoords('Location error: ' + err.message),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setCoords('Tracking stopped');
      setAccuracy('');
    }
  };

  useEffect(() => () => stopTracking(), []);

  const useMyLocation = () => {
    if (!userLatLng) { alert('Start tracking first.'); return; }
    setOrigin(`${userLatLng[0]},${userLatLng[1]}`);
  };

  const geocode = async (query) => {
    const coordMatch = query.match(/^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/);
    if (coordMatch) return [parseFloat(coordMatch[1]), parseFloat(coordMatch[2])];
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    if (!data.length) throw new Error(`Could not find: "${query}"`);
    return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
  };

  const getDirections = async () => {
    setRouteError('');
    setRouteLoading(true);
    if (!origin.trim() || !dest.trim()) {
      setRouteError('Please enter both origin and destination.');
      return;
    }
    const L = window.L;
    const map = mapInstanceRef.current;

    try {
      const [oCoords, dCoords] = await Promise.all([geocode(origin), geocode(dest)]);

      const res = await fetch(
        'https://api.openrouteservice.org/v2/directions/driving-car/geojson',
        {
          method: 'POST',
          headers: { Authorization: ORS_API_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            coordinates: [
              [oCoords[1], oCoords[0]],
              [dCoords[1], dCoords[0]],
            ],
          }),
        }
      );

      const data = await res.json();

      // ORS returns error JSON even on non-200; check both
      if (!res.ok || data.error) {
        const msg = data?.error?.message || data?.message || ('Directions API error: ' + res.status);
        throw new Error(msg);
      }

      // Guard: no features = no route found
      if (!data.features || !data.features.length) {
        throw new Error('No route found between those locations. Try more specific place names.');
      }

      const feature = data.features[0];
      const segments = feature?.properties?.segments;
      if (!segments || !segments.length) {
        throw new Error('Route data is incomplete. Please try again.');
      }

      if (routeLayerRef.current) map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = L.geoJSON(data, {
        style: { color: '#ffffff', weight: 4, opacity: 0.85 },
      }).addTo(map);
      map.fitBounds(routeLayerRef.current.getBounds(), { padding: [40, 40] });

      L.marker(oCoords).addTo(map).bindPopup('Start').openPopup();
      L.marker(dCoords).addTo(map).bindPopup('Destination');

      const summary = feature.properties.summary;
      setRouteInfo({
        distance: (summary.distance / 1000).toFixed(1) + ' km',
        duration: Math.round(summary.duration / 60) + ' min',
      });
      setSteps(segments[0].steps || []);

      const newCount = routeCount + 1;
      setRouteCount(newCount);
      sessionStorage.setItem('cs_routes', newCount);
    } catch (err) {
      setRouteError(err.message);
    } finally {
      setRouteLoading(false);
    }
  };

  return (
    <div className="tracking-wrap">
      <div className="tracking-layout">
        <div className="tracking-panel">
          <h2>Live Tracker</h2>
          <p className="subtitle" style={{ textAlign: 'left' }}>
            Track your location and get directions
          </p>

          <div className="panel-block">
            <h4>My Location</h4>
            <p className="coords-text">{coords}</p>
            {accuracy && <p className="coords-sub">{accuracy}</p>}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn-primary btn-full" onClick={startTracking}>Start Tracking</button>
              <button className="btn-ghost btn-full" onClick={stopTracking}>Stop</button>
            </div>
          </div>

          <div className="panel-block">
            <h4>Get Directions</h4>
            <input
              type="text"
              placeholder="From (e.g. Nairobi CBD)"
              value={origin}
              onChange={e => setOrigin(e.target.value)}
            />
            <input
              type="text"
              placeholder="To (e.g. Westlands)"
              style={{ marginTop: 8 }}
              value={dest}
              onChange={e => setDest(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn-primary btn-full" onClick={getDirections} disabled={routeLoading}>{routeLoading ? 'Getting route...' : 'Get Route'}</button>
              <button className="btn-ghost btn-full" onClick={useMyLocation}>Use My Location</button>
            </div>
            {routeError && <div className="error-msg" style={{ marginTop: 10 }}>{routeError}</div>}
          </div>

          {routeInfo && (
            <div className="panel-block">
              <h4>Route Info</h4>
              <div className="route-stat"><span>Distance</span><strong>{routeInfo.distance}</strong></div>
              <div className="route-stat"><span>Est. Duration</span><strong>{routeInfo.duration}</strong></div>
            </div>
          )}

          {steps.length > 0 && (
            <div className="panel-block">
              <h4>Turn-by-Turn</h4>
              <ol className="steps-list">
                {steps.map((s, i) => <li key={i}>{s.instruction}</li>)}
              </ol>
            </div>
          )}
        </div>

        <div ref={mapRef} className="map-container" />
      </div>
    </div>
  );
}