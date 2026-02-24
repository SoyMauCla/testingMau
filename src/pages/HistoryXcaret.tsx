import { PresentationSystem } from "@/components/presentation/PresentationSystem";
import { xcaretPresentationConfigEN } from "@/config/presentationConfigEN";

const HistoryXcaret = () => {
  return (
    <main className="w-full h-screen overflow-hidden">
      <PresentationSystem 
        config={xcaretPresentationConfigEN} 
        welcomeTitle="Welcome!"
        welcomeSubtitle="50,000+ members"
        welcomeMessage="You are about to discover a new way to create unforgettable memories."
        slidesFolder="diapositivas-en"
        language="en"
      />
    </main>
  );
};

export default HistoryXcaret;
