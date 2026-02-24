import { PresentationSystem } from "@/components/presentation/PresentationSystem";
import { xcaretPresentationConfig } from "@/config/presentationConfig";

const Index = () => {
  return (
    <main className="w-full h-screen overflow-hidden">
      <PresentationSystem config={xcaretPresentationConfig} language="es" />
    </main>
  );
};

export default Index;
