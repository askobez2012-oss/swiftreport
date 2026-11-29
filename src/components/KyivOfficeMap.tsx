import { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Crosshair, MapPin } from 'lucide-react';

interface KyivOfficeMapProps {
  officeName: string;
  officeAddress: string;
  officePhone: string;
  officeEmail: string;
}

interface LatLngPoint {
  lat: number;
  lng: number;
}

interface ResolvedPlace {
  location: LatLngPoint;
  formattedAddress: string;
}

const KYIV_SEARCH_QUERY = 'вулиця Велика Васильківська, 72, Київ, Україна';

function OfficeMapInner({
  officeName,
  officeAddress,
  officePhone,
  officeEmail,
}: KyivOfficeMapProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlace | null>(null);
  const [hasFocused, setHasFocused] = useState(false);

  useEffect(() => {
    if (!placesLib) {
      return;
    }

    let cancelled = false;

    const lookupOfficeLocation = async () => {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: KYIV_SEARCH_QUERY,
          fields: ['id', 'displayName', 'formattedAddress', 'location'],
          language: 'uk',
          region: 'UA',
        });

        const first = places?.[0];
        if (!cancelled && first?.location) {
          const coords: LatLngPoint = {
            lat: first.location.lat(),
            lng: first.location.lng(),
          };
          setResolvedPlace({
            location: coords,
            formattedAddress: first.formattedAddress || officeAddress,
          });
          if (map) {
            map.panTo(coords);
            map.setZoom(16);
            setHasFocused(true);
          }
        }
      } catch (err) {
        const errText = err instanceof Error ? err.message : String(err);
        if (
          errText.includes('RESOURCE_EXHAUSTED') ||
          errText.includes('OVER_QUERY_LIMIT') ||
          errText.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }
    };

    void lookupOfficeLocation();

    return () => {
      cancelled = true;
    };
  }, [placesLib, map, officeAddress]);

  useEffect(() => {
    if (map && resolvedPlace && !hasFocused) {
      map.panTo(resolvedPlace.location);
      map.setZoom(16);
      setHasFocused(true);
    }
  }, [map, resolvedPlace, hasFocused]);

  const handleRecenter = useCallback(() => {
    if (map && resolvedPlace) {
      map.panTo(resolvedPlace.location);
      map.setZoom(16);
      setInfoOpen(true);
    }
  }, [map, resolvedPlace]);

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="flex h-[360px] w-full flex-col items-center justify-center gap-3 bg-[#111318] p-6 text-center">
        <MapPin className="h-6 w-6 text-amber-300" aria-hidden="true" />
        <p className="text-sm font-medium text-[#E5E7EB]">{officeAddress}</p>
        <p className="text-xs text-[#9CA3AF]">
          Не вдалося завантажити інтерактивну карту. Перевірте підключення або ліміт ключа Google
          Maps.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[360px] w-full lg:h-full lg:min-h-[380px]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        colorScheme="DARK"
        defaultCenter={{ lat: 50.4501, lng: 30.5234 }}
        defaultZoom={12}
        gestureHandling="cooperative"
        streetViewControl={false}
        mapTypeControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {resolvedPlace && (
          <AdvancedMarker
            ref={markerRef}
            position={resolvedPlace.location}
            title={officeName}
            onClick={() => setInfoOpen((prev) => !prev)}
          >
            <Pin background="#F59E0B" borderColor="#92400E" glyphColor="#090A0D" />
          </AdvancedMarker>
        )}

        {infoOpen && marker && resolvedPlace && (
          <InfoWindow
            anchor={marker}
            maxWidth={260}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="space-y-1 p-1 text-slate-900">
              <p className="text-xs font-bold text-slate-950">{officeName}</p>
              <p className="text-xs leading-snug text-slate-700">{officeAddress}</p>
              <p className="text-xs text-slate-600">{officePhone}</p>
              <p className="text-xs text-slate-600">{officeEmail}</p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {resolvedPlace && (
        <button
          type="button"
          onClick={handleRecenter}
          className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#090A0D]/90 px-3 py-2 text-xs font-medium text-[#F4F5F7] backdrop-blur-sm transition-colors hover:border-amber-400 hover:text-amber-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
          <span>На офіс</span>
        </button>
      )}
    </div>
  );
}

export function KyivOfficeMap(props: KyivOfficeMapProps) {
  const [apiKey, setApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [configLoaded, setConfigLoaded] = useState<boolean>(
    Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY)
  );

  useEffect(() => {
    if (apiKey) {
      return;
    }

    let cancelled = false;
    fetch('/api/maps-config')
      .then((res) => (res.ok ? res.json() : { apiKey: '' }))
      .then((data: { apiKey?: string }) => {
        if (!cancelled) {
          setApiKey(data.apiKey || '');
          setConfigLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConfigLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  if (!configLoaded) {
    return (
      <div className="flex h-[360px] w-full items-center justify-center bg-[#111318] text-xs text-[#9CA3AF]">
        Завантаження карти офісу у Києві...
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div className="flex h-[360px] w-full flex-col items-center justify-center gap-3 bg-[#111318] p-6 text-center">
        <MapPin className="h-6 w-6 text-amber-300" aria-hidden="true" />
        <p className="text-sm font-medium text-[#E5E7EB]">{props.officeAddress}</p>
        <p className="max-w-sm text-xs leading-relaxed text-[#9CA3AF]">
          Ключ Google Maps API ще не налаштований у середовищі. Відкрийте адресу безпосередньо в
          Google Maps за посиланням поруч.
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker', 'places']}
      language="uk"
      region="UA"
    >
      <OfficeMapInner {...props} />
    </APIProvider>
  );
}
