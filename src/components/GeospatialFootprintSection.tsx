import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ScrollReveal } from './ScrollReveal';

interface FootprintLocation {
  id: string;
  label: string;
  coords: [number, number];
}

const FOOTPRINT_LOCATIONS: FootprintLocation[] = [
  {
    id: 'jalpaiguri-coochbehar',
    label: 'Jalpaiguri-Cooch Behar Region (Lower Teesta River)',
    coords: [26.3325, 88.8636],
  },
  {
    id: 'sikkim-shako-tso',
    label: 'Sikkim (Shako Tso Lake)',
    coords: [27.9747, 88.6161],
  },
  {
    id: 'uttarakhand',
    label: 'Uttarakhand',
    coords: [30.0417, 79.0897],
  },
  {
    id: 'sindhudurg-maharashtra',
    label: 'Sindhudurg, Maharashtra',
    coords: [16.1357, 73.6522],
  },
];

type BaseLayerMode = 'map' | 'satellite';

function createPinIcon(label: string): L.DivIcon {
  return L.divIcon({
    className: 'custom-footprint-pin',
    html: `<span title="${label.replace(/"/g, '&quot;')}" style="display:flex;align-items:center;justify-content:center;width:28px;height:36px;transform:translate(-50%,-100%);cursor:pointer;">
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 2px 4px rgba(15,23,42,0.35));">
        <path d="M14 1C6.82 1 1 6.82 1 14C1 23.75 14 35 14 35C14 35 27 23.75 27 14C27 6.82 21.18 1 14 1Z" fill="#0F766E" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="14" cy="14" r="5" fill="#FFFFFF"/>
      </svg>
    </span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -34],
  });
}

export function GeospatialFootprintSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const osmLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteGroupRef = useRef<L.LayerGroup | null>(null);

  const [layerMode, setLayerMode] = useState<BaseLayerMode>('map');

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [23.5, 81.5],
      zoom: 5,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    });

    const satelliteImagery = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 18,
        attribution: 'Tiles &copy; Esri',
      }
    );

    const satelliteLabels = L.tileLayer(
      'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 18,
        pane: 'overlayPane',
      }
    );

    const satelliteGroup = L.layerGroup([satelliteImagery, satelliteLabels]);

    osmLayer.addTo(map);

    const bounds = L.latLngBounds([]);
    for (const loc of FOOTPRINT_LOCATIONS) {
      const marker = L.marker(loc.coords, {
        icon: createPinIcon(loc.label),
        title: loc.label,
      }).addTo(map);

      marker.bindPopup(
        `<div style="font-family:inherit;font-size:13px;font-weight:600;color:#0f172a;padding:2px 4px;">${loc.label}</div>`,
        { closeButton: true }
      );

      bounds.extend(loc.coords);
    }

    map.fitBounds(bounds, { padding: [52, 52] });

    mapRef.current = map;
    osmLayerRef.current = osmLayer;
    satelliteGroupRef.current = satelliteGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      osmLayerRef.current = null;
      satelliteGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const osm = osmLayerRef.current;
    const sat = satelliteGroupRef.current;
    if (!map || !osm || !sat) return;

    if (layerMode === 'satellite') {
      if (map.hasLayer(osm)) map.removeLayer(osm);
      if (!map.hasLayer(sat)) sat.addTo(map);
    } else {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      if (!map.hasLayer(osm)) osm.addTo(map);
    }
  }, [layerMode]);

  return (
    <section
      id="geospatial-footprint"
      className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16"
    >
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Geospatial Footprint
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="relative isolate z-0 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#111827]">
            <div
              role="group"
              aria-label="Map layer switcher"
              className="absolute top-3 right-3 z-[450] inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 shadow-sm p-0.5 backdrop-blur-sm"
            >
              <button
                type="button"
                onClick={() => setLayerMode('map')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  layerMode === 'map'
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Map
              </button>
              <button
                type="button"
                onClick={() => setLayerMode('satellite')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  layerMode === 'satellite'
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Satellite
              </button>
            </div>

            <div ref={containerRef} className="h-[460px] sm:h-[520px] w-full" />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
