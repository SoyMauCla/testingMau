import { useEffect, useState } from 'react';
import type { MDCSummaryData } from '@/types/summaryData';

const PropuestaPrint = () => {
  const [summaryData, setSummaryData] = useState<MDCSummaryData | null>(null);
  const [projectionYears] = useState(1);

  useEffect(() => {
    loadSummaryData();
  }, []);

  const loadSummaryData = () => {
    const data: MDCSummaryData = {
      hotelesXcaret: null,
      xperience365: null,
      rci: null,
      signature: null,
      proyeccion: null,
      flyback: null,
      xhare: null,
      tipoCambio: null,
      monedaDetectada: 'USD'
    };

    // Cargar datos de Hoteles Xcaret
    const socioData = localStorage.getItem('mdc_summary_socio');
    if (socioData) {
      try {
        const parsed = JSON.parse(socioData);
        data.hotelesXcaret = {
          precioNoSocio: parsed.precioNoSocio || 0,
          precioSocio: parsed.precioSocio || 0,
          noches: parsed.noches || 0,
          personas: parsed.personas || 0,
          totalNoSocio: parsed.totalNoSocio || 0,
          totalSocio: parsed.totalSocio || 0,
          ahorro: parsed.ahorro || 0,
          moneda: parsed.moneda || 'USD'
        };
      } catch (e) {}
    }

    // Cargar datos de X365
    const x365Data = localStorage.getItem('mdc_summary_x365');
    if (x365Data) {
      try {
        const parsed = JSON.parse(x365Data);
        data.xperience365 = {
          gastoAnual: parsed.gastoAnual || 0,
          porcentajeAhorro: parsed.porcentajeAhorro || 0,
          ahorro: parsed.ahorro || 0,
          moneda: parsed.moneda || 'USD'
        };
        
        // Detectar moneda basado en el gasto anual
        if (parsed.gastoAnual > 29000) {
          data.monedaDetectada = 'MXN';
        }
      } catch (e) {}
    }

    // Cargar tipo de cambio si existe
    const tipoCambioData = localStorage.getItem('mdc_tipo_cambio');
    if (tipoCambioData) {
      try {
        data.tipoCambio = parseFloat(tipoCambioData);
      } catch (e) {}
    }

    // Cargar datos de RCI - SOLO si tiene semanas > 0
    const rciData = localStorage.getItem('mdc_summary_rci');
    if (rciData) {
      try {
        const parsed = JSON.parse(rciData);
        if (parsed.semanas && parsed.semanas > 0) {
          const basePublico = 4000;
          const baseSocio = 818;
          const semanas = parsed.semanas;
          
          data.rci = {
            semanas,
            precioPublico: basePublico,
            precioSocio: baseSocio,
            totalNoSocio: basePublico * semanas,
            totalSocio: baseSocio * semanas,
            ahorro: (basePublico - baseSocio) * semanas
          };
        }
      } catch (e) {}
    }

    // Cargar datos de Signature - SOLO si tiene semanas > 0
    const signatureData = localStorage.getItem('mdc_summary_signature');
    if (signatureData) {
      try {
        const parsed = JSON.parse(signatureData);
        if (parsed.semanas && parsed.semanas > 0) {
          const basePublico = 12500;
          const baseSocio = 1970;
          const semanas = parsed.semanas;
          
          data.signature = {
            semanas,
            precioPublico: basePublico,
            precioSocio: baseSocio,
            totalNoSocio: basePublico * semanas,
            totalSocio: baseSocio * semanas,
            ahorro: (basePublico - baseSocio) * semanas
          };
        }
      } catch (e) {}
    }

    // Cargar datos de Proyección Vacacional
    const proyeccionData = localStorage.getItem('mdc_vacation_projection');
    if (proyeccionData) {
      try {
        const parsed = JSON.parse(proyeccionData);
        
        let gastoAcumulado = 0;
        const years = parsed.years || 10;
        const spendToday = parsed.spendToday || 0;
        const inflation = parsed.inflation || 0;
        
        for (let i = 1; i <= years; i++) {
          gastoAcumulado += spendToday * Math.pow(1 + inflation / 100, i - 1);
        }
        
        const xcaretTool = parsed.tools?.find((t: any) => t.key === 'xcaret');
        const x365Tool = parsed.tools?.find((t: any) => t.key === 'xperience365');
        const rciTool = parsed.tools?.find((t: any) => t.key === 'rci');
        const signatureTool = parsed.tools?.find((t: any) => t.key === 'signature');
        
        data.proyeccion = {
          gastoActual: spendToday,
          años: years,
          inflacion: inflation,
          gastoAcumulado: Math.round(gastoAcumulado),
          beneficiarios: parsed.beneficiaries || 0,
          nochesDistribucion: {
            xcaret: xcaretTool?.nights || 0,
            x365: x365Tool?.nights || 0,
            rci: rciTool?.weeks || 0,
            signature: signatureTool?.weeks || 0
          }
        };
      } catch (e) {
        console.error('Error loading proyeccion data:', e);
      }
    }

    // Cargar datos de FlyBack y XHARE desde proposal
    const proposalData = localStorage.getItem('proposal');
    if (proposalData) {
      try {
        const proposal = JSON.parse(proposalData);
        
        const flybackItem = proposal.find((item: any) => item.producto === 'FlyBack');
        if (flybackItem) {
          data.flyback = {
            activo: true,
            retornoPorAño: 500,
            añosAplicables: 10,
            retornoTotal: 5000
          };
        }
        
        const xhareItem = proposal.find((item: any) => item.producto === 'XHARE');
        if (xhareItem && xhareItem.ahorro) {
          data.xhare = {
            hospedados: 0,
            sociosEstimados: 0,
            nochesInvitacion: 0,
            nochesSocios: 0,
            nochesGratis: 0,
            valorNoches: xhareItem.ahorro
          };
        }
      } catch (e) {}
    }

    setSummaryData(data);
  };

  const formatCurrency = (num: number) => `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const calculateTotalSavings = () => {
    if (!summaryData) return 0;
    let total = 0;
    if (summaryData.hotelesXcaret) total += summaryData.hotelesXcaret.ahorro;
    if (summaryData.xperience365) total += summaryData.xperience365.ahorro;
    if (summaryData.rci) {
      const ahorroRci = summaryData.tipoCambio
        ? summaryData.rci.ahorro * summaryData.tipoCambio
        : summaryData.rci.ahorro;
      total += ahorroRci;
    }
    if (summaryData.signature) {
      const ahorroSignature = summaryData.tipoCambio
        ? summaryData.signature.ahorro * summaryData.tipoCambio
        : summaryData.signature.ahorro;
      total += ahorroSignature;
    }
    return total * projectionYears;
  };

  const calculateTotalNoSocio = () => {
    if (!summaryData) return 0;
    let total = 0;
    if (summaryData.hotelesXcaret) total += summaryData.hotelesXcaret.totalNoSocio;
    if (summaryData.xperience365) total += summaryData.xperience365.gastoAnual;
    if (summaryData.rci) {
      const totalRci = summaryData.tipoCambio
        ? summaryData.rci.totalNoSocio * summaryData.tipoCambio
        : summaryData.rci.totalNoSocio;
      total += totalRci;
    }
    if (summaryData.signature) {
      const totalSignature = summaryData.tipoCambio
        ? summaryData.signature.totalNoSocio * summaryData.tipoCambio
        : summaryData.signature.totalNoSocio;
      total += totalSignature;
    }
    return total * projectionYears;
  };

  const calculateROI = () => {
    const annualSavings = calculateTotalSavings(); // Ahorro anual
    const tenYearSavings = annualSavings * 10; // Ahorro a 10 años
    const flybackValueUSD = summaryData?.flyback?.retornoTotal || 0; // $5,000 USD
    const flybackValue = summaryData?.tipoCambio ? flybackValueUSD * summaryData.tipoCambio : flybackValueUSD;
    const xhareValueUSD = summaryData?.xhare?.valorNoches || 0;
    const xhareValue = summaryData?.tipoCambio ? xhareValueUSD * summaryData.tipoCambio : xhareValueUSD;
    return tenYearSavings + flybackValue + xhareValue;
  };

  const handlePrint = () => {
    window.print();
  };

  if (!summaryData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando resumen ejecutivo...</p>
        </div>
      </div>
    );
  }

  const moneda = summaryData.monedaDetectada;
  const currency = moneda === 'MXN' ? 'MXN' : 'USD';

  return (
    <div className="min-h-screen bg-white">
      <style>{`
        @media print {
          @page {
            size: letter portrait;
            margin: 0.5in;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header con Logo y Botón de Exportar */}
      <div className="p-6 border-b flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <img src="/assets/logos/logo-mdc-principal.png" alt="MDC" className="h-12" />
          <div>
            <h1 className="text-2xl font-bold">Resumen Ejecutivo MDC</h1>
            <p className="text-sm text-gray-600">Fecha: {new Date().toLocaleDateString('es-MX')}</p>
          </div>
        </div>
        <button 
          onClick={handlePrint}
          className="px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-colors shadow-lg"
        >
          📄 Exportar PDF
        </button>
      </div>

      {/* Contenido Principal */}
      <div className="p-8 max-w-[8.5in] mx-auto" style={{ fontSize: '14pt' }}>
        
        {/* HOTELES XCARET */}
        {summaryData.hotelesXcaret && (
          <div className="mb-6 border-2 border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 border-b-2 border-gray-300">
              <h2 className="font-bold text-base">🏨 HOTELES XCARET</h2>
              <p className="text-xs text-gray-600">
                {summaryData.hotelesXcaret.noches} noches × {summaryData.hotelesXcaret.personas} personas
              </p>
            </div>
            <div className="grid grid-cols-2">
              {/* NO SOCIO */}
              <div className="p-4 bg-gray-50 border-r-2 border-gray-300">
                <div className="text-center mb-2">
                  <span className="text-lg">❌</span>
                  <p className="font-semibold text-sm">NO SOCIO</p>
                </div>
                <p className="text-xs mb-1">Precio por persona/noche:</p>
                <p className="font-semibold">{formatCurrency(summaryData.hotelesXcaret.precioNoSocio)} {currency}</p>
                <p className="text-xs mt-2 mb-1">Total:</p>
                <p className="font-bold text-lg">{formatCurrency(summaryData.hotelesXcaret.totalNoSocio)} {currency}</p>
              </div>
              {/* SOCIO MDC */}
              <div className="p-4 bg-green-50">
                <div className="text-center mb-2">
                  <span className="text-lg">✅</span>
                  <p className="font-semibold text-sm text-green-700">SOCIO MDC</p>
                </div>
                <p className="text-xs mb-1">Precio por persona/noche:</p>
                <p className="font-semibold text-green-700">{formatCurrency(summaryData.hotelesXcaret.precioSocio)} {currency}</p>
                <p className="text-xs mt-2 mb-1">Total:</p>
                <p className="font-bold text-lg text-green-700">{formatCurrency(summaryData.hotelesXcaret.totalSocio)} {currency}</p>
                <div className="mt-2 pt-2 border-t border-green-300">
                  <p className="text-xs">💰 Ahorro:</p>
                  <p className="font-bold text-green-600">{formatCurrency(summaryData.hotelesXcaret.ahorro)} {currency}</p>
                  <p className="text-xs text-green-600">
                    ({((summaryData.hotelesXcaret.ahorro / summaryData.hotelesXcaret.totalNoSocio) * 100).toFixed(0)}% menos)
                  </p>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 bg-blue-50 text-xs border-t-2 border-gray-300">
              <strong>Garantía del 25%:</strong> Los socios MDC obtienen protección de tarifa garantizada, ahorrando al menos 25% vs. tarifas públicas.
            </div>
          </div>
        )}

        {/* XPERIENCE 365 */}
        {summaryData.xperience365 && (
          <div className="mb-6 border-2 border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 border-b-2 border-gray-300">
              <h2 className="font-bold text-base">✈️ XPERIENCE 365</h2>
              <p className="text-xs text-gray-600">
                Gasto anual: {formatCurrency(summaryData.xperience365.gastoAnual)} {currency} · 
                Descuento: {summaryData.xperience365.porcentajeAhorro}%
              </p>
            </div>
            <div className="grid grid-cols-2">
              {/* NO SOCIO */}
              <div className="p-4 bg-gray-50 border-r-2 border-gray-300">
                <div className="text-center mb-2">
                  <span className="text-lg">❌</span>
                  <p className="font-semibold text-sm">NO SOCIO</p>
                </div>
                <p className="text-xs mb-2">(Precio público con intermediarios)</p>
                <p className="font-bold text-lg">{formatCurrency(summaryData.xperience365.gastoAnual)} {currency}</p>
              </div>
              {/* SOCIO MDC */}
              <div className="p-4 bg-green-50">
                <div className="text-center mb-2">
                  <span className="text-lg">✅</span>
                  <p className="font-semibold text-sm text-green-700">SOCIO MDC</p>
                </div>
                <p className="text-xs mb-2">(Precio mayorista sin intermediarios)</p>
                <p className="font-bold text-lg text-green-700">
                  {formatCurrency(summaryData.xperience365.gastoAnual - summaryData.xperience365.ahorro)} {currency}
                </p>
                <div className="mt-2 pt-2 border-t border-green-300">
                  <p className="text-xs">💰 Ahorro:</p>
                  <p className="font-bold text-green-600">{formatCurrency(summaryData.xperience365.ahorro)} {currency}</p>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 bg-blue-50 text-xs border-t-2 border-gray-300">
              <strong>Ventaja Mayorista:</strong> Acceso directo a precios de mayoreo sin markup de agencias, ahorrando entre 30-50% en cada reserva.
            </div>
          </div>
        )}

        {/* RCI */}
        {summaryData.rci && summaryData.rci.semanas > 0 && (
          <div className="mb-6 border-2 border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 border-b-2 border-gray-300">
              <h2 className="font-bold text-base">🌎 RCI - 5 ESTRELLAS</h2>
              <p className="text-xs text-gray-600">{summaryData.rci.semanas} semana(s) por año</p>
            </div>
            <div className="grid grid-cols-2">
              {/* NO SOCIO */}
              <div className="p-4 bg-gray-50 border-r-2 border-gray-300">
                <div className="text-center mb-2">
                  <span className="text-lg">❌</span>
                  <p className="font-semibold text-sm">NO SOCIO</p>
                </div>
                <p className="text-xs mb-1">Tarifa pública:</p>
                <p className="font-semibold">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.rci.precioPublico * summaryData.tipoCambio
                      : summaryData.rci.precioPublico
                  )}{' '}
                  {currency}/semana
                </p>
                <p className="text-xs mt-2 mb-1">Total anual:</p>
                <p className="font-bold text-lg">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.rci.totalNoSocio * summaryData.tipoCambio
                      : summaryData.rci.totalNoSocio
                  )}{' '}
                  {currency}
                </p>
              </div>
              {/* SOCIO MDC */}
              <div className="p-4 bg-green-50">
                <div className="text-center mb-2">
                  <span className="text-lg">✅</span>
                  <p className="font-semibold text-sm text-green-700">SOCIO MDC</p>
                </div>
                <p className="text-xs mb-1">Tarifa de intercambio:</p>
                <p className="font-semibold text-green-700">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.rci.precioSocio * summaryData.tipoCambio
                      : summaryData.rci.precioSocio
                  )}{' '}
                  {currency}/semana
                </p>
                <p className="text-xs mt-2 mb-1">Total anual:</p>
                <p className="font-bold text-lg text-green-700">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.rci.totalSocio * summaryData.tipoCambio
                      : summaryData.rci.totalSocio
                  )}{' '}
                  {currency}
                </p>
                <div className="mt-2 pt-2 border-t border-green-300">
                  <p className="text-xs">💰 Ahorro:</p>
                  <p className="font-bold text-green-600">
                    {formatCurrency(
                      summaryData.tipoCambio
                        ? summaryData.rci.ahorro * summaryData.tipoCambio
                        : summaryData.rci.ahorro
                    )}{' '}
                    {currency}
                  </p>
                  <p className="text-xs text-green-600">
                    ({((summaryData.rci.ahorro / summaryData.rci.totalNoSocio) * 100).toFixed(0)}% menos)
                  </p>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 bg-blue-50 text-xs border-t-2 border-gray-300">
              <strong>Red Global:</strong> Acceso a más de 4,300 resorts en 110 países con tarifa de intercambio preferencial.
            </div>
          </div>
        )}

        {/* SIGNATURE SELECTION */}
        {summaryData.signature && summaryData.signature.semanas > 0 && (
          <div className="mb-6 border-2 border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 border-b-2 border-gray-300">
              <h2 className="font-bold text-base">💎 SIGNATURE SELECTION</h2>
              <p className="text-xs text-gray-600">{summaryData.signature.semanas} semana(s) por año</p>
            </div>
            <div className="grid grid-cols-2">
              {/* NO SOCIO */}
              <div className="p-4 bg-gray-50 border-r-2 border-gray-300">
                <div className="text-center mb-2">
                  <span className="text-lg">❌</span>
                  <p className="font-semibold text-sm">NO SOCIO</p>
                </div>
                <p className="text-xs mb-1">Tarifa pública 5-diamantes:</p>
                <p className="font-semibold">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.signature.precioPublico * summaryData.tipoCambio
                      : summaryData.signature.precioPublico
                  )}{' '}
                  {currency}/semana
                </p>
                <p className="text-xs mt-2 mb-1">Total anual:</p>
                <p className="font-bold text-lg">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.signature.totalNoSocio * summaryData.tipoCambio
                      : summaryData.signature.totalNoSocio
                  )}{' '}
                  {currency}
                </p>
              </div>
              {/* SOCIO MDC */}
              <div className="p-4 bg-green-50">
                <div className="text-center mb-2">
                  <span className="text-lg">✅</span>
                  <p className="font-semibold text-sm text-green-700">SOCIO MDC</p>
                </div>
                <p className="text-xs mb-1">Tarifa de intercambio:</p>
                <p className="font-semibold text-green-700">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.signature.precioSocio * summaryData.tipoCambio
                      : summaryData.signature.precioSocio
                  )}{' '}
                  {currency}/semana
                </p>
                <p className="text-xs mt-2 mb-1">Total anual:</p>
                <p className="font-bold text-lg text-green-700">
                  {formatCurrency(
                    summaryData.tipoCambio
                      ? summaryData.signature.totalSocio * summaryData.tipoCambio
                      : summaryData.signature.totalSocio
                  )}{' '}
                  {currency}
                </p>
                <div className="mt-2 pt-2 border-t border-green-300">
                  <p className="text-xs">💰 Ahorro:</p>
                  <p className="font-bold text-green-600">
                    {formatCurrency(
                      summaryData.tipoCambio
                        ? summaryData.signature.ahorro * summaryData.tipoCambio
                        : summaryData.signature.ahorro
                    )}{' '}
                    {currency}
                  </p>
                  <p className="text-xs text-green-600">
                    ({((summaryData.signature.ahorro / summaryData.signature.totalNoSocio) * 100).toFixed(0)}% menos)
                  </p>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 bg-blue-50 text-xs border-t-2 border-gray-300">
              <strong>Lujo Exclusivo:</strong> Acceso a resorts 5-diamantes con nivel de servicio y amenidades premium a una fracción del costo público.
            </div>
          </div>
        )}

        {/* PROYECCIÓN VACACIONAL */}
        {summaryData.proyeccion && (
          <div className="mb-6 border-2 border-blue-300 rounded-lg p-4 bg-blue-50">
            <h2 className="font-bold text-base mb-2">📊 PROYECCIÓN VACACIONAL</h2>
            <div className="text-xs space-y-1">
              <p><strong>Gasto actual:</strong> {formatCurrency(summaryData.proyeccion.gastoActual)} {currency}/año</p>
              <p><strong>Proyección:</strong> {summaryData.proyeccion.años} años con {summaryData.proyeccion.inflacion}% inflación anual</p>
              <p><strong>Gasto acumulado proyectado:</strong> {formatCurrency(summaryData.proyeccion.gastoAcumulado)} {currency}</p>
              <p><strong>Beneficiarios:</strong> Titular + {summaryData.proyeccion.beneficiarios} invitados</p>
              <p><strong>Distribución anual de noches:</strong></p>
              <ul className="ml-4">
                {summaryData.proyeccion.nochesDistribucion.xcaret > 0 && (
                  <li>• Hoteles Xcaret: {summaryData.proyeccion.nochesDistribucion.xcaret} noches</li>
                )}
                {summaryData.proyeccion.nochesDistribucion.x365 > 0 && (
                  <li>• Xperience365: {summaryData.proyeccion.nochesDistribucion.x365} noches</li>
                )}
                {summaryData.proyeccion.nochesDistribucion.rci > 0 && (
                  <li>• RCI: {summaryData.proyeccion.nochesDistribucion.rci} semanas</li>
                )}
                {summaryData.proyeccion.nochesDistribucion.signature > 0 && (
                  <li>• Signature: {summaryData.proyeccion.nochesDistribucion.signature} semanas</li>
                )}
              </ul>
            </div>
          </div>
        )}

        {/* RESUMEN TOTAL */}
        <div className="mb-6 border-2 border-gray-400 rounded-lg overflow-hidden">
          <div className="bg-gray-200 px-4 py-2 text-center border-b-2 border-gray-400">
            <h2 className="font-bold text-lg">COMPARACIÓN ANUAL</h2>
          </div>
          <div className="grid grid-cols-2">
            {/* TOTAL NO SOCIO */}
            <div className="p-4 bg-gray-50 border-r-2 border-gray-400 text-center">
              <span className="text-2xl mb-2 block">❌</span>
              <p className="font-semibold mb-2">TOTAL NO SOCIO</p>
              <p className="font-bold text-2xl">{formatCurrency(calculateTotalNoSocio())} {currency}</p>
            </div>
            {/* TOTAL SOCIO */}
            <div className="p-4 bg-green-50 text-center">
              <span className="text-2xl mb-2 block">✅</span>
              <p className="font-semibold text-green-700 mb-2">TOTAL SOCIO MDC</p>
              <p className="font-bold text-2xl text-green-700">
                {formatCurrency(calculateTotalNoSocio() - calculateTotalSavings())} {currency}
              </p>
              <div className="mt-3 pt-3 border-t-2 border-green-300">
                <p className="text-sm">💰 AHORRO ANUAL:</p>
                <p className="font-bold text-3xl text-green-600">{formatCurrency(calculateTotalSavings())} {currency}</p>
                <p className="text-sm text-green-600 mt-1">
                  ({((calculateTotalSavings() / calculateTotalNoSocio()) * 100).toFixed(0)}% de ahorro)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* BENEFICIOS ADICIONALES */}
        {(summaryData.flyback || summaryData.xhare) && (
          <div className="mb-6 border-2 border-yellow-300 rounded-lg p-4 bg-yellow-50">
            <h2 className="font-bold text-base mb-2">🎁 BENEFICIOS ADICIONALES</h2>
            <div className="text-xs space-y-2">
              {summaryData.flyback && (
                <div>
                  <p><strong>FlyBack:</strong> Reembolso anual de ${summaryData.flyback.retornoPorAño} USD por {summaryData.flyback.añosAplicables} años</p>
                  <p className="ml-4 text-green-600">
                    Total: {summaryData.tipoCambio 
                      ? `${formatCurrency(summaryData.flyback.retornoTotal * summaryData.tipoCambio)} MXN` 
                      : `${formatCurrency(summaryData.flyback.retornoTotal)} USD`}
                  </p>
                </div>
              )}
              {summaryData.xhare && (
                <div>
                  <p><strong>XHARE:</strong> Valor de noches gratuitas generadas</p>
                  <p className="ml-4 text-green-600">
                    Valor estimado: {summaryData.tipoCambio 
                      ? `${formatCurrency(summaryData.xhare.valorNoches * summaryData.tipoCambio)} MXN` 
                      : `${formatCurrency(summaryData.xhare.valorNoches)} USD`}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ROI 10 AÑOS */}
        <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50 text-center">
          <h2 className="font-bold text-lg mb-2">📈 RETORNO DE INVERSIÓN (10 AÑOS)</h2>
          <p className="text-xs mb-2">Ahorro acumulado + Beneficios adicionales</p>
          <p className="font-bold text-4xl text-green-600">{formatCurrency(calculateROI())} {currency}</p>
          <p className="text-xs mt-2 text-gray-600">
            Este monto representa el valor total recuperado vs. costos de no-socio a 10 años
          </p>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t text-center text-xs text-gray-600">
          <p><strong>MDC Membership Development Consultant</strong></p>
          <p>Documento generado el {new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
    </div>
  );
};

export default PropuestaPrint;