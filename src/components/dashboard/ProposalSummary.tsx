import { useState, useEffect } from 'react';
import { X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { MDCSummaryData } from '@/types/summaryData';
import { loadToolData } from '@/utils/mesaStorage';

interface ProposalSummaryProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProposalSummary = ({ isOpen, onClose }: ProposalSummaryProps) => {
  const [summaryData, setSummaryData] = useState<MDCSummaryData | null>(null);
  const [showExchangeDialog, setShowExchangeDialog] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(20);
  const [projectionYears, setProjectionYears] = useState(1);

  useEffect(() => {
    if (isOpen) {
      loadSummaryData();
    }
  }, [isOpen]);

  const loadSummaryData = () => {
    // Use mesa-aware loading - will use prefixed keys if in mesa context
    const socioData = loadToolData<any>('mdc_summary_socio');
    const x365Data = loadToolData<any>('mdc_summary_x365');
    const rciData = loadToolData<any>('mdc_summary_rci');
    const signatureData = loadToolData<any>('mdc_summary_signature');
    const proyeccionData = loadToolData<any>('mdc_vacation_projection');
    const proposalData = loadToolData<any>('proposal');

    // Buscar datos de XHARE en el proposal
    let xhareData = null;
    if (proposalData && Array.isArray(proposalData)) {
      const xhareItem = proposalData.find((item: any) => item.producto === 'XHARE');
      if (xhareItem) {
        const hospedados = xhareItem.hospedados || 0;
        const sociosEstimados = xhareItem.socios_estimados || 0;
        const nochesInvitacion = hospedados; // 1 noche por persona invitada
        const nochesSocios = sociosEstimados * 3; // 3 noches por socio
        const totalNoches = nochesInvitacion + nochesSocios;
        const valorPorNoche = 1000; // USD
        const valorTotalUSD = totalNoches * valorPorNoche;
        
        xhareData = {
          hospedados: hospedados,
          sociosEstimados: sociosEstimados,
          nochesInvitacion: nochesInvitacion,
          nochesSocios: nochesSocios,
          nochesGratis: totalNoches,
          valorNoches: valorTotalUSD
        };
      }
    }

    // Buscar datos de FlyBack en el proposal
    let flybackData = null;
    if (proposalData && Array.isArray(proposalData)) {
      const flybackItem = proposalData.find((item: any) => item.producto === 'FlyBack');
      if (flybackItem) {
        flybackData = {
          activo: true,
          retornoPorAño: 500,
          añosAplicables: 10,
          retornoTotal: 5000
        };
      }
    }

    const data: MDCSummaryData = {
      hotelesXcaret: socioData || null,
      xperience365: x365Data || null,
      rci: rciData || null,
      signature: signatureData || null,
      proyeccion: proyeccionData?.summaryFormat || null,
      flyback: flybackData,
      xhare: xhareData,
      tipoCambio: null,
      monedaDetectada: 'USD'
    };

    // Detectar si X365 está en MXN (gasto > 29000)
    if (data.xperience365 && data.xperience365.gastoAnual > 29000) {
      data.monedaDetectada = 'MXN';
      setShowExchangeDialog(true);
    }

    setSummaryData(data);
  };

  const applyExchangeRate = () => {
    if (!summaryData) return;
    
    const updated = { ...summaryData, tipoCambio: exchangeRate };
    setSummaryData(updated);
    localStorage.setItem('mdc_tipo_cambio', String(exchangeRate));
    setShowExchangeDialog(false);
  };

  const formatCurrency = (amount: number, convertWithExchange: boolean = false): string => {
    // convertWithExchange = true SOLO para RCI, Signature, FlyBack, XHARE (valores en USD que necesitan conversión)
    // convertWithExchange = false para Hoteles Xcaret, Xperience365, Proyección (ya están en moneda del cliente)
    const finalAmount = convertWithExchange && summaryData?.tipoCambio ? amount * summaryData.tipoCambio : amount;
    
    // El símbolo depende del contexto:
    // - Si hay tipoCambio y es valor convertido → MXN
    // - Si hay tipoCambio pero NO es valor convertido → mantener moneda original (MXN del cliente)
    // - Si no hay tipoCambio → USD
    const symbol = summaryData?.tipoCambio ? 'MXN' : 'USD';
    return `$${finalAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ${symbol}`;
  };

  const calculateTotalSavings = (): number => {
    if (!summaryData) return 0;
    
    let total = 0;
    if (summaryData.hotelesXcaret) {
      const ahorro = summaryData.hotelesXcaret.ahorro;
      total += ahorro;
    }
    if (summaryData.xperience365) {
      const ahorro = summaryData.xperience365.ahorro;
      total += ahorro;
    }
    if (summaryData.rci) {
      const ahorro = summaryData.tipoCambio ? summaryData.rci.ahorro * summaryData.tipoCambio : summaryData.rci.ahorro;
      total += ahorro;
    }
    if (summaryData.signature) {
      const ahorro = summaryData.tipoCambio ? summaryData.signature.ahorro * summaryData.tipoCambio : summaryData.signature.ahorro;
      total += ahorro;
    }
    
    return total * projectionYears;
  };

  const calculateTotalNoSocio = (): number => {
    if (!summaryData) return 0;
    let total = 0;
    if (summaryData.hotelesXcaret) total += summaryData.hotelesXcaret.totalNoSocio;
    if (summaryData.xperience365) total += summaryData.xperience365.gastoAnual;
    if (summaryData.rci) {
      const amount = summaryData.tipoCambio ? summaryData.rci.totalNoSocio * summaryData.tipoCambio : summaryData.rci.totalNoSocio;
      total += amount;
    }
    if (summaryData.signature) {
      const amount = summaryData.tipoCambio ? summaryData.signature.totalNoSocio * summaryData.tipoCambio : summaryData.signature.totalNoSocio;
      total += amount;
    }
    return total * projectionYears;
  };

  const calculateTotalSocio = (): number => {
    if (!summaryData) return 0;
    let total = 0;
    if (summaryData.hotelesXcaret) total += summaryData.hotelesXcaret.totalSocio;
    if (summaryData.xperience365) total += (summaryData.xperience365.gastoAnual - summaryData.xperience365.ahorro);
    if (summaryData.rci) {
      const amount = summaryData.tipoCambio ? summaryData.rci.totalSocio * summaryData.tipoCambio : summaryData.rci.totalSocio;
      total += amount;
    }
    if (summaryData.signature) {
      const amount = summaryData.tipoCambio ? summaryData.signature.totalSocio * summaryData.tipoCambio : summaryData.signature.totalSocio;
      total += amount;
    }
    return total * projectionYears;
  };

  const calculateSavingsPercentage = (): number => {
    const totalNoSocio = calculateTotalNoSocio();
    if (totalNoSocio === 0) return 0;
    return Math.round((calculateTotalSavings() / totalNoSocio) * 100);
  };

  const hasAnyData = summaryData && (
    summaryData.hotelesXcaret ||
    summaryData.xperience365 ||
    summaryData.rci ||
    summaryData.signature
  );

  const handleGeneratePrint = () => {
    window.open('/propuesta-print', '_blank');
  };

  if (!summaryData) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto p-0">
          <div className="bg-white border-b px-6 py-4">
            <DialogHeader>
              <div className="flex items-center justify-center gap-3 mb-2">
                <img src="/assets/logos/logo-mdc-principal.png" alt="Mexico Destination Club" className="h-12 w-auto" />
              </div>
              <DialogTitle className="text-2xl font-bold text-center">
                📊 Resumen Ejecutivo
              </DialogTitle>
              <p className="text-sm text-muted-foreground text-center mb-4">
                Comparación profesional según tus preferencias de viaje
              </p>
              <div className="flex items-center justify-center gap-4 print:hidden">
                <label className="text-sm font-medium">Proyección a:</label>
                <Input
                  type="number"
                  min="1"
                  max="30"
                  value={projectionYears}
                  onChange={(e) => setProjectionYears(Math.max(1, Math.min(30, Number(e.target.value))))}
                  className="w-20 text-center"
                />
                <span className="text-sm font-medium">año{projectionYears > 1 ? 's' : ''}</span>
                <Button
                  onClick={handleGeneratePrint}
                  className="ml-4 gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
                >
                  <FileText className="h-4 w-4" />
                  🖨️ Generar Propuesta para Imprimir
                </Button>
              </div>
            </DialogHeader>
          </div>

          {!hasAnyData ? (
            <div className="p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-semibold mb-2">No hay datos disponibles</h3>
              <p className="text-muted-foreground">
                Utiliza las herramientas del dashboard para generar cálculos y ver tu resumen ejecutivo.
              </p>
            </div>
          ) : (
            <div className="p-6 space-y-8">
              {/* Layout por filas: cada herramienta con sus dos columnas alineadas */}
              <div className="space-y-6">
                {/* Hoteles Xcaret */}
                {summaryData.hotelesXcaret && (
                  <div className="bg-gradient-to-r from-slate-50 to-green-50 rounded-xl p-4 border-2 border-slate-300">
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <img src="/assets/logos/logo-xcaret.png" alt="Xcaret" className="h-8 w-auto" />
                      <h3 className="text-lg font-bold">Venir a Hoteles Xcaret</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* NO SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-slate-600">❌ NO SOCIO</span>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm text-muted-foreground">
                            {summaryData.hotelesXcaret.noches} noche(s) × {summaryData.hotelesXcaret.personas} persona(s)
                          </div>
                          <div className="text-sm">
                            <span className="font-medium">Precio por persona por noche:</span>{' '}
                            {formatCurrency(summaryData.hotelesXcaret.precioNoSocio, false)}
                          </div>
                          <div className="text-2xl font-bold text-slate-700 mt-3">
                            Total: {formatCurrency(summaryData.hotelesXcaret.totalNoSocio * projectionYears, false)}
                          </div>
                          {projectionYears > 1 && (
                            <div className="text-xs text-muted-foreground mt-1">
                              ({projectionYears} año(s))
                            </div>
                          )}
                        </div>
                      </div>

                      {/* SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border-2 border-green-500">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-green-700">✅ SOCIO MDC</span>
                        </div>
                        <div className="space-y-3">
                          <div className="text-sm text-muted-foreground">
                            {summaryData.hotelesXcaret.noches} noche(s) × {summaryData.hotelesXcaret.personas} persona(s)
                          </div>
                          <div className="text-sm">
                            <span className="font-medium">Precio por persona por noche:</span>{' '}
                            {formatCurrency(summaryData.hotelesXcaret.precioSocio, false)}
                          </div>
                          
                          <div className="pt-2 border-t border-green-200 space-y-3">
                            <div>
                              <div className="text-2xl font-bold text-green-700">
                                {formatCurrency(summaryData.hotelesXcaret.totalSocio * projectionYears, false)}
                              </div>
                              <div className="text-sm text-muted-foreground italic mt-1">
                                (representa un descuento frente a la tarifa de {formatCurrency(summaryData.hotelesXcaret.totalNoSocio * projectionYears, false)})
                              </div>
                              {projectionYears > 1 && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  ({projectionYears} año(s))
                                </div>
                              )}
                            </div>
                            
                            <div className="pt-2 border-t border-green-200">
                              <div className="text-lg font-semibold text-green-600 mb-3">
                                ✨ Ahorro: {formatCurrency(summaryData.hotelesXcaret.ahorro * projectionYears, false)} ({((summaryData.hotelesXcaret.ahorro / summaryData.hotelesXcaret.totalNoSocio) * 100).toFixed(1)}%)
                              </div>
                              
                              <div className="space-y-2 text-sm text-gray-700">
                                <div className="flex items-start gap-2">
                                  <span className="text-green-600 font-bold">💰</span>
                                  <span className="font-medium">Dando más valor por tu dinero</span>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-green-600 font-bold">✅</span>
                                  <span>Con todo el poder de tu brazalete y sus diferenciadores</span>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-green-600 font-bold">🛡️</span>
                                  <span className="font-semibold">Garantía de socio: 25% de protección en tu tarifa</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Xperience 365 */}
                {summaryData.xperience365 && (
                  <div className="bg-gradient-to-r from-slate-50 to-green-50 rounded-xl p-4 border-2 border-slate-300">
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <img src="/assets/logos/logo-xperience365.png" alt="Xperience 365" className="h-8 w-auto" />
                      <h3 className="text-lg font-bold">Xperience 365</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* NO SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-slate-600">❌ NO SOCIO</span>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm">
                            Tu agencia de viajes con intermediarios
                          </div>
                          <div className="text-sm text-muted-foreground">
                            (Incluye utilidad de compañías mayoristas)
                          </div>
                          <div className="text-2xl font-bold text-slate-700 mt-3">
                            {formatCurrency(summaryData.xperience365.gastoAnual * projectionYears, false)}
                          </div>
                        </div>
                      </div>

                      {/* SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border-2 border-green-500">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-green-700">✅ SOCIO MDC</span>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm">
                            Tu gasto con descuento directo
                          </div>
                          <div className="text-sm text-muted-foreground">
                            (Sin intermediarios = precio mayoreo al menudeo)
                          </div>
                          <div className="text-2xl font-bold text-green-700 mt-3">
                            {formatCurrency(
                              (summaryData.xperience365.gastoAnual - summaryData.xperience365.ahorro) * projectionYears,
                              false
                            )}
                          </div>
                          <div className="text-lg font-semibold text-green-600 mt-2">
                            ✨ Ahorro: {formatCurrency(summaryData.xperience365.ahorro * projectionYears, false)} ({summaryData.xperience365.porcentajeAhorro}%)
                          </div>
                          <div className="mt-4 p-3 bg-green-50 rounded-lg text-xs">
                            💡 Compras directamente sin intermediarios, obteniendo precio de mayoreo al menudeo
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* RCI */}
                {summaryData.rci && (
                  <div className="bg-gradient-to-r from-slate-50 to-green-50 rounded-xl p-4 border-2 border-slate-300">
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <img src="/assets/logos/logo-rci.png" alt="RCI" className="h-8 w-auto" />
                      <h3 className="text-lg font-bold">RCI - Hotel 5 Estrellas</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* NO SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-slate-600">❌ NO SOCIO</span>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm">
                            {summaryData.rci.semanas} semana{summaryData.rci.semanas > 1 ? 's' : ''} en hoteles 5 estrellas
                          </div>
                          <div className="text-sm text-muted-foreground">
                            (7 noches / 8 días en cualquier parte del mundo)
                          </div>
                          <div className="text-sm">
                            Valor de mercado: $4,000 - $6,000 USD por semana
                          </div>
                          <div className="text-sm">
                            {summaryData.rci.semanas} × $4,000 (promedio bajo)
                          </div>
                          <div className="text-2xl font-bold text-slate-700 mt-3">
                            Total: {formatCurrency(summaryData.rci.totalNoSocio * projectionYears, true)}
                          </div>
                        </div>
                      </div>

                      {/* SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border-2 border-green-500">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-green-700">✅ SOCIO MDC</span>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm">
                            {summaryData.rci.semanas} semana{summaryData.rci.semanas > 1 ? 's' : ''} con valor de intercambio
                          </div>
                          <div className="text-sm">
                            {summaryData.rci.semanas} × $818 (costo de intercambio)
                          </div>
                          <div className="text-2xl font-bold text-green-700 mt-3">
                            Total: {formatCurrency(summaryData.rci.totalSocio * projectionYears, true)}
                          </div>
                          <div className="text-lg font-semibold text-green-600 mt-2">
                            ✨ Ahorro: {formatCurrency(summaryData.rci.ahorro * projectionYears, true)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Signature */}
                {summaryData.signature && (
                  <div className="bg-gradient-to-r from-slate-50 to-green-50 rounded-xl p-4 border-2 border-slate-300">
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <img src="/assets/logos/logo-signature.png" alt="Signature" className="h-8 w-auto" />
                      <h3 className="text-lg font-bold">Signature Selection</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* NO SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-slate-600">❌ NO SOCIO</span>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm">
                            {summaryData.signature.semanas} semana{summaryData.signature.semanas > 1 ? 's' : ''} en hoteles 5 diamantes
                          </div>
                          <div className="text-sm text-muted-foreground">
                            (7 noches / 8 días en resorts de lujo mundial)
                          </div>
                          <div className="text-sm">
                            Valor de mercado: $10,000 - $15,000 USD por semana
                          </div>
                          <div className="text-sm">
                            {summaryData.signature.semanas} × $12,500 (promedio común)
                          </div>
                          <div className="text-2xl font-bold text-slate-700 mt-3">
                            Total: {formatCurrency(summaryData.signature.totalNoSocio * projectionYears, true)}
                          </div>
                        </div>
                      </div>

                      {/* SOCIO */}
                      <div className="bg-white rounded-lg p-4 shadow border-2 border-green-500">
                        <div className="text-center mb-3">
                          <span className="text-sm font-bold text-green-700">✅ SOCIO MDC</span>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm">
                            {summaryData.signature.semanas} semana{summaryData.signature.semanas > 1 ? 's' : ''} con valor de intercambio
                          </div>
                          <div className="text-sm">
                            {summaryData.signature.semanas} × $1,970 (costo de intercambio)
                          </div>
                          <div className="text-2xl font-bold text-green-700 mt-3">
                            Total: {formatCurrency(summaryData.signature.totalSocio * projectionYears, true)}
                          </div>
                          <div className="text-lg font-semibold text-green-600 mt-2">
                            ✨ Ahorro: {formatCurrency(summaryData.signature.ahorro * projectionYears, true)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Proyección Vacacional (sin suma) */}
              {summaryData.proyeccion && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-300">
                  <h3 className="text-xl font-bold mb-4 text-center text-blue-700">
                    📊 Tu Proyección Vacacional
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg p-4 text-center">
                      <div className="text-sm text-muted-foreground mb-1">Gasto Actual Anual</div>
                      <div className="text-2xl font-bold">{formatCurrency(summaryData.proyeccion.gastoActual)}</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-center">
                      <div className="text-sm text-muted-foreground mb-1">Proyección a {summaryData.proyeccion.años} años</div>
                      <div className="text-sm">Con {summaryData.proyeccion.inflacion}% inflación</div>
                      <div className="text-2xl font-bold text-blue-600 mt-1">
                        {formatCurrency(summaryData.proyeccion.gastoAcumulado)}
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-center">
                      <div className="text-sm text-muted-foreground mb-1">Beneficiarios</div>
                      <div className="text-2xl font-bold">{summaryData.proyeccion.beneficiarios + 1} personas</div>
                      <div className="text-xs text-muted-foreground">(titular + {summaryData.proyeccion.beneficiarios})</div>
                    </div>
                  </div>
                  <div className="mt-4 bg-white rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Distribución de Noches Planificada:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div className="text-center">
                        <div className="font-medium">Hoteles Xcaret</div>
                        <div className="text-xl font-bold text-blue-600">{summaryData.proyeccion.nochesDistribucion.xcaret}</div>
                        <div className="text-xs text-muted-foreground">noches</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">Xperience365</div>
                        <div className="text-xl font-bold text-blue-600">{summaryData.proyeccion.nochesDistribucion.x365}</div>
                        <div className="text-xs text-muted-foreground">noches</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">RCI</div>
                        <div className="text-xl font-bold text-blue-600">{summaryData.proyeccion.nochesDistribucion.rci}</div>
                        <div className="text-xs text-muted-foreground">semanas</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">Signature</div>
                        <div className="text-xl font-bold text-blue-600">{summaryData.proyeccion.nochesDistribucion.signature}</div>
                        <div className="text-xs text-muted-foreground">semanas</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Resumen Total */}
              <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl p-6 text-white shadow-2xl">
                <h3 className="text-2xl font-bold text-center mb-4">
                  💰 RESUMEN DE AHORRO TOTAL COMO SOCIO MDC
                </h3>
                <div className="text-center mb-3">
                  <p className="text-sm opacity-90">
                    Cálculo basado en tus preferencias de viaje a {projectionYears} año{projectionYears > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex justify-center items-center gap-6 mb-4">
                  <div className="text-center">
                    <div className="text-sm opacity-90">Total como NO Socio</div>
                    <div className="text-2xl font-bold">
                      {formatCurrency(calculateTotalNoSocio(), false)}
                    </div>
                  </div>
                  <div className="text-4xl">-</div>
                  <div className="text-center">
                    <div className="text-sm opacity-90">Total como Socio</div>
                    <div className="text-2xl font-bold">
                      {formatCurrency(calculateTotalSocio(), false)}
                    </div>
                  </div>
                </div>
                <div className="border-t-4 border-white/30 pt-4">
                  <div className="text-center">
                    <div className="text-lg mb-1">AHORRO TOTAL</div>
                    <div className="text-5xl font-black mb-2">
                      ✨ {formatCurrency(calculateTotalSavings(), false)} ✨
                    </div>
                    <div className="text-xl font-bold">
                      {calculateSavingsPercentage()}% de ahorro vs precio regular
                    </div>
                  </div>
                </div>
              </div>

              {/* Beneficios Adicionales de tu Membresía */}
              {(summaryData.flyback || summaryData.xhare) && (
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-300">
                  <h3 className="text-lg font-bold text-center mb-4 text-purple-700">
                    🎁 BENEFICIOS ADICIONALES DE TU MEMBRESÍA
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* FlyBack */}
                    {summaryData.flyback && (
                      <div className="bg-white rounded-lg p-4 shadow border-2 border-purple-200">
                        <div className="flex items-center gap-3 mb-3">
                          <img src="/assets/logos/logo-flyback.png" alt="FlyBack" className="h-8 w-auto" />
                          <h4 className="font-bold text-base">FlyBack</h4>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Retorno por año:</span>
                            <span className="font-semibold">
                              {summaryData.tipoCambio ? (
                                `$${(summaryData.flyback.retornoPorAño * summaryData.tipoCambio).toLocaleString()} MXN`
                              ) : (
                                `$${summaryData.flyback.retornoPorAño} USD`
                              )}
                            </span>
                          </div>
                          <div className="pt-2 border-t">
                            <div className="text-xs text-muted-foreground mb-1">
                              Durante los primeros {summaryData.flyback.añosAplicables} años:
                            </div>
                            <div className="text-xl font-bold text-green-600">
                              {summaryData.tipoCambio ? (
                                `$${(summaryData.flyback.retornoTotal * summaryData.tipoCambio).toLocaleString()} MXN`
                              ) : (
                                `$${summaryData.flyback.retornoTotal.toLocaleString()} USD`
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              de retorno de inversión
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* XHARE */}
                    {summaryData.xhare && (
                      <div className="bg-white rounded-lg p-4 shadow border-2 border-purple-200">
                        <div className="flex items-center gap-3 mb-3">
                          <img src="/assets/logos/logo-xhare.png" alt="XHARE" className="h-8 w-auto" />
                          <h4 className="font-bold text-base">Programa XHARE</h4>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="mb-2">
                            <span className="text-muted-foreground">Te ves invitando a </span>
                            <span className="font-bold text-blue-600">{summaryData.xhare.hospedados} personas</span>
                            <span className="text-muted-foreground">, de las cuales </span>
                            <span className="font-bold text-purple-600">{summaryData.xhare.sociosEstimados} se vuelven socios</span>
                          </div>
                          <div className="bg-gray-50 rounded p-2 space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">• Noches por invitación:</span>
                              <span className="font-semibold">{summaryData.xhare.nochesInvitacion}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">• Noches por nuevos socios ({summaryData.xhare.sociosEstimados} × 3):</span>
                              <span className="font-semibold">{summaryData.xhare.nochesSocios}</span>
                            </div>
                            <div className="flex justify-between text-sm font-bold border-t border-gray-300 pt-1 mt-1">
                              <span>Total noches gratis:</span>
                              <span className="text-blue-600">{summaryData.xhare.nochesGratis}</span>
                            </div>
                          </div>
                          <div className="pt-2">
                            <div className="text-xs text-muted-foreground mb-1">
                              A un valor promedio de <span className="font-semibold">$1,000 USD por noche</span>
                            </div>
                            <div className="text-xl font-bold text-green-600">
                              {summaryData.tipoCambio ? (
                                <>
                                  ${(summaryData.xhare.valorNoches * summaryData.tipoCambio).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} MXN
                                  <div className="text-xs text-muted-foreground font-normal mt-0.5">
                                    (${summaryData.xhare.valorNoches.toLocaleString()} USD × {summaryData.tipoCambio})
                                  </div>
                                </>
                              ) : (
                                `$${summaryData.xhare.valorNoches.toLocaleString()} USD`
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Retorno de Inversión a 10 años */}
              {(summaryData.flyback || summaryData.xhare) && (
                <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl p-6 text-white shadow-2xl">
                  <h3 className="text-2xl font-bold text-center mb-4">
                    📈 RETORNO DE INVERSIÓN A 10 AÑOS
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-white/20 pb-2">
                      <span className="text-sm">Ahorro anual × 10:</span>
                      <span className="font-bold text-lg">
                        {formatCurrency((calculateTotalSavings() / projectionYears) * 10, false)}
                      </span>
                    </div>
                    {summaryData.flyback && (
                      <div className="flex justify-between items-center border-b border-white/20 pb-2">
                        <span className="text-sm">+ FlyBack (10 años):</span>
                        <span className="font-bold text-lg">
                          {summaryData.tipoCambio ? (
                            `$${(summaryData.flyback.retornoTotal * summaryData.tipoCambio).toLocaleString()} MXN`
                          ) : (
                            `$${summaryData.flyback.retornoTotal.toLocaleString()} USD`
                          )}
                        </span>
                      </div>
                    )}
                    {summaryData.xhare && (
                      <div className="flex justify-between items-center border-b border-white/20 pb-2">
                        <span className="text-sm">+ Noches XHARE:</span>
                        <span className="font-bold text-lg">
                          {summaryData.tipoCambio ? (
                            `$${(summaryData.xhare.valorNoches * summaryData.tipoCambio).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} MXN`
                          ) : (
                            `$${summaryData.xhare.valorNoches.toLocaleString()} USD`
                          )}
                        </span>
                      </div>
                    )}
                    <div className="pt-3 border-t-2 border-white/40">
                      <div className="text-center">
                        <div className="text-sm mb-1 opacity-90">RETORNO TOTAL</div>
                        <div className="text-4xl font-black">
                          {(() => {
                            const ahorroAnual = (calculateTotalSavings() / projectionYears) * 10;
                            const flybackUSD = summaryData.flyback?.retornoTotal || 0;
                            const flybackConverted = summaryData.tipoCambio ? flybackUSD * summaryData.tipoCambio : flybackUSD;
                            const xhareUSD = summaryData.xhare?.valorNoches || 0;
                            const xhareConverted = summaryData.tipoCambio ? xhareUSD * summaryData.tipoCambio : xhareUSD;
                            return formatCurrency(ahorroAnual + flybackConverted + xhareConverted, false);
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de Tipo de Cambio */}
      <Dialog open={showExchangeDialog} onOpenChange={setShowExchangeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detectamos moneda en MXN</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Tu gasto vacacional anual parece estar en pesos mexicanos (MXN). Por favor ingresa el tipo de cambio actual para convertir los valores de RCI y Signature a MXN.
            </p>
            <div>
              <label className="text-sm font-medium mb-2 block">Tipo de Cambio (MXN/USD)</label>
              <Input
                type="number"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(Number(e.target.value))}
                placeholder="20"
                min="1"
                step="0.1"
              />
            </div>
            <Button onClick={applyExchangeRate} className="w-full bg-gradient-to-r from-green-600 to-green-700">
              Aplicar Tipo de Cambio
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
