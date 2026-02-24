import { MapPin, Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RCIDestination, regionInfo } from '@/data/rciDestinations';
import { cn } from '@/lib/utils';

interface DestinationCardProps {
  destination: RCIDestination;
  isVisited: boolean;
  onClick: () => void;
}

export const DestinationCard = ({ destination, isVisited, onClick }: DestinationCardProps) => {
  const region = regionInfo[destination.region];

  return (
    <Card
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-2",
        "bg-card border-2 hover:border-primary/50",
        isVisited && "ring-2 ring-green-500/50"
      )}
    >
      {/* Imagen del destino */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Overlay con gradiente */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Badge de región */}
        <Badge
          className="absolute top-3 left-3 font-semibold shadow-lg"
          style={{
            backgroundColor: `hsl(${region.color})`,
            color: 'white'
          }}
        >
          {region.label}
        </Badge>

        {/* Checkmark si fue visitado */}
        {isVisited && (
          <div className="absolute top-3 right-3 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg animate-scale-in">
            <Check className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      {/* Contenido */}
      <div className="p-4 space-y-2">
        <h3 className="font-bold text-lg text-foreground line-clamp-2 group-hover:text-primary transition-colors">
          {destination.name}
        </h3>
        
        <div className="flex items-start gap-2 text-muted-foreground">
          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p className="text-sm line-clamp-2">{destination.location}</p>
        </div>

        {/* Hint visual */}
        <p className="text-xs text-muted-foreground/60 italic pt-2 border-t border-border">
          Clic para ver y copiar ubicación 🗺️
        </p>
      </div>
    </Card>
  );
};
