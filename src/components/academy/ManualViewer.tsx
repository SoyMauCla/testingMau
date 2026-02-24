import { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Building2, Hotel, TreePalm, Map, Award, Crown, Repeat, Sparkles, Handshake, Gift, Calculator, Plane, ChevronRight, ChevronDown, DollarSign, Clock, Users, Tag, AlertTriangle, Star, Shield, Menu, X } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { academyManualContent, ManualSection, ManualSubsection } from '@/data/academyManualContent';

const iconMap: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-5 h-5" />,
  Hotel: <Hotel className="w-5 h-5" />,
  TreePalm: <TreePalm className="w-5 h-5" />,
  Map: <Map className="w-5 h-5" />,
  Award: <Award className="w-5 h-5" />,
  Crown: <Crown className="w-5 h-5" />,
  Repeat: <Repeat className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" />,
  Handshake: <Handshake className="w-5 h-5" />,
  Gift: <Gift className="w-5 h-5" />,
  Calculator: <Calculator className="w-5 h-5" />,
  Plane: <Plane className="w-5 h-5" />,
};

const categoryColors: Record<string, string> = {
  Classic: 'bg-amber-100 text-amber-800',
  Luxury: 'bg-purple-100 text-purple-800',
  Superior: 'bg-blue-100 text-blue-800',
  Elite: 'bg-emerald-100 text-emerald-800',
  Premium: 'bg-slate-900 text-white',
};

function formatCurrency(value: number | string): string {
  if (typeof value === 'string') return value;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
}

function formatKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase())
    .replace('Usd', '(USD)')
    .replace('Pppn', 'PPPN')
    .replace('Cdlp', 'CDLP')
    .replace('Hxa', 'HXA')
    .replace('Hxm', 'HXM')
    .replace('Rci', 'RCI')
    .replace('Tpus', 'TPUs')
    .replace('Trc', 'TRC');
}

function RenderValue({ value, depth = 0 }: { value: any; depth?: number }) {
  if (value === null || value === undefined) return null;

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    const strVal = String(value);
    if (strVal === 'N/A') return <span className="text-muted-foreground italic">N/A</span>;
    if (typeof value === 'number' && depth > 0) return <span className="font-semibold">{formatCurrency(value)}</span>;
    return <span>{strVal}</span>;
  }

  if (Array.isArray(value)) {
    // Array of objects with nombre/precio
    if (value.length > 0 && typeof value[0] === 'object' && value[0].nombre) {
      return (
        <div className="space-y-1">
          {value.map((item: any, i: number) => (
            <div key={i} className="flex justify-between items-center py-1 px-3 rounded bg-muted/50">
              <span className="text-sm">{item.nombre}</span>
              {item.precio_usd && <span className="font-semibold text-sm">{formatCurrency(item.precio_usd)}</span>}
              {item.precio_lista && <span className="font-semibold text-sm">{formatCurrency(item.precio_lista)}</span>}
              {item.fechas && <span className="text-sm text-muted-foreground">{item.fechas}</span>}
              {item.costo_usd && <span className="font-semibold text-sm">{formatCurrency(item.costo_usd)}</span>}
            </div>
          ))}
        </div>
      );
    }
    // Array of objects with beneficio/costo
    if (value.length > 0 && typeof value[0] === 'object' && value[0].beneficio) {
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-3 font-semibold">Beneficio</th>
                <th className="text-right py-2 px-3 font-semibold">Costo (USD)</th>
              </tr>
            </thead>
            <tbody>
              {value.map((item: any, i: number) => (
                <tr key={i} className="border-b border-muted">
                  <td className="py-2 px-3">{item.beneficio}</td>
                  <td className="py-2 px-3 text-right font-medium">{typeof item.costo_usd === 'number' ? formatCurrency(item.costo_usd) : item.costo_usd}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    // Simple string array
    return (
      <ul className="space-y-1 ml-1">
        {value.map((item: any, i: number) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
            {typeof item === 'string' ? item : <RenderValue value={item} depth={depth + 1} />}
          </li>
        ))}
      </ul>
    );
  }

  if (typeof value === 'object') {
    // Special rendering for categorias_por_hotel
    if (value.titulo && (value.classic || value.luxury || value.superior || value.elite || value.premium)) {
      return <HotelAccessCard data={value} />;
    }

    const entries = Object.entries(value).filter(([k]) => k !== 'titulo' && k !== 'subtitulo');
    return (
      <div className={`space-y-2 ${depth > 0 ? 'ml-3 pl-3 border-l-2 border-muted' : ''}`}>
        {entries.map(([key, val]) => (
          <div key={key}>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{formatKey(key)}</span>
            <div className="mt-0.5">
              <RenderValue value={val} depth={depth + 1} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function HotelAccessCard({ data }: { data: any }) {
  const categories = ['classic', 'luxury', 'superior', 'elite', 'premium'].filter(c => data[c]);
  return (
    <div className="space-y-3">
      {data.titulo && <h4 className="font-semibold text-sm">{data.titulo}</h4>}
      {data.subtitulo && <p className="text-xs text-muted-foreground">{data.subtitulo}</p>}
      {data.nota_importante && (
        <div className="flex items-start gap-2 p-2 rounded-lg bg-destructive/10 text-destructive text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          {data.nota_importante}
        </div>
      )}
      {categories.map(cat => {
        const catData = data[cat];
        return (
          <div key={cat} className="rounded-lg border p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Badge className={categoryColors[cat.charAt(0).toUpperCase() + cat.slice(1)] || 'bg-muted'}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Badge>
              <span className="text-xs text-muted-foreground">{catData.membresias?.join(', ')}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {catData.habitaciones?.map((hab: string, i: number) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-muted">{hab}</span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SubsectionContent({ subsection }: { subsection: ManualSubsection }) {
  const content = subsection.content;
  const isMembership = content.precios_lista_usd || content.brazalete;

  if (isMembership) {
    return <MembershipCard content={content} />;
  }

  // Filter out some meta keys and render the rest
  const entries = Object.entries(content);

  return (
    <div className="space-y-4">
      {entries.map(([key, value]) => {
        if (key === 'nombre') return null;
        return (
          <div key={key} className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: '#E4007C' }}>
              <Star className="w-3.5 h-3.5" style={{ color: '#E4007C' }} />
              {formatKey(key)}
            </h4>
            <RenderValue value={value} depth={1} />
          </div>
        );
      })}
    </div>
  );
}

function MembershipCard({ content }: { content: any }) {
  return (
    <div className="space-y-4">
      {/* Header badges */}
      <div className="flex flex-wrap gap-2">
        {content.categoria && <Badge className={categoryColors[content.categoria] || 'bg-muted'}>{content.categoria}</Badge>}
        {content.brazalete && <Badge variant="outline" className="gap-1"><Shield className="w-3 h-3" />{content.brazalete}</Badge>}
        {content.vigencia_anos && <Badge variant="outline" className="gap-1"><Clock className="w-3 h-3" />{content.vigencia_anos} años</Badge>}
        {content.temporadas_uso && (
          <Badge variant={content.temporadas_uso.includes('NO') ? 'destructive' : 'default'} className="gap-1">
            {content.temporadas_uso}
          </Badge>
        )}
      </div>

      {/* Prices */}
      {content.rangos_precio && (
        <div>
          <h4 className="text-sm font-semibold flex items-center gap-1 mb-2"><DollarSign className="w-4 h-4" /> Precios de Lista</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {content.rangos_precio.map((r: any, i: number) => (
              <div key={i} className="rounded-lg border p-2 text-center">
                <div className="text-xs text-muted-foreground">{r.nombre}</div>
                <div className="font-bold text-sm">{formatCurrency(r.precio_usd)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contract costs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {content.costo_contrato_venta_nueva_usd && (
          <div className="rounded-lg bg-muted/50 p-2">
            <div className="text-xs text-muted-foreground">Contrato Venta Nueva</div>
            <div className="font-semibold text-sm">{formatCurrency(content.costo_contrato_venta_nueva_usd)}</div>
          </div>
        )}
        {content.costo_contrato_venta_nueva_sobreprecio_usd && (
          <div className="rounded-lg bg-muted/50 p-2">
            <div className="text-xs text-muted-foreground">Con Sobreprecio</div>
            <div className="font-semibold text-sm">{formatCurrency(content.costo_contrato_venta_nueva_sobreprecio_usd)}</div>
          </div>
        )}
        {content.costo_contrato_upgrade_usd && (
          <div className="rounded-lg bg-muted/50 p-2">
            <div className="text-xs text-muted-foreground">Upgrade</div>
            <div className="font-semibold text-sm">{typeof content.costo_contrato_upgrade_usd === 'string' ? content.costo_contrato_upgrade_usd : formatCurrency(content.costo_contrato_upgrade_usd)}</div>
          </div>
        )}
      </div>

      {/* Certificados Premium */}
      {content.certificados_premium_maximo && (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/5">
          <Star className="w-4 h-4 text-primary" />
          <div>
            <div className="text-xs text-muted-foreground">Certificados Premium</div>
            <div className="text-sm font-medium">{content.certificados_premium_maximo}</div>
          </div>
        </div>
      )}

      {/* Rooms */}
      {content.habitaciones_tarifa_descuento && (
        <div>
          <h4 className="text-sm font-semibold flex items-center gap-1 mb-2"><Hotel className="w-4 h-4" /> Habitaciones con Tarifa de Descuento</h4>
          {Object.entries(content.habitaciones_tarifa_descuento).map(([hotel, rooms]: [string, any]) => {
            if (Array.isArray(rooms) && rooms.length === 0) return null;
            return (
              <div key={hotel} className="mb-2">
                <div className="text-xs font-medium text-muted-foreground mb-1">{formatKey(hotel)}</div>
                {typeof rooms === 'string' ? (
                  <Badge variant="outline">{rooms}</Badge>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {rooms.map((r: string, i: number) => (
                      <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-muted">{r}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* RCI */}
      {content.rci && (
        <div>
          <h4 className="text-sm font-semibold flex items-center gap-1 mb-2"><Repeat className="w-4 h-4" /> RCI / Intercambio</h4>
          {content.rci.usa_the_registry_collection ? (
            <Badge variant="outline">{content.rci.nota}</Badge>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {content.rci.semanas_intercambio && (
                <div className="rounded-lg border p-2 text-center">
                  <div className="text-xs text-muted-foreground">Semanas</div>
                  <div className="font-bold">{content.rci.semanas_intercambio}</div>
                </div>
              )}
              {content.rci.tpus_por_deposito && (
                <div className="rounded-lg border p-2 text-center">
                  <div className="text-xs text-muted-foreground">TPUs/Depósito</div>
                  <div className="font-bold">{content.rci.tpus_por_deposito}</div>
                </div>
              )}
              {content.rci.maximo_tpus_deposito_adicional && (
                <div className="rounded-lg border p-2 text-center">
                  <div className="text-xs text-muted-foreground">Máx TPUs Adic.</div>
                  <div className="font-bold">{content.rci.maximo_tpus_deposito_adicional}</div>
                </div>
              )}
              {content.rci.semanas_bono_rci && (
                <div className="rounded-lg border p-2 text-center">
                  <div className="text-xs text-muted-foreground">Semanas Bono</div>
                  <div className="font-bold">{content.rci.semanas_bono_rci}</div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cruise Rewards */}
      {content.lifestyle_xperiences_365 && (
        <div>
          <h4 className="text-sm font-semibold flex items-center gap-1 mb-2"><Sparkles className="w-4 h-4" /> Lifestyle Xperiences 365</h4>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border p-2 text-center">
              <div className="text-xs text-muted-foreground">Cruise Rewards Activación</div>
              <div className="font-bold">{formatCurrency(content.lifestyle_xperiences_365.cruise_rewards_activacion_usd)}</div>
            </div>
            <div className="rounded-lg border p-2 text-center">
              <div className="text-xs text-muted-foreground">Cruise Rewards Aniversario</div>
              <div className="font-bold">{formatCurrency(content.lifestyle_xperiences_365.cruise_rewards_aniversario_usd)}</div>
            </div>
          </div>
          {/* Extra Black benefits */}
          {content.lifestyle_xperiences_365.reward_credits_bono_activacion && (
            <div className="mt-2 space-y-1">
              {Object.entries(content.lifestyle_xperiences_365)
                .filter(([k]) => !k.includes('cruise_rewards'))
                .map(([key, val]) => (
                  <div key={key} className="flex justify-between text-xs p-1.5 rounded bg-muted/50">
                    <span>{formatKey(key)}</span>
                    <span className="font-medium">{String(val)}</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Additional Programs */}
      {content.programas_adicionales && (
        <div>
          <h4 className="text-sm font-semibold mb-2">Programas Adicionales</h4>
          <ul className="space-y-1">
            {content.programas_adicionales.map((p: string, i: number) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Special Benefits */}
      {content.beneficios_especiales && (
        <div>
          <h4 className="text-sm font-semibold mb-2">Beneficios Especiales</h4>
          <ul className="space-y-1">
            {content.beneficios_especiales.map((b: string, i: number) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Star className="w-3.5 h-3.5 mt-0.5 text-amber-500 shrink-0" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function ManualViewer() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(academyManualContent.sections[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const currentSection = useMemo(
    () => academyManualContent.sections.find(s => s.id === activeSection) || academyManualContent.sections[0],
    [activeSection]
  );

  const filteredSubsections = useMemo(() => {
    if (!searchQuery.trim()) return currentSection.subsections;
    const q = searchQuery.toLowerCase();
    return currentSection.subsections.filter(sub =>
      sub.title.toLowerCase().includes(q) ||
      JSON.stringify(sub.content).toLowerCase().includes(q)
    );
  }, [currentSection, searchQuery]);

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    setSearchQuery('');
    setMobileSidebarOpen(false);
  };

  const scrollToSubsection = (subId: string) => {
    const el = document.getElementById(`sub-${subId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="shrink-0 border-b bg-white">
        <div className="flex items-center gap-4 px-4 py-3">
          <button
            onClick={() => navigate('/the-academy')}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <img 
            src="/assets/logos/logo-mdc-principal.png" 
            alt="MDC Logo" 
            className="h-10 object-contain"
          />
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-gray-900 text-lg leading-tight">Manual Interactivo</h1>
            <p className="text-xs text-gray-500">Guía de Producto MDC — Enero 2026</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white transition-colors"
              style={{ backgroundColor: '#E4007C' }}
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Buscar</span>
            </button>
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="md:hidden p-2 rounded-lg bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="px-4 py-2 text-xs text-white font-medium" style={{ backgroundColor: '#1B2A4A' }}>
          Explora el mundo de Mexico Destination Club de forma sencilla e interactiva
        </div>
      </header>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Buscar en {currentSection.title}</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Buscar contenido..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8"
              autoFocus
            />
          </div>
          {searchQuery && (
            <p className="text-sm text-gray-500">
              {filteredSubsections.length} resultado(s) encontrado(s)
            </p>
          )}
        </DialogContent>
      </Dialog>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Navy dark */}
        <aside className={`${mobileSidebarOpen ? 'block fixed inset-0 z-50' : 'hidden'} md:block md:relative w-full md:w-72 shrink-0`} style={{ backgroundColor: '#1B2A4A' }}>
          {mobileSidebarOpen && (
            <div className="flex items-center justify-between p-3 border-b border-white/10 md:hidden">
              <span className="font-semibold text-sm text-white">Secciones</span>
              <button onClick={() => setMobileSidebarOpen(false)} className="p-1 rounded text-white/70 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
          <ScrollArea className="h-full">
            <nav className="p-2 space-y-0.5">
              {academyManualContent.sections.map(section => {
                const isActive = activeSection === section.id;
                return (
                  <div key={section.id}>
                    <button
                      onClick={() => handleSectionClick(section.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                        isActive
                          ? 'bg-white/15 text-white font-semibold'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="text-white/70">
                        {iconMap[section.icon] || <Building2 className="w-5 h-5" />}
                      </span>
                      <span className="truncate flex-1">{section.title}</span>
                      <ChevronDown className={`w-4 h-4 text-white/50 transition-transform ${isActive ? 'rotate-180' : ''}`} />
                    </button>
                    {/* Subsections */}
                    {isActive && (
                      <div className="ml-8 mt-1 mb-2 space-y-0.5">
                        {section.subsections.map(sub => (
                          <button
                            key={sub.id}
                            onClick={() => scrollToSubsection(sub.id)}
                            className="w-full text-left text-xs text-white/60 hover:text-white py-1 px-2 rounded hover:bg-white/5 flex items-center gap-2 transition-colors"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-white/40 shrink-0" />
                            <span className="truncate">{sub.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </ScrollArea>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-hidden flex flex-col bg-gray-50">
          <ScrollArea className="flex-1" ref={contentRef}>
            <div className="max-w-3xl mx-auto p-4 sm:p-6">
              {/* Section title with pink underline */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: '#E4007C' }}>
                  {iconMap[currentSection.icon]}
                  {currentSection.title}
                </h2>
                <div className="h-0.5 w-20 mt-2 rounded" style={{ backgroundColor: '#E4007C' }} />
              </div>

              {filteredSubsections.length === 0 ? (
                <p className="text-gray-500 text-sm py-8 text-center">No se encontraron resultados para "{searchQuery}"</p>
              ) : (
                <div className="space-y-6">
                  {filteredSubsections.map((sub, index) => (
                    <div 
                      key={sub.id} 
                      id={`sub-${sub.id}`}
                      className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100"
                    >
                      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
                        <span 
                          className="flex items-center justify-center w-7 h-7 rounded-full text-white text-sm font-bold shrink-0"
                          style={{ backgroundColor: '#E4007C' }}
                        >
                          {index + 1}
                        </span>
                        <h3 className="text-base font-bold text-gray-800">{sub.title}</h3>
                      </div>
                      <div className="px-4 py-3">
                        <SubsectionContent subsection={sub} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </main>
      </div>
    </div>
  );
}
