import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { BenefitsSection } from '@/components/dashboard/BenefitsSection';
import { ToolsSection } from '@/components/dashboard/ToolsSection';
import { ProposalSidebar } from '@/components/dashboard/ProposalSidebar';
import { SuperadminPanel } from '@/components/admin/SuperadminPanel';
import { useProposal } from '@/hooks/useProposal';
import { useSuperadminCheck } from '@/hooks/useSuperadminCheck';
import type { User } from '@supabase/supabase-js';

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const proposal = useProposal();
  const { isSuperadmin } = useSuperadminCheck();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        // Si hay error de token, limpiar y redirigir
        if (error) {
          console.error('Error de sesión:', error);
          await supabase.auth.signOut();
          navigate('/login');
          return;
        }
        
        if (!session) {
          // Si viene de la presentación, permitir continuar
          const fromPresentation = sessionStorage.getItem('fromPresentation');
          if (fromPresentation) {
            sessionStorage.removeItem('fromPresentation');
            // Para usuarios sin autenticación desde presentación, mostrar información básica
            setIsLoading(false);
            return;
          }
          navigate('/login');
          return;
        }
        
        setUser(session.user);
        setIsLoading(false);
      } catch (error) {
        console.error('Error verificando autenticación:', error);
        // Limpiar cualquier sesión corrupta
        await supabase.auth.signOut();
        navigate('/login');
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT' || !session) {
          // Solo redirigir si no viene de presentación
          const fromPresentation = sessionStorage.getItem('fromPresentation');
          if (!fromPresentation) {
            navigate('/login');
          }
        } else {
          setUser(session.user);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* Contenido Principal */}
      <div className="flex-grow main-container relative">
        <DashboardHeader user={user} />
        
        <main className="p-8">
          <div className="max-w-7xl mx-auto space-y-12">
            {/* Panel de Superadmin - Solo visible para superadmins */}
            {isSuperadmin && (
              <SuperadminPanel className="mb-8" />
            )}
            
            <BenefitsSection />
            <ToolsSection />
          </div>
          <div className="text-center mt-8 pb-4 text-xs text-gray-400">
            <span>powered by </span>
            <button 
              onClick={() => navigate('/pururu')}
              className="text-red-500 font-semibold hover:text-red-400 hover:scale-110 transition-all duration-200 cursor-pointer"
            >
              PURURU
            </button>
          </div>
        </main>
      </div>

      <ProposalSidebar {...proposal} />
    </div>
  );
};

export default Dashboard;