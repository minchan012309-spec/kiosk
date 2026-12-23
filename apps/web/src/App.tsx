import { StatusHandle } from "./pages/StatusHandle";
import { DialogHost } from "./dialogs";
import { useBranding, ThemeSwitcher, BrandingProvider } from "./branding";
import { useEffect, useState } from "react";
import { Kiosk } from "./pages/Kiosk";
import { Admin } from "./pages/Admin";
import { Launcher } from "./pages/Launcher";
import { OrderBoard } from "./pages/OrderBoard";
import { Exchange } from "./pages/Exchange";
function Routes() {
  const [route, setRoute] = useState(
    location.hash.slice(1) || location.pathname,
  );
  useEffect(() => {
    const f = () => setRoute(location.hash.slice(1) || location.pathname);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  if (route.startsWith("/launcher") || route.startsWith("/overlay"))
    return <Launcher overlay={route.startsWith("/overlay")} />;
  if (route.startsWith("/kiosk")) return <Kiosk />;
  if (route.startsWith("/orders")) 
    return (
      <OrderBoard
        zone={
          route.startsWith("/orders/exchange")
            ? "exchange"
            : route.startsWith("/orders/all")
              ? "all"
              : "pc"
        }
      />
    );
  if (route.startsWith("/exchange")) return <Exchange />;
  return <Admin />;
}
export function App() {
  if (location.hash === "#/status-handle") return <StatusHandle />;
  return (
    <BrandingProvider>
      <Routes />
      <DialogHost />
      <ThemeSwitcher />
    </BrandingProvider>
  );
}
export function Brand() {
  const { branding } = useBranding();
  return (
    <span className="brand">
      {branding.logoUrl ? (
        <img
          className="service-logo"
          src={branding.logoUrl}
          alt="서비스 로고"
        />
      ) : (
        <span className="brand-icon">
          P<span>◈</span>
        </span>
      )}
      <span>
        {branding.title}
        <small>{branding.subtitle || "FESTIVAL EDITION"}</small>
      </span>
    </span>
  );
}
export function ErrorMessage({ message }: { message: string }) {
  return message ? (
    <div className="error" role="alert">
      {message}
    </div>
  ) : null;
}
