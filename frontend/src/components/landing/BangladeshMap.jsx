"use client";
import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import Container from "@/components/ui/Container";
import SectionHeader from "./SectionHeader";
import { BANGLADESH_REGIONS, img } from "./data";
import { formatPrice } from "@/lib/format";

const BangladeshRealMapCanvas = dynamic(() => import("./BangladeshRealMapCanvas"), {
  ssr: false,
  loading: () => (
    <div className="grid h-80 w-full place-items-center rounded-2xl border border-white/15 bg-primary-dark/70 text-sm text-sand sm:h-100 lg:h-120">
      Loading interactive map of Bangladesh…
    </div>
  ),
});

function normalizeLocation(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function nearestRegion(latitude, longitude) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const distanceTo = (region) => {
    const latitudeDelta = toRadians(region.lat - latitude);
    const longitudeDelta = toRadians(region.lng - longitude);
    const a =
      Math.sin(latitudeDelta / 2) ** 2 +
      Math.cos(toRadians(latitude)) *
        Math.cos(toRadians(region.lat)) *
        Math.sin(longitudeDelta / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  return BANGLADESH_REGIONS.reduce((nearest, region) =>
    distanceTo(region) < distanceTo(nearest) ? region : nearest
  );
}

export default function BangladeshMap({ destinations = [], tours = [] }) {
  const [selectedId, setSelectedId] = useState(BANGLADESH_REGIONS[0].id);
  const [selectedDestinationId, setSelectedDestinationId] = useState(null);
  const [locationSource, setLocationSource] = useState("map");
  const [locationStatus, setLocationStatus] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const locationRequestId = useRef(0);

  const activeRegion = useMemo(
    () => BANGLADESH_REGIONS.find((r) => r.id === selectedId) || BANGLADESH_REGIONS[0],
    [selectedId]
  );

  const selectedDestination = useMemo(
    () => destinations.find((destination) => String(destination.id) === String(selectedDestinationId)),
    [destinations, selectedDestinationId]
  );

  const regionDestination = useMemo(() => {
    const keys = activeRegion.keywords;
    return destinations.find((d) =>
      keys.some((k) => `${d.name} ${d.region || ""} ${d.slug}`.toLowerCase().includes(k))
    );
  }, [activeRegion, destinations]);

  const matchedTours = useMemo(() => {
    if (selectedDestination) {
      const terms = [selectedDestination.name, selectedDestination.slug?.replace(/-/g, " ")]
        .map(normalizeLocation)
        .filter((term) => term.length > 2);

      return tours.filter((tour) => {
        const searchable = normalizeLocation([
          tour.title,
          tour.destination,
          ...(tour.destinations || []),
          tour.summary,
        ].join(" "));
        return terms.some((term) => searchable.includes(term));
      });
    }

    const keys = activeRegion.keywords;
    return tours.filter((tour) =>
      keys.some((keyword) =>
        `${tour.title || ""} ${tour.destination || ""} ${(tour.destinations || []).join(" ")} ${tour.summary || ""}`
          .toLowerCase()
          .includes(keyword)
      )
    );
  }, [activeRegion, selectedDestination, tours]);

  const exploreDestination = selectedDestination || regionDestination;
  const exploreHref = exploreDestination
    ? `/destinations/${exploreDestination.slug}`
    : `/tours?q=${encodeURIComponent(activeRegion.name.split("&")[0].trim())}`;

  const selectMapRegion = (regionId) => {
    locationRequestId.current += 1;
    setIsLocating(false);
    setSelectedDestinationId(null);
    setLocationSource("map");
    setLocationStatus("");
    setSelectedId(regionId);
  };

  const selectDestination = (destinationId) => {
    const destination = destinations.find(
      (item) => String(item.id) === String(destinationId)
    );
    if (!destination) return;

    const destinationText = normalizeLocation(`${destination.name} ${destination.slug}`);
    const region = BANGLADESH_REGIONS.find((item) =>
      item.keywords.some((keyword) =>
        destinationText.includes(normalizeLocation(keyword))
      )
    ) || nearestRegion(destination.lat, destination.lng);

    locationRequestId.current += 1;
    setIsLocating(false);
    setLocationSource("map");
    setLocationStatus("");
    setSelectedId(region.id);
    setSelectedDestinationId(destination.id);
  };

  const useCurrentLocation = () => {
    const requestId = ++locationRequestId.current;
    if (!navigator.geolocation) {
      setLocationStatus("Location access is not available in this browser. Choose a region on the map.");
      return;
    }

    setIsLocating(true);
    setLocationStatus("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (requestId !== locationRequestId.current) return;
        setIsLocating(false);
        const { latitude, longitude } = coords;
        const isInBangladesh =
          latitude >= 20.5 && latitude <= 26.7 && longitude >= 88 && longitude <= 92.8;

        if (!isInBangladesh) {
          setLocationSource("map");
          setSelectedDestinationId(null);
          setLocationStatus("Your location is outside our Bangladesh regions. Choose a region on the map.");
          return;
        }

        const nearbyRegion = nearestRegion(latitude, longitude);
        setSelectedDestinationId(null);
        setSelectedId(nearbyRegion.id);
        setLocationSource("gps");
        setLocationStatus(`Showing tours near your location: ${nearbyRegion.name}.`);
      },
      (error) => {
        if (requestId !== locationRequestId.current) return;
        setIsLocating(false);
        const message = error.code === 1
          ? "Location permission was denied. Choose a region on the map instead."
          : error.code === 3
            ? "Location lookup timed out. Try again or choose a region on the map."
            : "Your location could not be determined. Choose a region on the map.";
        setLocationSource("map");
        setLocationStatus(message);
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 }
    );
  };

  return (
    <section className="relative overflow-hidden bg-background py-20 sm:py-24" id="explore-map">
      <Container>
        <SectionHeader
          eyebrow="Interactive Expedition Map"
          title="Explore Bangladesh by region"
          subtitle="Live destination pins and tour counts update from published data. Choose a pin or use your location to find tours nearby."
        />

        <div className="grid items-stretch gap-6 lg:grid-cols-[1.15fr_0.95fr] lg:gap-8">
          <div className="flex flex-col justify-between rounded-3xl border border-border bg-primary-dark p-4 text-white shadow-2xl sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-sand/85">
              <span className="font-semibold uppercase tracking-widest text-gold">
                Live Map · {(selectedDestination?.lat ?? activeRegion.lat).toFixed(2)}°N,{" "}
                {(selectedDestination?.lng ?? activeRegion.lng).toFixed(2)}°E
              </span>
              <button
                type="button"
                onClick={locationSource === "gps"
                  ? () => {
                      locationRequestId.current += 1;
                      setIsLocating(false);
                      setLocationSource("map");
                      setLocationStatus("Choose a region on the map to browse tours.");
                    }
                  : useCurrentLocation}
                disabled={isLocating}
                className="rounded-full border border-white/25 px-3 py-1.5 font-semibold text-white transition hover:border-gold hover:text-gold disabled:cursor-wait disabled:opacity-60"
              >
                {isLocating
                  ? "Finding location…"
                  : locationSource === "gps"
                    ? "Choose on map"
                    : "Use my location"}
              </button>
            </div>

            <BangladeshRealMapCanvas
              selectedId={selectedId}
              selectedDestinationId={selectedDestinationId}
              destinations={destinations}
              onSelect={selectMapRegion}
              onSelectDestination={selectDestination}
            />

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible scrollbar-none [&::-webkit-scrollbar]:hidden">
              {BANGLADESH_REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectMapRegion(r.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    r.id === activeRegion.id
                      ? "bg-gold font-semibold text-primary-dark shadow-md"
                      : "bg-white/10 text-white/85 hover:bg-white/20"
                  }`}
                >
                  {r.shortName}
                </button>
              ))}
            </div>
            {locationStatus && (
              <p aria-live="polite" className="mt-3 px-1 text-xs text-sand/85">
                {locationStatus}
              </p>
            )}
            <p className="mt-2 px-1 text-[11px] text-sand/65">
              Your coordinates are used only in this browser to choose a nearby region.
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
            key={selectedDestination ? `destination-${selectedDestination.id}` : activeRegion.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-xl"
            >
              <div className="relative h-48 w-full shrink-0 sm:h-56">
                <Image
                  src={selectedDestination?.image || regionDestination?.image || img(activeRegion.photoIndex, 1200)}
                  alt={selectedDestination?.name || activeRegion.name}
                  fill
                  sizes="(min-width:1024px) 45vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white sm:bottom-5 sm:left-6 sm:right-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                    Best season: {activeRegion.bestSeason}
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold sm:text-3xl">
                    {selectedDestination?.name || activeRegion.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-white/85 sm:text-sm">
                    {selectedDestination?.summary || activeRegion.tagline}
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
                <div>
                  <div className="rounded-2xl bg-background px-4 py-3 text-xs text-primary">
                    <strong>Getting there:</strong> {activeRegion.travelFromDhaka}
                  </div>

                  <ul className="mt-4 space-y-2 text-sm text-muted">
                    {activeRegion.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="font-bold text-terracotta">✦</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Published Tours in {selectedDestination?.name || activeRegion.shortName}
                    </p>
                    {matchedTours.length > 0 ? (
                      <div className="mt-2.5 space-y-2">
                        {matchedTours.slice(0, 3).map((tour) => (
                          <Link
                            key={tour.slug}
                            href={`/tours/${tour.slug}`}
                            className="flex items-center justify-between gap-2 rounded-2xl border border-border px-4 py-2.5 text-sm transition hover:border-accent hover:bg-background/60"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-primary">{tour.title}</p>
                              <p className="text-xs text-muted">
                                {tour.days} {tour.days === 1 ? "day" : "days"}
                              </p>
                            </div>
                            {tour.price != null && (
                              <span className="shrink-0 font-semibold text-terracotta">
                                {formatPrice(tour.price, tour.currency || "BDT")} →
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2.5 rounded-2xl bg-background px-4 py-3 text-sm text-muted">
                        No published tours currently match this region. Try another location or browse all tours.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={exploreHref} className="btn-gold rounded-full px-6 py-3 text-sm font-semibold">
                    Explore {activeRegion.shortName}
                  </Link>
                  <Link
                    href="/tours"
                    className="rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                  >
                    All Tours
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
}