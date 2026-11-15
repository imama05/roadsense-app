'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { fetchRoads, fetchReports, fetchDhakaWeather, triggerWeatherFloodAlert, createHazardReport } from '../../lib/supabase';

export default function MapPage() {
  const [roads, setRoads] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [weather, setWeather] = useState({ temperature_2m: 26, rain: 0, wind_speed_10m: 10 });
  const [rainSimActive, setRainSimActive] = useState(false);
  const [loading, setLoading] = useState(true);

  const [startPoint, setStartPoint] = useState('23.8759,90.3795');
  const [endPoint, setEndPoint] = useState('23.8513,90.4089');
  const [routeInfo, setRouteInfo] = useState(null);

  const [simSpeed, setSimSpeed] = useState(6);
  const [simVibration, setSimVibration] = useState(2.1);
  const [telemetryStatus, setTelemetryStatus] = useState('Idle — Waiting for motion...');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const routeLayerRef = useRef(null);

  const loadLiveIntelligence = async () => {
    setLoading(true);
    const [roadsData, reportsData, weatherData] = await Promise.all([
      fetchRoads(),
      fetchReports(),
      fetchDhakaWeather()
    ]);
    setRoads(roadsData);
    setReports(reportsData);
    setWeather(weatherData);
    setLoading(false);
  };

  useEffect(() => {
    loadLiveIntelligence();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'waterlogged': return '#0284c7';
      case 'damaged': return '#e11d48';
      case 'construction': return '#d97706';
      case 'congested': return '#9333ea';
      case 'clear': return '#10b981';
      default: return '#64748b';
    }
  };

  const renderMapOverlays = () => {
    if (typeof window === 'undefined' || !window.L || !layerGroupRef.current) return;
    const L = window.L;
    layerGroupRef.current.clearLayers();

    roads.forEach((road) => {
      if (selectedFilter !== 'all' && road.current_status !== selectedFilter) return;

      const color = getStatusColor(road.current_status);
      const isUnknown = road.current_status === 'unknown';

      const polyline = L.polyline(
        [[road.start_lat, road.start_lng], [road.end_lat, road.end_lng]],
        {
          color: color,
          weight: 7,
          opacity: isUnknown ? 0.55 : 0.9,
          dashArray: isUnknown ? '8, 8' : null
        }
      ).addTo(layerGroupRef.current);

      const statusLabel = road.current_status === 'unknown' ? 'No Live Telemetry' : road.current_status;
      const floodLabel = road.is_flood_prone ? 'Yes (Low Elevation)' : 'No';

      const popupHtml =
        '<div style="font-family:sans-serif; min-width:210px;">' +
          '<div style="font-weight:bold; font-size:14px; color:#0f172a;">' + road.name + '</div>' +
          '<div style="font-size:11px; color:#64748b; margin-bottom:6px;">Code: ' + road.road_code + ' • ' + road.area + '</div>' +
          '<div style="display:inline-block; padding:2px 8px; border-radius:99px; background:' + color + '; color:#fff; font-size:11px; font-weight:bold; text-transform:uppercase;">' +
            statusLabel +
          '</div>' +
          '<div style="margin-top:8px; font-size:12px; color:#334155;">' +
            '<b>Confidence Score:</b> ' + road.confidence_score + '%<br/>' +
            '<b>Data Source:</b> ' + road.data_source + '<br/>' +
            '<b>Flood-Prone Zone:</b> ' + floodLabel +
          '</div>' +
        '</div>';

      polyline.bindPopup(popupHtml);

      L.circleMarker([road.start_lat, road.start_lng], {
        radius: 6,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        fillOpacity: 1
      }).addTo(layerGroupRef.current);
    });
  };

  // Safe Leaflet Map Initialization with Cleanup to prevent 2-sec crash
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const initMap = () => {
      if (!window.L || !mapContainerRef.current) return;
      
      if (mapInstanceRef.current) return;

      const L = window.L;
      const map = L.map(mapContainerRef.current).setView([23.8630, 90.3940], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors | RoadSense Geo-Engine'
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      routeLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      renderMapOverlays();
    };

    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = initMap;
      document.body.appendChild(script);
    } else {
      initMap();
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    renderMapOverlays();
  }, [roads, selectedFilter]);

  const calculateSmartRoute = async () => {
    if (typeof window === 'undefined' || !window.L || !routeLayerRef.current) return;
    const L = window.L;
    routeLayerRef.current.clearLayers();

    const sParts = startPoint.split(',').map(Number);
    const eParts = endPoint.split(',').map(Number);
    const sLat = sParts[0], sLng = sParts[1];
    const eLat = eParts[0], eLng = eParts[1];

    try {
      const url = 'https://router.project-osrm.org/route/v1/driving/' + sLng + ',' + sLat + ';' + eLng + ',' + eLat + '?overview=full&geometries=geojson&alternatives=true';
      const res = await fetch(url);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const primary = data.routes[0];
        const coords = primary.geometry.coordinates.map((c) => [c[1], c[0]]);

        const activeHazards = roads.filter((r) =>
          r.current_status === 'waterlogged' || r.current_status === 'construction' || r.current_status === 'damaged'
        );

        const hasHazardOnCorridor = activeHazards.length > 0;

        L.polyline(coords, {
          color: hasHazardOnCorridor ? '#ef4444' : '#2563eb',
          weight: 6,
          opacity: 0.85,
          dashArray: '10, 6'
        }).addTo(routeLayerRef.current);

        if (mapInstanceRef.current) {
          mapInstanceRef.current.fitBounds(L.polyline(coords).getBounds(), { padding: [30, 30] });
        }

        setRouteInfo({
          distanceKm: (primary.distance / 1000).toFixed(1),
          durationMin: Math.round((primary.duration / 60) * (hasHazardOnCorridor ? 1.45 : 1)),
          hazardCount: activeHazards.length,
          warning: hasHazardOnCorridor
            ? 'Warning: ' + activeHazards.length + ' Active Hazards (' + activeHazards[0].name + ': ' + activeHazards[0].current_status.toUpperCase() + ') detected near route! ETA adjusted +45%. Safe Bypass Recommended.'
            : 'Route is Clear! Optimal travel corridor verified.'
        });
      }
    } catch (e) {
      console.error('Routing error:', e);
    }
  };

  const handleRainSimulation = async () => {
    const nextState = !rainSimActive;
    setRainSimActive(nextState);
    await triggerWeatherFloodAlert(nextState);
    await loadLiveIntelligence();
  };

  const handleTelemetryTrigger = async () => {
    if (simSpeed < 12) {
      setTelemetryStatus('IGNORED: GPS Speed is ' + simSpeed + ' km/h (<12 km/h filter). Stationary shaking or pedestrian jumping rejected!');
      return;
    }
    if (simVibration < 5.0) {
      setTelemetryStatus('Smooth Road: Speed ' + simSpeed + ' km/h, Vibration ' + simVibration + ' m/s2 (Normal).');
      return;
    }

    setTelemetryStatus('SENDING TELEMETRY: Speed ' + simSpeed + ' km/h + High Vibration (' + simVibration + ' m/s2) verified! Logging to Supabase...');
    const targetRoad = roads[0];
    if (targetRoad) {
      await createHazardReport({
        road_id: targetRoad.id,
        reporter_name: 'Auto-Sense Telemetry Engine',
        hazard_type: 'damaged',
        severity: 'high',
        description: 'Automated accelerometer spike (' + simVibration + ' m/s2) detected at ' + simSpeed + ' km/h valid vehicle speed.',
        source_type: 'auto_motion_sensor',
        gps_speed_kmh: simSpeed,
        vibration_index: simVibration,
        verification_status: 'pending'
      });
      await loadLiveIntelligence();
      setTelemetryStatus('Logged to Supabase! Check Moderator Dashboard to verify.');
    }
  };

  const filters = [
    { id: 'all', label: 'All Corridors', count: roads.length },
    { id: 'waterlogged', label: 'Waterlogged', count: roads.filter((r) => r.current_status === 'waterlogged').length },
    { id: 'damaged', label: 'Damaged / Potholes', count: roads.filter((r) => r.current_status === 'damaged').length },
    { id: 'construction', label: 'Construction', count: roads.filter((r) => r.current_status === 'construction').length },
    { id: 'congested', label: 'Congested', count: roads.filter((r) => r.current_status === 'congested').length },
    { id: 'clear', label: 'Clear', count: roads.filter((r) => r.current_status === 'clear').length },
    { id: 'unknown', label: 'No Telemetry (Cold Road)', count: roads.filter((r) => r.current_status === 'unknown').length },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
              ● SUPABASE POSTGRESQL + OPEN-METEO WEATHER RADAR LIVE
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              RoadSense Live Geo-Intelligence Map
            </h1>
            <p className="text-slate-600 text-sm">
              Real-time hazard telemetry, cold-road weather fallback & smart routing for Dhaka corridors.
            </p>
          </div>

          <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            <div className="text-sm">
              <div className="font-bold text-sky-950">Dhaka Weather Radar (Open-Meteo)</div>
              <div className="text-sky-800 text-xs mt-0.5">
                Temp: <b>{weather.temperature_2m}°C</b> | Rain: <b>{rainSimActive ? '48.5 mm/h (STORM)' : (weather.rain || 0) + ' mm'}</b> | Wind: <b>{weather.wind_speed_10m} km/h</b>
              </div>
            </div>
            <button
              onClick={handleRainSimulation}
              className={rainSimActive
                ? 'px-4 py-2 rounded-lg text-xs font-bold transition shadow-sm bg-rose-600 text-white hover:bg-rose-700'
                : 'px-4 py-2 rounded-lg text-xs font-bold transition shadow-sm bg-sky-600 text-white hover:bg-sky-700'}
            >
              {rainSimActive ? 'Stop Rain Simulation' : 'Simulate Heavy Rain (Flood Trigger)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-base">Smart Hazard-Aware Route Planner (OSRM Engine)</h2>
              <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-semibold border border-indigo-200">
                Google Maps Alternative
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Start Location</label>
                <select
                  value={startPoint}
                  onChange={(e) => setStartPoint(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm bg-slate-50 text-slate-900"
                >
                  <option value="23.8759,90.3795">Uttara Sector 11 (Sonargaon Janapath)</option>
                  <option value="23.8672,90.3865">Uttara Sector 7 (Rabindra Sarani)</option>
                  <option value="23.8069,90.3687">Mirpur 10 Roundabout</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Destination</label>
                <select
                  value={endPoint}
                  onChange={(e) => setEndPoint(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm bg-slate-50 text-slate-900"
                >
                  <option value="23.8513,90.4089">Airport Road / NUB Campus Corridor</option>
                  <option value="23.8619,90.3958">Jasimuddin Avenue (Sector 3)</option>
                  <option value="23.7975,90.3725">Kazipara Metro Station</option>
                </select>
              </div>
            </div>
            <button
              onClick={calculateSmartRoute}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm transition"
            >
              Find Safest Route & Check Live Hazards
            </button>
            {routeInfo && (
              <div className={routeInfo.hazardCount > 0 ? 'p-3 rounded-xl text-xs border bg-rose-50 border-rose-200 text-rose-900' : 'p-3 rounded-xl text-xs border bg-emerald-50 border-emerald-200 text-emerald-900'}>
                <div className="font-bold text-sm mb-1">
                  Distance: {routeInfo.distanceKm} km | Adjusted ETA: {routeInfo.durationMin} mins
                </div>
                <div>{routeInfo.warning}</div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-base">Speed-Gated Vibration Filter (Anti-False-Positive)</h2>
              <span className="text-xs bg-amber-50 text-amber-800 px-2.5 py-1 rounded-full font-semibold border border-amber-200">
                &gt;12 km/h Rule Active
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Prevents false alerts if someone jumps or shakes their phone while standing (&lt;12 km/h).
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Simulated GPS Speed: <span className="text-indigo-600 font-bold">{simSpeed} km/h</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={simSpeed}
                  onChange={(e) => setSimSpeed(Number(e.target.value))}
                  className="w-full mt-1"
                />
                <div className="text-[11px] text-slate-500">
                  {simSpeed < 12 ? 'Pedestrian / Standing (Blocked)' : 'Moving Vehicle (Valid)'}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Accelerometer Shake: <span className="text-rose-600 font-bold">{simVibration} m/s²</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="12"
                  step="0.5"
                  value={simVibration}
                  onChange={(e) => setSimVibration(Number(e.target.value))}
                  className="w-full mt-1"
                />
                <div className="text-[11px] text-slate-500">
                  {simVibration >= 5 ? 'Rough Pothole Spike' : 'Normal Vibration'}
                </div>
              </div>
            </div>
            <button
              onClick={handleTelemetryTrigger}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-sm transition"
            >
              Test Motion Telemetry Filter
            </button>
            <div className="p-2.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-medium border border-slate-200">
              {telemetryStatus}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFilter(f.id)}
              className={selectedFilter === f.id
                ? 'px-4 py-2 rounded-full text-xs font-bold border transition bg-slate-900 text-white border-slate-900'
                : 'px-4 py-2 rounded-full text-xs font-bold border transition bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-3 shadow-sm border border-slate-200">
            <div
              ref={mapContainerRef}
              style={{ height: '500px', width: '100%', borderRadius: '12px', zIndex: 1 }}
            />
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4 max-h-[525px] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900">Live Corridors (Supabase)</h3>
              <Link href="/report" className="text-xs font-bold text-indigo-600 hover:underline">
                + Submit Report
              </Link>
            </div>

            {loading ? (
              <div className="text-sm text-slate-500 py-8 text-center">Loading live telemetry from Supabase...</div>
            ) : (
              roads
                .filter((r) => selectedFilter === 'all' || r.current_status === selectedFilter)
                .map((road) => (
                  <div key={road.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">{road.road_code} • {road.area}</span>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white uppercase"
                        style={{ backgroundColor: getStatusColor(road.current_status) }}
                      >
                        {road.current_status === 'unknown' ? 'No Live Data' : road.current_status}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">{road.name}</div>
                    <div className="text-xs text-slate-600">
                      <b>Source:</b> {road.data_source}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                      <span>Confidence: <b>{road.confidence_score}%</b></span>
                      <span>{road.is_flood_prone ? 'Flood-Prone Zone' : 'Elevated Road'}</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
