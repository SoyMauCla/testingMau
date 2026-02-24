// Componente para configurar Certificados de Regreso (Semanas Premium)
// Cada certificado puede tener noches individuales, hotel y genera recuperación de base

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Trash2, Hotel, Moon, Ticket, AlertTriangle, TrendingUp, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ReturnCertificate, PremiumCertificateHotel } from '@/types/incentives';
import { 
  COMMISSION_ENGINE_V2,
  calculateNightRecovery,
  getAuthorizedNights,
} from '@/data/incentivesPolicy';

export interface ReturnCertificatesConfiguratorProps {
  levelId: string;
  gema: string;
  certificates: ReturnCertificate[];
  onAddCertificate: () => void;
  onRemoveCertificate: (id: string) => void;
  onUpdateCertificate: (id: string, updates: Partial<ReturnCertificate>) => void;
  disabled?: boolean;
}

export const ReturnCertificatesConfigurator: React.FC<ReturnCertificatesConfiguratorProps> = ({
  levelId,
  gema,
  certificates,
  onAddCertificate,
  onRemoveCertificate,
  onUpdateCertificate,
  disabled = false,
}) => {
  // Calcular totales y recuperación
  const totals = useMemo(() => {
    const authorizedNights = getAuthorizedNights(levelId);
    const totalAwardedNights = certificates.reduce((sum, cert) => sum + cert.nights, 0);
    const recovery = calculateNightRecovery(levelId, gema, totalAwardedNights);
    
    return { 
      authorizedNights,
      awardedNights: totalAwardedNights,
      savedNights: recovery.savedNights,
      recoveryAmount: recovery.recoveryAmount,
      recoveryRate: recovery.recoveryRate,
      adjustedBase: recovery.adjustedBase,
      baseFromTable: recovery.baseFromTable,
    };
  }, [certificates, levelId, gema]);

  const hasCertificates = certificates.length > 0;
  const hasAuthorizedNights = totals.authorizedNights > 0;
  const isOverLimit = totals.awardedNights > totals.authorizedNights;

  // Verificar si es nivel Elite
  const eliteLevels: readonly string[] = COMMISSION_ENGINE_V2.eliteLevels;
  const isElite = eliteLevels.includes(gema);

  // Si no hay noches autorizadas para este nivel, no mostrar el configurador
  if (!hasAuthorizedNights) {
    return (
      <div className="rounded-xl border-2 border-dashed p-4 bg-muted/20 border-muted">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Ticket className="h-4 w-4" />
          <span className="text-sm">Certificados de Regreso no disponibles para este nivel</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border-2 border-dashed p-4 space-y-3 transition-all ${
      hasCertificates 
        ? isOverLimit 
          ? 'border-amber-400 bg-gradient-to-r from-amber-50 to-orange-50 shadow-md' 
          : 'border-emerald-400 bg-gradient-to-r from-emerald-50 to-teal-50 shadow-md'
        : 'border-muted bg-muted/20'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${hasCertificates ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'}`}>
            <Ticket className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm">Certificados de Regreso</p>
              <Badge variant="outline" className={`text-[10px] ${isElite ? 'border-blue-400 text-blue-600' : 'border-emerald-300 text-emerald-600'}`}>
                {isElite ? 'Elite' : 'Standard'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Autorizadas: {totals.authorizedNights} noches ({Math.floor(totals.authorizedNights / 7)} semanas)
            </p>
          </div>
        </div>

        {/* Botón agregar certificado */}
        <Button
          variant={hasCertificates ? "outline" : "default"}
          size="sm"
          onClick={onAddCertificate}
          disabled={disabled}
          className="gap-1"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Agregar Certificado</span>
        </Button>
      </div>

      {/* KPIs de Noches */}
      {hasCertificates && (
        <div className="grid grid-cols-3 gap-2 p-2 bg-white/60 rounded-lg">
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">Autorizadas</p>
            <p className="text-lg font-bold text-slate-700">{totals.authorizedNights}</p>
          </div>
          <div className="text-center border-x">
            <p className="text-[10px] text-muted-foreground">Otorgadas</p>
            <p className={`text-lg font-bold ${isOverLimit ? 'text-amber-600' : 'text-slate-700'}`}>
              {totals.awardedNights}
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">Ahorradas</p>
            <p className={`text-lg font-bold ${totals.savedNights > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
              {totals.savedNights}
            </p>
          </div>
        </div>
      )}

      {/* Warning si excede */}
      {isOverLimit && (
        <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
          <p className="text-xs text-amber-600">
            Estás otorgando {totals.awardedNights - totals.authorizedNights} noches más de las autorizadas
          </p>
        </div>
      )}

      {/* Lista de certificados */}
      <AnimatePresence mode="popLayout">
        {certificates.map((cert, index) => (
          <CertificateCard
            key={cert.id}
            certificate={cert}
            index={index}
            onRemove={() => onRemoveCertificate(cert.id)}
            onUpdate={(updates) => onUpdateCertificate(cert.id, updates)}
            disabled={disabled}
          />
        ))}
      </AnimatePresence>

      {/* Placeholder si no hay certificados */}
      {!hasCertificates && (
        <div className="text-center py-6 text-muted-foreground">
          <Ticket className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Click en "Agregar Certificado" para configurar noches de regreso</p>
          <p className="text-xs opacity-70">Cada certificado puede tener de 1 a 14 noches</p>
        </div>
      )}

      {/* Resumen de Recuperación */}
      {hasCertificates && totals.savedNights > 0 && (
        <motion.div 
          className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-lg p-3 border border-emerald-200"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-semibold text-emerald-800">Recuperación de Base Comisionable</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-emerald-600">
                {totals.savedNights} noches × ${totals.recoveryRate.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-emerald-700">
                +${totals.recoveryAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-emerald-200 flex justify-between">
            <span className="text-xs text-emerald-600">Base Ajustada:</span>
            <span className="font-bold text-emerald-800">
              ${totals.adjustedBase.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
            </span>
          </div>
        </motion.div>
      )}

      {/* Total de certificados */}
      {hasCertificates && (
        <motion.div 
          className="bg-slate-100/80 rounded-lg p-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-slate-700">
              Total: {certificates.length} certificado{certificates.length !== 1 ? 's' : ''}
            </span>
            <div className="text-right">
              <p className="text-lg font-bold text-slate-700">
                {totals.awardedNights} noches
              </p>
              <p className="text-xs text-slate-500">
                {Math.floor(totals.awardedNights / 7)} semanas + {totals.awardedNights % 7} noches
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Componente individual de tarjeta de certificado
interface CertificateCardProps {
  certificate: ReturnCertificate;
  index: number;
  onRemove: () => void;
  onUpdate: (updates: Partial<ReturnCertificate>) => void;
  disabled?: boolean;
}

const CertificateCard: React.FC<CertificateCardProps> = ({
  certificate,
  index,
  onRemove,
  onUpdate,
  disabled = false,
}) => {
  const hotelColor = certificate.hotel === 'XCARET_MEXICO' 
    ? 'border-pink-300 bg-pink-50' 
    : 'border-blue-300 bg-blue-50';

  // Calcular semanas + noches
  const weeks = Math.floor(certificate.nights / 7);
  const extraNights = certificate.nights % 7;
  const weeksLabel = weeks > 0 
    ? `${weeks} semana${weeks > 1 ? 's' : ''}${extraNights > 0 ? ` + ${extraNights} noches` : ''}`
    : `${certificate.nights} noches`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`${hotelColor} border-2`}>
        <CardContent className="p-3 space-y-3">
          {/* Header del certificado */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4" />
              <span className="font-medium text-sm">Certificado {index + 1}</span>
              <Badge variant="secondary" className="text-[10px]">
                {weeksLabel}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50"
              onClick={onRemove}
              disabled={disabled}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Noches y Hotel en una fila */}
          <div className="grid grid-cols-3 gap-2">
            {/* Noches */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Moon className="h-3 w-3" />
                Noches
              </Label>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 rounded-full"
                  onClick={() => onUpdate({ nights: Math.max(1, certificate.nights - 1) })}
                  disabled={disabled || certificate.nights <= 1}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={certificate.nights}
                  onChange={e => onUpdate({ nights: Math.max(1, Math.min(14, parseInt(e.target.value) || 1)) })}
                  className="w-10 text-center h-7 font-bold text-sm p-0"
                  min={1}
                  max={14}
                  disabled={disabled}
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 rounded-full"
                  onClick={() => onUpdate({ nights: Math.min(14, certificate.nights + 1) })}
                  disabled={disabled || certificate.nights >= 14}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Hotel */}
            <div className="col-span-2 space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Hotel className="h-3 w-3" />
                Hotel
              </Label>
              <div className="flex gap-1">
                <Button
                  variant={certificate.hotel === 'XCARET_MEXICO' ? 'default' : 'outline'}
                  size="sm"
                  className={`flex-1 h-8 text-xs ${certificate.hotel === 'XCARET_MEXICO' ? 'bg-pink-500 hover:bg-pink-600' : ''}`}
                  onClick={() => onUpdate({ hotel: 'XCARET_MEXICO' })}
                  disabled={disabled}
                >
                  México
                </Button>
                <Button
                  variant={certificate.hotel === 'XCARET_ARTE' ? 'default' : 'outline'}
                  size="sm"
                  className={`flex-1 h-8 text-xs ${certificate.hotel === 'XCARET_ARTE' ? 'bg-blue-500 hover:bg-blue-600' : ''}`}
                  onClick={() => onUpdate({ hotel: 'XCARET_ARTE' })}
                  disabled={disabled}
                >
                  Arte
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ReturnCertificatesConfigurator;
