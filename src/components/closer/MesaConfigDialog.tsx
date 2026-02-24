import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, DollarSign, MapPin, Hash, UserCircle } from 'lucide-react';
import type { MesaCloser, CurrencyType } from '@/types/closerMesa';

interface MesaConfigDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mesa: MesaCloser;
  onSave: (updates: Partial<MesaCloser>) => void;
}

export const MesaConfigDialog = ({ isOpen, onClose, mesa, onSave }: MesaConfigDialogProps) => {
  const [numeroMesa, setNumeroMesa] = useState(mesa.numeroMesa || String(mesa.id));
  const [nombreFamilia, setNombreFamilia] = useState(mesa.nombreFamilia);
  const [nombreLiner, setNombreLiner] = useState(mesa.nombreLiner || '');
  const [presupuestoAnual, setPresupuestoAnual] = useState(mesa.presupuestoAnual || 0);
  const [moneda, setMoneda] = useState<CurrencyType>(mesa.moneda || 'USD');
  const [destinos, setDestinos] = useState<string[]>(mesa.destinos.length === 3 ? mesa.destinos : ['', '', '']);

  useEffect(() => {
    if (isOpen) {
      setNumeroMesa(mesa.numeroMesa || String(mesa.id));
      setNombreFamilia(mesa.nombreFamilia);
      setNombreLiner(mesa.nombreLiner || '');
      setPresupuestoAnual(mesa.presupuestoAnual || 0);
      setMoneda(mesa.moneda || 'USD');
      setDestinos(mesa.destinos.length === 3 ? [...mesa.destinos] : ['', '', '']);
    }
  }, [isOpen, mesa]);

  const handleSave = () => {
    onSave({
      numeroMesa,
      nombreFamilia,
      nombreLiner,
      presupuestoAnual,
      moneda,
      destinos,
      isConfigured: nombreFamilia.trim() !== '' && presupuestoAnual > 0,
    });
    onClose();
  };

  const updateDestino = (index: number, value: string) => {
    const newDestinos = [...destinos];
    newDestinos[index] = value;
    setDestinos(newDestinos);
  };

  const isValid = nombreFamilia.trim() !== '' && presupuestoAnual > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-slate-900 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Users className="h-5 w-5 text-green-400" />
            Configurar Mesa {mesa.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Número de Mesa */}
          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <Hash className="h-4 w-4" />
              Número de Mesa
            </Label>
            <Input
              type="text"
              value={numeroMesa}
              onChange={(e) => setNumeroMesa(e.target.value)}
              placeholder="Ej: 15, A3, VIP-1"
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>

          {/* Nombre del Liner */}
          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <UserCircle className="h-4 w-4" />
              Nombre del Liner
            </Label>
            <Input
              type="text"
              value={nombreLiner}
              onChange={(e) => setNombreLiner(e.target.value)}
              placeholder="Ej: Juan Pérez"
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>

          {/* Nombre de la Familia */}
          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Nombre de la Familia
            </Label>
            <Input
              type="text"
              value={nombreFamilia}
              onChange={(e) => setNombreFamilia(e.target.value)}
              placeholder="Ej: Familia García"
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>

          {/* Presupuesto Anual con Selector de Moneda */}
          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Presupuesto Vacacional Anual
            </Label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={presupuestoAnual || ''}
                onChange={(e) => setPresupuestoAnual(Number(e.target.value))}
                placeholder={moneda === 'USD' ? 'Ej: 5000' : 'Ej: 80000'}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 flex-1"
              />
              <div className="flex bg-slate-800 border border-slate-600 rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMoneda('USD')}
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    moneda === 'USD'
                      ? 'bg-green-600 text-white'
                      : 'text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  USD
                </button>
                <button
                  type="button"
                  onClick={() => setMoneda('MXN')}
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    moneda === 'MXN'
                      ? 'bg-green-600 text-white'
                      : 'text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  MXN
                </button>
              </div>
            </div>
          </div>

          {/* Destinos */}
          <div className="space-y-3">
            <Label className="text-slate-300 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Destinos donde se ven viajando (3 lugares)
            </Label>
            {destinos.map((destino, index) => (
              <Input
                key={index}
                type="text"
                value={destino}
                onChange={(e) => updateDestino(index, e.target.value)}
                placeholder={`Destino ${index + 1} (ej: Cancún, Europa, Disney)`}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
              />
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={!isValid}
            className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white disabled:opacity-50"
          >
            Guardar Mesa
          </Button>
        </div>

        {/* Footer Powered by PURURU */}
        <div className="text-center pt-4 text-xs text-slate-500">
          <span>powered by </span>
          <span className="text-red-500 font-semibold">PURURU</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};