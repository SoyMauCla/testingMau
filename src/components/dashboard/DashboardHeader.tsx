import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTipoCambioGlobal } from '@/hooks/useTipoCambioGlobal';
import { DollarSign, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import type { User } from '@supabase/supabase-js';

interface DashboardHeaderProps {
  user: User | null;
}

export const DashboardHeader = ({ user }: DashboardHeaderProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { tipoCambio, isLoading: isLoadingTipoCambio, updateTipoCambio } = useTipoCambioGlobal();
  
  const [showTipoCambioModal, setShowTipoCambioModal] = useState(false);
  const [editingTipoCambio, setEditingTipoCambio] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: "No se pudo cerrar sesión",
        variant: "destructive"
      });
    }
  };

  const handleOpenTipoCambioModal = () => {
    setEditingTipoCambio(tipoCambio.toFixed(4));
    setShowTipoCambioModal(true);
  };

  const handleSaveTipoCambio = async () => {
    const numValue = parseFloat(editingTipoCambio);
    if (isNaN(numValue) || numValue <= 0) {
      toast({
        title: "Error",
        description: "Ingresa un valor válido mayor a 0",
        variant: "destructive"
      });
      return;
    }

    setIsSaving(true);
    const success = await updateTipoCambio(numValue);
    setIsSaving(false);
    
    if (success) {
      toast({
        title: "Tipo de cambio actualizado",
        description: `USD 1 = MXN ${numValue.toFixed(4)}`,
      });
      setShowTipoCambioModal(false);
    } else {
      toast({
        title: "Error",
        description: "No se pudo guardar el tipo de cambio",
        variant: "destructive"
      });
    }
  };

  return (
    <>
      <header className="text-center px-4 py-6 md:p-8 md:pt-12 relative">
        {/* Top Bar - Manager Button (left) & User Info (right) */}
        <div className="flex items-center justify-between mb-6">
          {/* Manager Button */}
          <Button 
            onClick={() => navigate('/closer')}
            className="bg-black hover:bg-slate-800 text-white font-bold px-4 py-2 text-sm shadow-lg relative"
          >
            <span className="absolute -top-2 -right-2 bg-yellow-500 text-black text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-md">
              NEW
            </span>
            Manager
          </Button>

          {/* User Info - Desktop */}
          <div className="hidden md:flex items-center gap-3">
            <span className="text-white text-sm bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20 truncate max-w-[200px]">
              {user?.email}
            </span>
            <Button 
              variant="secondary" 
              size="sm"
              onClick={handleLogout}
            >
              Cerrar Sesión
            </Button>
          </div>

          {/* Logout - Mobile */}
          <div className="md:hidden">
            <Button 
              variant="secondary" 
              size="sm"
              onClick={handleLogout}
            >
              Salir
            </Button>
          </div>
        </div>
        
        {/* Logo & Title */}
        <img 
          src="/assets/logos/logo-mdc-principal.png" 
          alt="Mexico Destination Club" 
          className="h-20 md:h-24 mx-auto mb-3"
        />
        <h1 className="text-3xl md:text-4xl font-bold text-white text-shadow">
          Hub de Experiencias
        </h1>
        <p className="text-base md:text-lg text-slate-200 mt-1 text-shadow">
          Un universo de beneficios a tu alcance.
        </p>

        {/* KPI Strip - Below Hero Content */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {/* Tipo de Cambio Badge */}
          <button 
            onClick={handleOpenTipoCambioModal}
            disabled={isLoadingTipoCambio}
            className="flex items-center gap-2 bg-white/90 backdrop-blur-md rounded-lg px-4 py-2.5
                       border border-white/50 shadow-lg hover:bg-white transition-all duration-200
                       text-slate-800 cursor-pointer disabled:opacity-50"
          >
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium">
              USD 1 = <span className="font-bold">{tipoCambio.toFixed(4)}</span> MXN
            </span>
          </button>

          {/* User Email - Mobile */}
          <span className="md:hidden text-white/80 text-xs bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20 truncate max-w-[250px]">
            {user?.email}
          </span>
        </div>
      </header>

      {/* Modal de Tipo de Cambio */}
      <Dialog open={showTipoCambioModal} onOpenChange={setShowTipoCambioModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Tipo de Cambio Global
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-6">
            <p className="text-sm text-muted-foreground mb-4">
              Este valor se sincroniza con todos los usuarios y se usa como sugerencia 
              en todas las herramientas del sistema.
            </p>
            
            <div className="flex items-center justify-center gap-3 p-4 bg-slate-50 rounded-lg">
              <span className="text-lg font-semibold text-slate-700">USD 1 =</span>
              <Input
                type="number"
                value={editingTipoCambio}
                onChange={(e) => setEditingTipoCambio(e.target.value)}
                className="w-36 text-center text-xl font-bold"
                step="0.0001"
                min="0.0001"
                placeholder="20.0000"
              />
              <span className="text-lg font-semibold text-slate-700">MXN</span>
            </div>
            
            <p className="text-xs text-center text-muted-foreground mt-3">
              Usa 4 decimales para mayor precisión (ej: 20.5350)
            </p>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTipoCambioModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveTipoCambio} disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};