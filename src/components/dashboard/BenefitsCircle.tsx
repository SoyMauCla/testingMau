import { X } from 'lucide-react';

interface BenefitsCircleProps {
  isOpen: boolean;
  onClose: () => void;
}

const benefitLinks = [
  {
    name: 'México Destination Club',
    url: 'https://www.mexicodestinationclub.com/es/',
    logo: '/assets/logos/logo-mdc-principal.png',
    description: 'Portal principal de México Destination Club'
  },
  {
    name: 'Xhare',
    url: 'https://www.mexicodestinationclub.com/es/programa-xhare/',
    logo: '/assets/logos/logo-xhare.png',
    description: 'Programa de intercambio Xhare'
  },
  {
    name: 'Xperience 365',
    url: 'https://xperiences365.com/',
    logo: '/assets/logos/logo-xperience365.png',
    description: 'Experiencias exclusivas todo el año'
  },
  {
    name: 'RCI',
    url: 'https://www.rci.com/pre-rci/mx/es',
    logo: '/assets/logos/logo-rci.png',
    description: 'Red de intercambio vacacional RCI'
  },
  {
    name: 'RCI Experience',
    url: 'https://rciexperience.com/',
    logo: '/assets/logos/logo-rci.png',
    description: 'Experiencias RCI'
  },
  {
    name: 'Prime Vacations',
    url: 'https://primevacationsmdc.com.mx/',
    logo: '/assets/logos/logo-prime.png',
    description: 'Vacaciones Prime exclusivas'
  },
  {
    name: 'The Registry Collection',
    url: 'https://www.theregistrycollection.com/pre-trc/mx/es',
    logo: '/assets/logos/logo-signature.png',
    description: 'Colección de resorts de lujo'
  }
];

export const BenefitsCircle = ({ isOpen, onClose }: BenefitsCircleProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-pink-600 to-pink-500 text-white p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-3xl font-bold">Círculo de Beneficios</h2>
            <p className="text-pink-100 mt-1">Accede a todas tus plataformas exclusivas</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
            aria-label="Cerrar"
          >
            <X size={28} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefitLinks.map((benefit, index) => (
              <a
                key={index}
                href={benefit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-pink-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center"
              >
                {/* Logo */}
                <div className="w-full h-24 flex items-center justify-center mb-4 overflow-hidden">
                  <img
                    src={benefit.logo}
                    alt={benefit.name}
                    className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-300"
                  />
                </div>

                {/* Name */}
                <h3 className="font-bold text-lg text-gray-800 mb-2 group-hover:text-pink-600 transition-colors">
                  {benefit.name}
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-600 mb-4">
                  {benefit.description}
                </p>

                {/* Link indicator */}
                <div className="mt-auto flex items-center gap-2 text-pink-600 font-medium text-sm">
                  <span>Visitar sitio</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>

                {/* Hover effect overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-pink-600/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </a>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 text-center">
          <p className="text-sm text-gray-600">
            Todos estos beneficios están incluidos en tu membresía
          </p>
        </div>
      </div>
    </div>
  );
};
