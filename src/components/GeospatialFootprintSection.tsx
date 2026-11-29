import { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';

interface FootprintQuery {
  id: string;
  label: string;
  queries: string[];
}

interface ResolvedFootprintLocation {
  id: string;
  label: string;
  position: { lat: number; lng: number };
}

const FOOTPRINT_LOCATIONS: FootprintQuery[] = [
  {
    id: 'jalpaiguri-coochbehar',
    label: 'Jalpaiguri-Cooch Behar Region (Lower Teesta River)',
    queries: [
      'Teesta River Mekhliganj Cooch Behar West Bengal India',
      'Teesta River Haldibari West Bengal India',
      'Teesta River Jalpaiguri West Bengal India',
    ],
  },
  {
    id: 'sikkim-shako-tso',
    label: 'Sikkim (Shako Tso Lake)',
    queries: ['Shako Tso Lake Sikkim India', 'Shako Chho Sikkim India', 'North Sikkim India'],
  },
  {
    id: 'uttarakhand',
    label: 'Uttarakhand',
    queries: ['Uttarakhand India'],
  },
  {
    id: 'sindhudurg-maharashtra',
    label: 'Sindhudurg, Maharashtra',
    queries: ['Sindhudurg Maharashtra India'],
  },
];

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('429') ||
    msg.includes('Quota')
  );
}

function LocationMarker({
  location,
  isSelected,
  onSelect,
  onClose,
}: {
  location: ResolvedFootprintLocation;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={location.position}
        title={location.label}
        onClick={onSelect}
      >
        <Pin background="#0f766e" borderColor="#115e59" glyphColor="#ffffff" scale={1.1} />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="px-1 py-0.5 text-sm font-semibold text-slate-900">
            {location.label}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function FootprintMapContent() {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const coreLib = useMapsLibrary('core');
  const status = useApiLoadingStatus();

  const [locations, setLocations] = useState<ResolvedFootprintLocation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string>('');

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      setMapError('Unable to load Google Maps right now.');
    } else if (status === APILoadingStatus.FAILED) {
      setMapError('Unable to load Google Maps right now.');
    }
  }, [status]);

  useEffect(() => {
    if (!placesLib || !coreLib || !map) return;

    let cancelled = false;

    async function resolveFootprintLocations() {
      const resolved: ResolvedFootprintLocation[] = [];

      for (const item of FOOTPRINT_LOCATIONS) {
        for (const textQuery of item.queries) {
          try {
            const { places } = await placesLib!.Place.searchByText({
              textQuery,
              fields: ['displayName', 'location'],
              maxResultCount: 1,
              region: 'IN',
            });

            const match = places?.[0];
            if (match?.location) {
              resolved.push({
                id: item.id,
                label: item.label,
                position: {
                  lat: match.location.lat(),
                  lng: match.location.lng(),
                },
              });
              break;
            }
          } catch (err) {
            if (isQuotaError(err)) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
              return;
            }
          }
        }
      }

      if (cancelled || resolved.length === 0) return;

      setLocations(resolved);

      const bounds = new coreLib!.LatLngBounds();
      for (const loc of resolved) {
        bounds.extend(loc.position);
      }
      map!.fitBounds(bounds, { top: 56, right: 56, bottom: 56, left: 56 });
    }

    void resolveFootprintLocations();

    return () => {
      cancelled = true;
    };
  }, [placesLib, coreLib, map]);

  const handleMapClick = useCallback(() => {
    setSelectedId(null);
  }, []);

  if (mapError) {
    return (
      <div className="h-[460px] sm:h-[520px] w-full flex items-center justify-center bg-slate-100 dark:bg-[#111827] text-sm text-slate-600 dark:text-slate-300 px-4 text-center">
        {mapError}
      </div>
    );
  }

  return (
    <div className="h-[460px] sm:h-[520px] w-full">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={{ lat: 23.0, lng: 80.0 }}
        defaultZoom={4}
        gestureHandling="cooperative"
        mapTypeControl={true}
        streetViewControl={false}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        onClick={handleMapClick}
        className="w-full h-full"
      >
        {locations.map((loc) => (
          <LocationMarker
            key={loc.id}
            location={loc}
            isSelected={selectedId === loc.id}
            onSelect={() => setSelectedId(loc.id)}
            onClose={() => setSelectedId(null)}
          />
        ))}
      </GoogleMap>
    </div>
  );
}

export function GeospatialFootprintSection() {
  const buildTimeKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';
  const [apiKey, setApiKey] = useState<string>(buildTimeKey);
  const [checkedServerConfig, setCheckedServerConfig] = useState<boolean>(Boolean(buildTimeKey));

  useEffect(() => {
    if (buildTimeKey) return;
    let active = true;

    fetch('/api/maps-config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { apiKey?: string } | null) => {
        if (!active) return;
        if (data?.apiKey) {
          setApiKey(data.apiKey.trim());
        }
      })
      .catch(() => {
        // Ignore when hosted statically without Express server
      })
      .finally(() => {
        if (active) setCheckedServerConfig(true);
      });

    return () => {
      active = false;
    };
  }, [buildTimeKey]);

  return (
    <section
      id="geospatial-footprint"
      className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16"
    >
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Geospatial Footprint
        </h2>

        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          {apiKey ? (
            <APIProvider
              apiKey={apiKey}
              language="en"
              region="IN"
              libraries={['places', 'marker', 'core']}
            >
              <FootprintMapContent />
            </APIProvider>
          ) : checkedServerConfig ? (
            <div className="h-[460px] sm:h-[520px] w-full flex items-center justify-center bg-slate-100 dark:bg-[#111827] text-sm text-slate-600 dark:text-slate-300 px-4 text-center">
              Google Maps API key not configured.
            </div>
          ) : (
            <div className="h-[460px] sm:h-[520px] w-full bg-slate-100 dark:bg-[#111827]" />
          )}
        </div>
      </div>
    </section>
  );
}
