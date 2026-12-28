import { useTranslation } from "react-i18next";
import { useState, useEffect, useMemo, useCallback, Fragment } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import { Box, CircularProgress, IconButton, Paper, Typography, useMediaQuery } from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import RemoveRounded from "@mui/icons-material/RemoveRounded";
import CenterFocusStrongRounded from "@mui/icons-material/CenterFocusStrongRounded";
import "leaflet/dist/leaflet.css";
import { useLeadsStore } from "../../app/store/leads/leads-store";
import L from "leaflet";
import Echo from "laravel-echo";
import Pusher from "pusher-js";
import polyline from "@mapbox/polyline";
import { api, isStaging } from "../../app/client";
import { getLeadPolylineRecords } from "../../shared/api/routing";
import { normalizeLeadPolylines } from "../../shared/lib/lead-polylines";
import { getLeadTrackingNoticeKey, loadLeadTracking } from "../../shared/lib/lead-tracking";
import { NEW_LEAD_STATUS } from "../../shared/const/tenders";
import LeadTrackingNotice from "../../shared/ui/lead-tracking-notice";
import "./marker.style.css";
import { createDriverIcon } from "../../shared/ui/driver-marker-icon";
import DriverPositionPopup from "../../shared/ui/driver-position-popup";
import { getLeadMapStatusColor } from "../../shared/const/lead-map-statuses";
import RenderStatus from "../../shared/ui/render-status";

window.Pusher = Pusher;

const createMarkerIcon = (label, subLabel, color) => {
  return L.divIcon({
    className: "custom-marker-wrapper",
    html: `
      <div class="map-marker" style="--map-marker-color: ${color}">
        <div class="map-marker__circle">
          <div class="map-marker__content">
            ${label}

            ${
              subLabel
                ? `<div class="map-marker__sub-content">${subLabel}</div>`
                : ""
            }
          </div>
        </div>
      </div>
    `,
    iconSize: [34, 48],
    iconAnchor: [17, 48],
  });
};

const getLocationLatitude = (location) => {
  return location?.lat ?? location?.latitude;
};

const getLocationLongitude = (location) => {
  return location?.lon ?? location?.lng ?? location?.longitude;
};

const getLocationPoint = (location) => {
  const lat = getLocationLatitude(location);
  const lng = getLocationLongitude(location);
  if ([lat, lng].some((value) => value == null || String(value).trim() === "")) {
    return null;
  }
  const point = [Number(lat), Number(lng)];
  return point.every(Number.isFinite) &&
    Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180
    ? point
    : null;
};

const getLocationAddress = (location) => {
  return location?.address || "";
};

const formatDistance = (distance, t) => {
  if (!Number.isFinite(Number(distance))) {
    return "—";
  }

  return `${Math.round(Number(distance) / 1000)} ${t("dashboard.kilometers")}`;
};

const formatDuration = (duration, t) => {
  if (!Number.isFinite(Number(duration))) {
    return "—";
  }

  return `${Math.round(Number(duration) / 60)} ${t("dashboard.minutes")}`;
};

const MapTooltip = ({ route }) => {
  const { t } = useTranslation();

  return (
    <Tooltip sticky>
      <RenderStatus status={route.lead.status} />
      <Box sx={{ maxWidth: 350, width: 200 }}>
        <Box
          sx={{ mb: 0.75, display: "flex", flexDirection: "column", gap: 1 }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 600,
            }}
          >
            {t("dashboard.origin")}:
          </Typography>{" "}
          <Typography
            sx={{
              fontSize: "0.75rem",
            }}
          >
            {route.from || t("dashboard.address_not_specified")}
          </Typography>
        </Box>

        <Box
          sx={{ mb: 0.75, display: "flex", flexDirection: "column", gap: 1 }}
        >
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 600,
            }}
          >
            {t("dashboard.destination")}:
          </Typography>{" "}
          <Typography
            sx={{
              fontSize: "0.75rem",
            }}
          >
            {route.to || t("dashboard.address_not_specified")}
          </Typography>
        </Box>

        <Typography sx={{ fontSize: "0.75rem" }}>
          {t("dashboard.distance")}: {formatDistance(route.distance, t)}
        </Typography>

        <Typography sx={{ fontSize: "0.75rem" }}>
          {t("dashboard.duration")}: {formatDuration(route.duration, t)}
        </Typography>
      </Box>
    </Tooltip>
  );
};

const MapViewport = ({ route, routes, onSelectLead }) => {
  const { t } = useTranslation();
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  const bindControls = useCallback((element) => {
    if (!element) return;
    L.DomEvent.disableClickPropagation(element);
    L.DomEvent.disableScrollPropagation(element);
  }, []);
  const allBounds = useMemo(
    () => L.latLngBounds(routes.flatMap((item) => item.coordinates)),
    [routes],
  );
  const selectedBounds = useMemo(
    () => route ? L.latLngBounds(route.coordinates) : allBounds,
    [route, allBounds],
  );

  const fitBounds = useCallback((bounds) => {
    if (!bounds.isValid()) return;
    map.stop();
    map.fitBounds(bounds, { paddingTopLeft: [36, 36], paddingBottomRight: [84, 36], maxZoom: 13, animate: false });
  }, [map]);

  useEffect(() => {
    fitBounds(selectedBounds);
  }, [fitBounds, selectedBounds]);

  useEffect(() => {
    let frame;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        map.invalidateSize({ pan: false });
        fitBounds(selectedBounds);
      });
    });
    observer.observe(map.getContainer());
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [map, fitBounds, selectedBounds]);

  useEffect(() => {
    const updateZoom = () => setZoom(map.getZoom());
    map.on("zoomend", updateZoom);
    return () => map.off("zoomend", updateZoom);
  }, [map]);

  return (
    <Paper
      ref={bindControls}
      elevation={0}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      sx={{
        position: "absolute", right: 12, top: 12, zIndex: 800,
        display: "flex", flexDirection: "column", p: 0.5, borderRadius: 3,
        border: "1px solid", borderColor: "divider", boxShadow: "0 4px 20px rgba(22, 36, 62, 0.12)",
        "& .MuiIconButton-root": { width: 44, height: 44, borderRadius: 2, color: "font_color.heading" },
      }}
    >
      <IconButton aria-label={t("dashboard.zoom_in")} disabled={zoom >= map.getMaxZoom()} onClick={() => map.zoomIn()}><AddRounded /></IconButton>
      <IconButton aria-label={t("dashboard.zoom_out")} disabled={zoom <= map.getMinZoom()} onClick={() => map.zoomOut()}><RemoveRounded /></IconButton>
      <Box sx={{ borderTop: "1px solid", borderColor: "divider", my: 0.5 }} />
      <IconButton aria-label={t("dashboard.fit_all_routes")} disabled={!allBounds.isValid()} onClick={() => { onSelectLead?.(null); fitBounds(allBounds); }}><CenterFocusStrongRounded /></IconButton>
    </Paper>
  );
};

const Map = ({
  leads: leadsProp,
  isLoading: isLoadingProp,
  selectedLeadId,
  highlightedLeadId,
  onSelectLead,
  expanded = false,
}) => {
  const { t } = useTranslation();
  const isMobile = useMediaQuery(
    (theme) => `${theme.breakpoints.down("sm")}, (max-height: 500px) and (pointer: coarse)`,
  );
  const storeIsLoading = useLeadsStore((state) => state.isLoading);
  const isLoading = isLoadingProp ?? storeIsLoading;
  const storeLeads = useLeadsStore((state) => state.leads);

  const leads = leadsProp || storeLeads;

  const [routeResult, setRouteResult] = useState({ leads: null, routes: [], records: [], error: false });
  const routes = useMemo(() => routeResult.leads === leads ? routeResult.routes : [], [routeResult, leads]);
  const isRoutesLoading = routeResult.leads !== leads;
  const selectedRecord = !isRoutesLoading
    ? routeResult.records.find((record) => String(record?.lead_id) === String(selectedLeadId))
    : null;
  const [tracking, setTracking] = useState(null);
  const selectedTracking =
    tracking && String(tracking.leadId) === String(selectedLeadId) &&
    tracking.sourceRecord === selectedRecord
      ? tracking
      : null;
  const trackedLead = leads.find(
    (lead) => String(lead.id) === String(selectedLeadId),
  );
  const trackingNoticeKey = trackedLead && selectedRecord && !isLoading
    ? getLeadTrackingNoticeKey({
        hasTracking: Boolean(selectedTracking?.coordinates.length),
        isTripNotStarted: NEW_LEAD_STATUS.includes(trackedLead.status),
        status: selectedRecord.status,
        polyline: selectedRecord.polyline,
      })
    : null;
  const driverMarkerIcon = useMemo(
    () => createDriverIcon(getLeadMapStatusColor(trackedLead?.status)),
    [trackedLead?.status],
  );

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const loadRoutes = async () => {
      try {
        const routeLeads = leads.filter((lead) => lead.id != null);
        const records = await getLeadPolylineRecords(
          routeLeads.map((lead) => lead.id),
          { signal: controller.signal },
        );
        if (!isMounted) return;
        const polylines = normalizeLeadPolylines(records);

        const result = routeLeads.flatMap((lead) => {
          const route = polylines.get(String(lead.id));
          if (!route) return [];

          return [
            {
              id: lead.id,
              lead,
              start: route.coordinates[0],
              end: route.coordinates[route.coordinates.length - 1],
              coordinates: route.coordinates,
              distance: route.distance,
              duration: route.duration,
              from: getLocationAddress(lead.from_location),
              to: getLocationAddress(lead.to_location),
            },
          ];
        });
        setRouteResult({ leads, routes: result, records, error: false });
      } catch (error) {
        if (isMounted) {
          setRouteResult({ leads, routes: [], records: [], error: true });
          console.error("Failed to load route polylines", error);
        }
      }
    };

    loadRoutes();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [leads]);

  useEffect(() => {
    if (!selectedLeadId || isRoutesLoading) return;

    const controller = new AbortController();
    let isActive = true;
    let echo;

    async function connect() {
      try {
        const BASE_URL = isStaging
          ? "/staging/wp-json/geows/v1/token"
          : "/wp-json/geows/v1/token";

        const { access, record } = await loadLeadTracking({
          signal: controller.signal,
          requestRecord: selectedRecord ? async () => selectedRecord : undefined,
          requestToken: async () => {
            const response = await fetch(BASE_URL, {
              method: "POST",
              signal: controller.signal,
              headers: {
                "Content-Type": "application/json",
                "X-WP-Nonce": window.GeoWS_Config?.nonce,
              },
              body: JSON.stringify({ lead_id: selectedLeadId, type: "read" }),
            });
            if (!response.ok) throw new Error("Не удалось получить токен геотрекинга");
            return response.json();
          },
          requestTracking: async (credentials) => {
            const response = await api.get(credentials.url, {
              signal: controller.signal,
              headers: {
                Authorization: `Bearer ${credentials.token}`,
                key: window.GeoWS_Config?.key,
                wsHost: window.GeoWS_Config?.ws,
              },
            });
            if (!response.data?.data || typeof response.data.data !== "object") {
              throw new Error("Сервис не вернул данные геотрекинга");
            }
            return response;
          },
        });

        if (!isActive) return;

        const {
          polyline: encodedPolyline,
          encoding,
          websocket,
          status,
        } = record;
        if (encodedPolyline && encoding !== "google") {
          throw new Error("Неподдерживаемая кодировка маршрута геотрекинга");
        }
        const coordinates = encodedPolyline
          ? polyline.decode(encodedPolyline)
          : [];
        if (coordinates.some(([lat, lon]) => !getLocationPoint({ lat, lon }))) {
          throw new Error("Сервис вернул неверные координаты геотрекинга");
        }
        const lastPoint = coordinates.at(-1);
        setTracking({
          leadId: selectedLeadId,
          sourceRecord: selectedRecord,
          coordinates,
          point: lastPoint
            ? { latitude: lastPoint[0], longitude: lastPoint[1] }
            : null,
        });

        if (status === "no_tracking") return;
        if (!access.token) throw new Error("Сервис не вернул токен геотрекинга");

        const key =
          window.GeoWS_Config?.key ||
          import.meta.env.VITE_REVERB_APP_KEY ||
          "0094d41122b08a5e800dcd84c9a387d258e9e64ee67a61efa4718a7d28504816";
        if (!key) {
          throw new Error(
            "Задайте ключ Reverb в GeoWS_Config.key или VITE_REVERB_APP_KEY",
          );
        }
        if (
          !websocket?.channel ||
          !websocket.event ||
          !websocket.auth_endpoint
        ) {
          throw new Error("Сервис не вернул настройки подписки геотрекинга");
        }

        const wsAddress =
          window.GeoWS_Config?.ws ||
          (isStaging
            ? "geo.staging.360logistics.kz"
            : "geo.v2.360logistics.kz");
        const wsUrl = new URL(
          wsAddress.includes("://") ? wsAddress : `wss://${wsAddress}`,
        );

        echo = new Echo({
          broadcaster: "reverb",
          key,
          wsHost: wsUrl.hostname,
          wssPort: Number(wsUrl.port) || 443,
          forceTLS: true,
          enabledTransports: ["ws", "wss"],
          authEndpoint: websocket.auth_endpoint,
          auth: { headers: { Authorization: `Bearer ${access.token}` } },
        });

        echo
          .private(websocket.channel)
          .listen(`.${websocket.event}`, (message) => {
            if (!isActive) return;
            const coords = message?.data?.coords;
            if (coords?.lat == null || coords?.lon == null) return;
            const latitude = Number(coords.lat);
            const longitude = Number(coords.lon);
            if (
              !Number.isFinite(latitude) ||
              !Number.isFinite(longitude) ||
              Math.abs(latitude) > 90 ||
              Math.abs(longitude) > 180
            )
              return;

            setTracking((prev) => {
              const history = String(prev?.leadId) === String(selectedLeadId) &&
                prev?.sourceRecord === selectedRecord ? prev.coordinates : [];
              const last = history.at(-1);
              const duplicate =
                last?.[0] === latitude && last?.[1] === longitude;
              return {
                leadId: selectedLeadId,
                sourceRecord: selectedRecord,
                coordinates: duplicate
                  ? history
                  : [...history, [latitude, longitude]],
                point: { ...message.data, ...coords, latitude, longitude },
              };
            });
          })
          .error((error) => {
            if (isActive)
              console.error("Не удалось подписаться на геотрекинг", error?.message);
          });
      } catch (error) {
        if (isActive) console.error("Не удалось подключить геотрекинг", error.message);
      }
    }

    connect();

    return () => {
      isActive = false;
      controller.abort();
      echo?.disconnect();
    };
  }, [selectedLeadId, selectedRecord, isRoutesLoading]);

  const selectedRoute = useMemo(() => {
    if (!selectedLeadId) {
      return null;
    }

    return routes.find((route) => String(route.id) === String(selectedLeadId));
  }, [routes, selectedLeadId]);

  const hasHighlightedRoute = useMemo(() => {
    if (!highlightedLeadId) {
      return false;
    }

    return routes.some(
      (route) => String(route.id) === String(highlightedLeadId),
    );
  }, [routes, highlightedLeadId]);

  return (
    <Box
      sx={{
        position: "relative",
        isolation: "isolate",
        flex: 1,
        minHeight: expanded ? 0 : { xs: "clamp(340px, 55svh, 520px)", sm: 500 },
        height: expanded ? "100%" : { xs: "clamp(340px, 55svh, 520px)", sm: 500 },
        bgcolor: "#e8eef2",
        "& .leaflet-container": { height: "100%", width: "100%", fontFamily: "inherit" },
        "& .leaflet-control-attribution": { maxWidth: "calc(100% - 12px)", fontSize: 9, borderRadius: "6px 0 0 0" },
      }}
    >
      {(isLoading || isRoutesLoading) && (
        <Box
          role="status"
          aria-live="polite"
          aria-busy="true"
          sx={{
            position: "absolute",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 2,
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(255, 255, 255, 0.5)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: 1,
            }}
          >
            <CircularProgress />
            <Typography
              sx={{
                fontWeight: 200,
                fontSize: "0.7rem",
              }}
            >
              {t("dashboard.loading_map")}
            </Typography>
          </Box>
        </Box>
      )}
      {!isLoading && !isRoutesLoading && !routes.length && (
        <Paper role="status" elevation={0} sx={{ position: "absolute", top: 12, left: 12, right: 80, zIndex: 1, p: 1.5, borderRadius: 2.5, bgcolor: "background.paper" }}>
          <Typography sx={{ fontSize: 12, color: routeResult.error ? "error.main" : "text.secondary" }}>
            {t(routeResult.error ? "dashboard.route_loading_error" : leads.length ? "dashboard.no_routes_on_map" : "dashboard.no_active_leads_yet")}
          </Typography>
        </Paper>
      )}
      <MapContainer
        center={[48.0196, 66.9237]}
        zoom={4}
        minZoom={2}
        zoomControl={false}
        scrollWheelZoom={false}
        className="dashboard-route-map"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          height: "100%",
          width: "100%",
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=cb1_33bl_1_e67a46f1e67e6cbad8143c4e"
        />

        <MapViewport route={selectedRoute} routes={routes} onSelectLead={onSelectLead} />

        {routes.map((route) => {
          const routeColor = getLeadMapStatusColor(route.lead.status);
          const isHighlighted = String(route.id) === String(highlightedLeadId);
          const isDimmed = hasHighlightedRoute && !isHighlighted;

          return (
            <Fragment key={route.id}>
              <Marker
                key={`from-${route.id}`}
                position={route.start}
                icon={createMarkerIcon("A", `#${route.lead.num}`, routeColor)}
                zIndexOffset={isHighlighted ? 1000 : 0}
                opacity={isDimmed ? 0.3 : 1}
                title={`${t("dashboard.origin")}: ${route.from}`}
                eventHandlers={{
                  click: () => onSelectLead?.(route.id),
                }}
              />
              {(route.lead.waypoints || []).map((waypoint, index) => {
                const position = getLocationPoint(waypoint);
                if (!position) return null;
                return (
                  <Marker
                    key={index}
                    position={position}
                    opacity={isDimmed ? 0.3 : 1}
                    zIndexOffset={isHighlighted ? 1000 : 0}
                    eventHandlers={{ click: () => onSelectLead?.(route.id) }}
                    icon={createMarkerIcon(
                      `P#${index + 1}`,
                      `#${route.lead.num}`,
                      routeColor,
                    )}
                  />
                );
              })}
              <Marker
                position={route.end}
                zIndexOffset={isHighlighted ? 1000 : 0}
                title={`${t("dashboard.destination")}: ${route.to}`}
                opacity={isDimmed ? 0.3 : 1}
                eventHandlers={{
                  click: () => onSelectLead?.(route.id),
                }}
                icon={createMarkerIcon("B", `#${route.lead.num}`, routeColor)}
              />
              <Polyline
                positions={route.coordinates}
                pathOptions={{ color: routeColor, weight: isMobile ? 20 : 12, opacity: 0 }}
                eventHandlers={{ click: () => onSelectLead?.(route.id) }}
              />
              <Polyline
                positions={route.coordinates}
                pathOptions={{
                  color: routeColor,
                  weight: isHighlighted ? 7 : 4,
                  opacity: isDimmed ? 0.15 : 0.95,
                }}
                eventHandlers={{
                  click: () => onSelectLead?.(route.id),
                }}
              >
                {!isMobile && <MapTooltip route={route} />}
              </Polyline>
            </Fragment>
          );
        })}
        {selectedTracking?.coordinates.length > 0 && (
          <Polyline
            positions={selectedTracking.coordinates}
            pathOptions={{
              color: getLeadMapStatusColor(trackedLead?.status),
              weight: 5,
              dashArray: "10 10",
            }}
          />
        )}
        {selectedTracking?.point && (
          <Marker
            position={[
              selectedTracking.point.latitude,
              selectedTracking.point.longitude,
            ]}
            icon={driverMarkerIcon}
          >
            <DriverPositionPopup
              leadData={trackedLead}
              point={selectedTracking.point}
            />
          </Marker>
        )}
        <LeadTrackingNotice noticeKey={trackingNoticeKey} />
      </MapContainer>
    </Box>
  );
};

export default Map;
