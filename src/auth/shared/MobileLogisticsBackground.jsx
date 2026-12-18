import { GlobalStyles, useMediaQuery } from "@mui/material";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import FlightOutlined from "@mui/icons-material/FlightOutlined";
import FlightTakeoffOutlined from "@mui/icons-material/FlightTakeoffOutlined";
import DirectionsBoatOutlined from "@mui/icons-material/DirectionsBoatOutlined";
import WarehouseOutlined from "@mui/icons-material/WarehouseOutlined";
import backgroundStyles from "./MobileLogisticsBackground.css?inline";

const airRoutes = [
  {
    id: "air",
    kind: "air",
    path: "M 45 88 Q 200 -5 355 88",
    duration: "54s",
    delay: "-18s",
    rest: [200, 41.5],
  },
];

const groundRoutes = [
  {
    id: "road",
    kind: "road",
    path: "M 40 80 H 160 Q 180 80 180 100 V 130 Q 180 150 200 150 H 340 Q 360 150 360 130 V 80",
    duration: "60s",
    delay: "-14s",
    rest: [180, 110],
  },
  {
    id: "sea",
    kind: "sea",
    path: "M 40 80 C 100 10 310 10 360 80",
    duration: "72s",
    delay: "-48s",
    rest: [204, 27.5],
  },
];

const airHubs = [
  { x: 45, y: 88, type: "airport" },
  { x: 355, y: 88, type: "airport" },
];

const groundHubs = [
  { x: 40, y: 80, type: "warehouse" },
  { x: 360, y: 80, type: "port" },
];

function LogisticsNetwork({ routes, hubs, reducedMotion }) {
  const cssMotion = typeof CSS !== "undefined" && CSS.supports("offset-path", 'path("M 0 0 L 1 1")');

  return (
    <>
      {routes.map((route) => (
        <path
          key={route.id}
          className={`forwarder-auth-route forwarder-auth-route--${route.kind}`}
          d={route.path}
        />
      ))}
      {hubs.map((hub) => {
        const Icon = hub.type === "warehouse"
          ? WarehouseOutlined
          : hub.type === "airport"
            ? FlightTakeoffOutlined
            : DirectionsBoatOutlined;

        return (
          <g
            key={`${hub.x}-${hub.y}`}
            transform={`translate(${hub.x} ${hub.y})`}
            className="forwarder-auth-hub"
          >
            <rect x="-22" y="-22" width="44" height="44" rx="10" />
            <Icon component="g" transform="translate(-13 -13) scale(1.0833)" className="forwarder-auth-hub-icon" />
          </g>
        );
      })}
      {routes.map((route) => {
        const Icon = route.kind === "air"
          ? FlightOutlined
          : route.kind === "sea"
            ? DirectionsBoatOutlined
            : LocalShippingOutlined;

        return (
          <g
            key={route.id}
            className={`forwarder-auth-vehicle forwarder-auth-vehicle--${route.kind}${!reducedMotion && cssMotion ? " forwarder-auth-vehicle--css-motion" : ""}`}
            transform={reducedMotion ? `translate(${route.rest[0]} ${route.rest[1]})` : undefined}
            style={!reducedMotion && cssMotion ? {
              offsetPath: `path("${route.path}")`,
              animationDuration: route.duration,
              animationDelay: route.delay,
            } : undefined}
          >
            {!reducedMotion && !cssMotion && (
              <animateMotion
                path={route.path}
                dur={route.duration}
                begin={route.delay}
                rotate={route.kind === "air" ? "auto" : "0"}
                repeatCount="indefinite"
              />
            )}
            <g transform="translate(-14 -14) scale(1.1667)">
              <Icon component="g" className="forwarder-auth-vehicle-icon" />
            </g>
          </g>
        );
      })}
    </>
  );
}

export default function MobileLogisticsBackground() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const mobile = useMediaQuery("(max-width: 600px)");

  if (!mobile) return null;

  return (
    <>
      <GlobalStyles styles={backgroundStyles} />
      <div className="forwarder-auth-mobile-background" aria-hidden="true" style={{ direction: "ltr" }}>
        <svg className="forwarder-auth-mobile-panel forwarder-auth-mobile-panel--top" viewBox="0 0 400 180" focusable="false">
          <LogisticsNetwork routes={airRoutes} hubs={airHubs} reducedMotion={reducedMotion} />
        </svg>
        <svg className="forwarder-auth-mobile-panel forwarder-auth-mobile-panel--bottom" viewBox="0 0 400 180" focusable="false">
          <LogisticsNetwork routes={groundRoutes} hubs={groundHubs} reducedMotion={reducedMotion} />
        </svg>
      </div>
    </>
  );
}
