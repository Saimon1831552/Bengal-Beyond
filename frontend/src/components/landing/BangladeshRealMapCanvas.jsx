"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { BANGLADESH_CENTER, BANGLADESH_REGIONS } from "./data";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function buildPinIcon(isActive, label, tourCount, isDestination = false) {
  const displayLabel = String(label).length > 24 ? `${String(label).slice(0, 23)}…` : label;
  const safeLabel = escapeHtml(displayLabel);
  const safeCount = Number.isFinite(Number(tourCount)) ? Math.max(0, Number(tourCount)) : null;
  const background = isActive ? "#E8A93C" : isDestination ? "#D97724" : "#123D32";
  const foreground = isActive ? "#082B21" : "#ffffff";

  return L.divIcon({
    className: "bb-map-pin",
    iconSize: [190, 44],
    iconAnchor: [16, 16],
    html: `
      <div style="display:flex;align-items:center;gap:8px;cursor:pointer;transform:translateZ(0);">
        <span style="position:relative;display:grid;place-items:center;width:30px;height:30px;">
          ${
            isActive
              ? '<span style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(232,169,60,0.45);animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>'
              : ""
          }
          <span style="position:relative;display:grid;place-items:center;width:${isActive ? 24 : 18}px;height:${isActive ? 24 : 18}px;border-radius:9999px;background:${background};border:2.5px solid #ffffff;box-shadow:0 4px 14px rgba(0,0,0,0.45);transition:all .25s ease;">
            <span style="width:6px;height:6px;border-radius:9999px;background:${isActive ? "#082B21" : "#E8A93C"};"></span>
          </span>
        </span>
        <span style="white-space:nowrap;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:700;letter-spacing:0.02em;background:${isActive ? "#E8A93C" : isDestination ? "#7C2D12" : "rgba(8,43,33,0.9)"};color:${foreground};border:1px solid ${isActive ? "#ffffff" : "rgba(232,169,60,0.4)"};box-shadow:0 4px 12px rgba(0,0,0,0.35);">
          ${safeLabel}${isDestination && safeCount !== null ? ` · ${safeCount} tours` : ""}
        </span>
      </div>
    `,
  });
}

function hasCoordinates(destination) {
  return Number.isFinite(Number(destination.lat)) &&
    Number.isFinite(Number(destination.lng)) &&
    Number(destination.lat) >= 20.5 &&
    Number(destination.lat) <= 26.7 &&
    Number(destination.lng) >= 88 &&
    Number(destination.lng) <= 92.8;
}

function regionHasDestination(region, destinations) {
  return destinations.some((destination) => {
    const searchable = `${destination.name || ""} ${destination.slug || ""} ${destination.region || ""}`
      .toLowerCase();
    return region.keywords.some((keyword) => searchable.includes(keyword));
  });
}

export default function BangladeshRealMapCanvas({
  selectedId,
  selectedDestinationId,
  destinations = [],
  onSelect,
  onSelectDestination,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());
  const destinationMarkersRef = useRef(new Map());
  const onSelectRef = useRef(onSelect);
  const onSelectDestinationRef = useRef(onSelectDestination);

  useEffect(() => {
    onSelectRef.current = onSelect;
    onSelectDestinationRef.current = onSelectDestination;
  }, [onSelect, onSelectDestination]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const regionMarkers = markersRef.current;
    const destinationMarkers = destinationMarkersRef.current;
    const map = L.map(containerRef.current, {
      center: BANGLADESH_CENTER,
      zoom: 7,
      minZoom: 6,
      maxZoom: 13,
      scrollWheelZoom: false,
      zoomControl: false,
    });

    L.control.zoom({ position: "topright" }).addTo(map);

const cartoKey = (process.env.NEXT_PUBLIC_CARTO_API_KEY || "").trim();
    const tileUrl = cartoKey
      ? `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`
      : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

    L.tileLayer(tileUrl, {
      attribution: cartoKey
        ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      subdomains: cartoKey ? "abcd" : "abc",
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      regionMarkers.clear();
      destinationMarkers.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => map.removeLayer(marker));
    destinationMarkersRef.current.forEach((marker) => map.removeLayer(marker));
    markersRef.current.clear();
    destinationMarkersRef.current.clear();

    const mappedDestinations = destinations.filter(hasCoordinates);
    const fallbackRegions = BANGLADESH_REGIONS.filter(
      (region) => !regionHasDestination(region, mappedDestinations),
    );

    fallbackRegions.forEach((region) => {
      const marker = L.marker([region.lat, region.lng], {
        icon: buildPinIcon(region.id === selectedId, region.shortName),
        title: region.name,
      }).addTo(map);
      marker.on("click", () => onSelectRef.current?.(region.id));
      markersRef.current.set(region.id, marker);
    });

    mappedDestinations.forEach((destination) => {
      const marker = L.marker([Number(destination.lat), Number(destination.lng)], {
        icon: buildPinIcon(
          String(destination.id) === String(selectedDestinationId),
          destination.name,
          destination.tourCount,
          true,
        ),
        title: destination.name,
      }).addTo(map);
      marker.on("click", () => onSelectDestinationRef.current?.(destination.id));
      destinationMarkersRef.current.set(String(destination.id), marker);
    });
  }, [destinations, selectedId, selectedDestinationId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const selectedDestination = destinations.find(
      (destination) => String(destination.id) === String(selectedDestinationId),
    );
    if (selectedDestination && hasCoordinates(selectedDestination)) {
      map.flyTo(
        [Number(selectedDestination.lat), Number(selectedDestination.lng)],
        Math.max(map.getZoom(), 10),
        { duration: 1.1, easeLinearity: 0.25 },
      );
      return;
    }

    const target = BANGLADESH_REGIONS.find((region) => region.id === selectedId);
    if (target) {
      map.flyTo([target.lat, target.lng], target.zoom || 8, {
        duration: 1.1,
        easeLinearity: 0.25,
      });
    }
  }, [destinations, selectedId, selectedDestinationId]);

  const resetOverview = () => {
    mapRef.current?.flyTo(BANGLADESH_CENTER, 7, { duration: 0.9 });
  };

  return (
    <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-white/15 sm:h-104 lg:h-120">
      <div ref={containerRef} className="z-0 h-full w-full" />
      <button
        type="button"
        onClick={resetOverview}
        className="absolute bottom-3 left-3 z-400 rounded-full bg-primary-dark/90 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-primary-dark"
      >
        ⌖ Full Bangladesh View
      </button>
    </div>
  );
}