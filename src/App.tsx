import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Survey from "./pages/Survey";
import ProyeccionVacacional from "./pages/ProyeccionVacacional";
import VacationProjection from "./pages/VacationProjection";
import CalculadoraVacacional from "./pages/CalculadoraVacacional";
import SocioVsNoSocio from "./pages/SocioVsNoSocio";
import X365 from "./pages/X365";
import { Xhare } from "./pages/Xhare";
import MapaXcaret from "./pages/MapaXcaret";
import RCITool from "./pages/RCITool";
import Signature from "./pages/Signature";
import Flyback from "./pages/Flyback";
import TheAcademy from "./pages/TheAcademy";
import RCIDestinations from "./pages/RCIDestinations";
import RCIMapa from "./pages/RCIMapa";
import Membresias from "./pages/Membresias";
import HistoryXcaret from "./pages/HistoryXcaret";
import CotizadorMembresias from "./pages/CotizadorMembresias";
import BraceletsPower from "./pages/BraceletsPower";
import PropuestaPrint from "./pages/PropuestaPrint";
import CloserDashboard from "./pages/CloserDashboard";
import PururuPresentation from "./pages/PururuPresentation";
import Worksheet from "./pages/Worksheet";
import ManualProducto from "./pages/ManualProducto";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/presentation" element={<Index />} />
          <Route path="/survey" element={<Survey />} />
          <Route path="/proyeccion-vacacional" element={<ProyeccionVacacional />} />
          <Route path="/vacation-projection" element={<VacationProjection />} />
          <Route path="/calculadora-vacacional" element={<CalculadoraVacacional />} />
          <Route path="/socio-vs-nosocio" element={<SocioVsNoSocio />} />
          <Route path="/socio-vs-nosocio.html" element={<Navigate to="/socio-vs-nosocio" replace />} />
          <Route path="/x365" element={<X365 />} />
          <Route path="/xhare" element={<Xhare />} />
          <Route path="/mapa-xcaret" element={<MapaXcaret />} />
          <Route path="/rci" element={<RCITool />} />
          <Route path="/signature" element={<Signature />} />
          <Route path="/flyback" element={<Flyback />} />
          <Route path="/the-academy" element={<TheAcademy />} />
          <Route path="/rci-destinations" element={<RCIDestinations />} />
          <Route path="/rci-mapa" element={<RCIMapa />} />
          <Route path="/membresias" element={<Membresias />} />
          <Route path="/history-xcaret" element={<HistoryXcaret />} />
          <Route path="/cotizador-membresias" element={<CotizadorMembresias />} />
          <Route path="/bracelets-power" element={<BraceletsPower />} />
          <Route path="/propuesta-print" element={<PropuestaPrint />} />
          <Route path="/closer" element={<CloserDashboard />} />
          <Route path="/pururu" element={<PururuPresentation />} />
          <Route path="/worksheet" element={<Worksheet />} />
          <Route path="/manual-producto" element={<ManualProducto />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
