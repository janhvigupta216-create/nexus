import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
} from 'react-leaflet';
import { Globe2, Info, ShieldAlert } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { SeverityBadge, StatusBadge } from '@/components/ui/Badge';
import { PROTECTED_ASSETS } from '@/data/mockDatasets';
import { useNexusStore } from '@/store/useNexusStore';
import { GeoThreatEvent, Severity } from '@/types/nexus';

const SEVERITY_HEX: Record<Severity, string> = {
  critical: '#FF4545',
  high: '#FF9F43',
  medium: '#FFD166',
  low: '#57C785',
};

export const ThreatMapPage: React.FC = () => {
  const navigate = useNavigate();
  const geoThreats = useNexusStore((s) => s.geoThreats);

  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [showVectors, setShowVectors] = useState(true);

  const filteredGeoThreats = useMemo(
    () =>
      geoThreats.filter((g) => {
        if (severityFilter !== 'all' && g.severity !== severityFilter) return false;
        if (selectedCountry !== 'all' && g.sourceCountry !== selectedCountry)
          return false;
        return true;
      }),
    [geoThreats, severityFilter, selectedCountry]
  );

  const countryStats = useMemo(() => {
    const map = new Map<
      string,
      { country: string; code: string; count: number; packets: number }
    >();
    geoThreats.forEach((g) => {
      const existing = map.get(g.sourceCountry);
      if (existing) {
        existing.count += 1;
        existing.packets += g.packets;
      } else {
        map.set(g.sourceCountry, {
          country: g.sourceCountry,
          code: g.sourceCountryCode,
          count: 1,
          packets: g.packets,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [geoThreats]);

  const totalPackets = useMemo(
    () => filteredGeoThreats.reduce((acc, g) => acc + g.packets, 0),
    [filteredGeoThreats]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Threat Map"
        description="Geospatial telemetry of simulated origin-to-asset attack vectors."
        badge="SIMULATED GEO VECTORS"
      />

      {/* Explicit Simulation Notice */}
      <div className="flex items-start gap-3 p-3.5 rounded-lg bg-nexus-card border border-nexus-green/30 text-xs">
        <Info className="w-4 h-4 text-nexus-green shrink-0 mt-0.5" />
        <p className="text-nexus-muted">
          <span className="font-semibold text-nexus-text">
            Simulated Geospatial Telemetry:
          </span>{' '}
          All origin coordinates, attack paths, and target enterprise nodes displayed on
          this map represent local simulated SOC data. Map base tiles provided by
          OpenStreetMap / CARTO Dark Matter.
        </p>
      </div>

      {/* Map Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <span className="text-xs text-nexus-muted">Visible Vectors</span>
          <p className="text-2xl font-bold font-mono text-nexus-text mt-1">
            {filteredGeoThreats.length}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Origin Countries</span>
          <p className="text-2xl font-bold font-mono text-nexus-green mt-1">
            {countryStats.length}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Critical Vectors</span>
          <p className="text-2xl font-bold font-mono text-nexus-critical mt-1">
            {filteredGeoThreats.filter((g) => g.severity === 'critical').length}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Simulated Packets</span>
          <p className="text-2xl font-bold font-mono text-nexus-text mt-1">
            {totalPackets.toLocaleString()}
          </p>
        </Card>
      </div>

      {/* Filter Controls */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-nexus-muted mr-1">Severity:</span>
            {(['all', 'critical', 'high', 'medium', 'low'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded text-xs capitalize border transition-colors ${
                  severityFilter === sev
                    ? 'bg-nexus-green text-black border-nexus-green font-semibold'
                    : 'bg-nexus-secondary border-nexus-border text-nexus-muted hover:text-nexus-text'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              aria-label="Filter threat map by origin country"
              className="px-3 py-1.5 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
            >
              <option value="all">All Countries</option>
              {countryStats.map((c) => (
                <option key={c.country} value={c.country}>
                  {c.country} ({c.count})
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 text-xs text-nexus-muted cursor-pointer">
              <input
                type="checkbox"
                checked={showVectors}
                onChange={(e) => setShowVectors(e.target.checked)}
                className="accent-[#A3FF12]"
              />
              Show Attack Arcs
            </label>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Interactive Leaflet Map */}
        <Card
          className="lg:col-span-8"
          title="Simulated Attack Vector Map"
          subtitle="Click any source (colored) or protected destination (#A3FF12) node for details"
        >
          <div className="h-[440px] sm:h-[500px] w-full rounded-lg overflow-hidden border border-nexus-border relative z-0">
            <MapContainer
              center={[26, 12]}
              zoom={2}
              minZoom={2}
              maxZoom={8}
              scrollWheelZoom
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />

              {/* Protected Enterprise Destination Assets */}
              {PROTECTED_ASSETS.map((asset) => (
                <CircleMarker
                  key={asset.name}
                  center={[asset.lat, asset.lng]}
                  radius={7}
                  pathOptions={{
                    color: '#A3FF12',
                    fillColor: '#A3FF12',
                    fillOpacity: 0.75,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div className="text-xs space-y-1 min-w-[180px]">
                      <div className="font-bold text-[#A3FF12]">
                        Protected Asset: {asset.name}
                      </div>
                      <div>
                        Location: {asset.city}, {asset.country}
                      </div>
                      <div className="font-mono">Internal IP: {asset.ip}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

              {/* Simulated Threat Vector Lines & Origin Markers */}
              {filteredGeoThreats.map((threat: GeoThreatEvent) => {
                const color = SEVERITY_HEX[threat.severity];
                return (
                  <React.Fragment key={threat.id}>
                    {showVectors && (
                      <Polyline
                        positions={[
                          [threat.sourceLat, threat.sourceLng],
                          [threat.destLat, threat.destLng],
                        ]}
                        pathOptions={{
                          color,
                          weight: threat.severity === 'critical' ? 2 : 1.3,
                          opacity: 0.65,
                          dashArray: '5 5',
                        }}
                      />
                    )}
                    <CircleMarker
                      center={[threat.sourceLat, threat.sourceLng]}
                      radius={threat.severity === 'critical' ? 8 : 6}
                      pathOptions={{
                        color,
                        fillColor: color,
                        fillOpacity: 0.65,
                        weight: 1.5,
                      }}
                    >
                      <Popup>
                        <div className="text-xs space-y-2 min-w-[210px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-white">
                              {threat.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <SeverityBadge severity={threat.severity} />
                            <StatusBadge status={threat.status} />
                          </div>
                          <div className="space-y-0.5 text-[#89948B]">
                            <div>
                              Origin:{' '}
                              <span className="text-white">
                                {threat.sourceCity}, {threat.sourceCountry}
                              </span>
                            </div>
                            <div>
                              Source IP:{' '}
                              <span className="font-mono text-white">
                                {threat.sourceIp}
                              </span>
                            </div>
                            <div>
                              Target:{' '}
                              <span className="text-[#A3FF12]">
                                {threat.destAsset} ({threat.destCity})
                              </span>
                            </div>
                            <div>
                              Packets:{' '}
                              <span className="font-mono text-white">
                                {threat.packets.toLocaleString()} (Simulated)
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/ip-intelligence?ip=${encodeURIComponent(
                                  threat.sourceIp
                                )}`
                              )
                            }
                            className="w-full py-1.5 px-2 rounded bg-[#A3FF12] text-black font-semibold text-[11px]"
                          >
                            Investigate Origin IP
                          </button>
                        </div>
                      </Popup>
                    </CircleMarker>
                  </React.Fragment>
                );
              })}
            </MapContainer>
          </div>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-[11px] text-nexus-muted">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-nexus-green" />
              Protected Asset
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-nexus-critical" />
              Critical Origin
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-nexus-high" />
              High Origin
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-nexus-medium" />
              Medium Origin
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-nexus-low" />
              Low Origin
            </span>
          </div>
        </Card>

        {/* Country Intelligence Breakdown */}
        <Card
          className="lg:col-span-4"
          title="Origin Country Summary"
          subtitle="Click a country to filter map vectors"
        >
          <div className="space-y-2.5 max-h-[470px] overflow-y-auto pr-1">
            {countryStats.map((c) => {
              const active = selectedCountry === c.country;
              return (
                <button
                  key={c.country}
                  type="button"
                  onClick={() =>
                    setSelectedCountry((prev) =>
                      prev === c.country ? 'all' : c.country
                    )
                  }
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    active
                      ? 'bg-nexus-green/12 border-nexus-green/45'
                      : 'bg-nexus-secondary border-nexus-border hover:border-nexus-green/35'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-nexus-text">
                      <Globe2 className="w-3.5 h-3.5 text-nexus-green" />
                      {c.country}
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-nexus-bg border border-nexus-border text-nexus-green">
                      {c.code}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-nexus-muted mt-1.5">
                    <span className="flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      {c.count} events
                    </span>
                    <span>{c.packets.toLocaleString()} pkts</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};
