import { Link } from 'react-router-dom';
import { useProposal } from '@/hooks/useProposal';

interface BenefitCardProps {
  id: string;
  title: string;
  logo?: string;
  icon?: string;
  href: string;
  color: string;
  useModal?: boolean;
  isExternal?: boolean;
  onModalOpen?: () => void;
  badge?: string;
}

export const BenefitCard = ({ id, title, logo, icon, href, color, useModal, isExternal, onModalOpen, badge }: BenefitCardProps) => {
  const { visitedTools, markToolAsVisited } = useProposal();
  const isVisited = visitedTools.includes(id);

  const handleClick = () => {
    markToolAsVisited(id);
    if (useModal && onModalOpen) {
      onModalOpen();
    }
  };

  const isStaticHtml = !useModal && (isExternal || href.endsWith('.html') || href.startsWith('http'));
  const className = `benefit-card rounded-2xl p-6 flex flex-col items-center justify-center text-center h-48 relative overflow-hidden transition-transform hover:transform hover:-translate-y-2 ${
    isVisited ? 'visited' : ''
  }`;

  const content = (
    <>
      {isVisited && (
        <div className="visited-check absolute top-2 right-2 bg-green-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm z-10">
          ✓
        </div>
      )}

      {badge && (
        <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded-md text-xs font-bold z-10">
          {badge}
        </div>
      )}

      <div className="card-content transition-opacity">
        {logo ? (
          <img src={logo} alt={title} className="h-16 mx-auto mb-2" />
        ) : icon ? (
          <span className="material-symbols-outlined text-5xl text-amber-500">
            {icon}
          </span>
        ) : null}
        <h3 className="font-bold text-slate-800 mt-2">{title}</h3>
      </div>

      <div className={`explore-btn absolute bottom-0 left-0 right-0 ${color} text-white font-bold py-3 transform translate-y-full opacity-0 transition-transform hover:transform hover:translate-y-0 hover:opacity-100`}>
        Explorar →
      </div>
    </>
  );

  if (useModal) {
    return (
      <div onClick={handleClick} className={`${className} cursor-pointer`}>
        {content}
      </div>
    );
  }

  if (isStaticHtml) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={handleClick} className={className}>
        {content}
      </a>
    );
  }

  return (
    <Link to={href} onClick={handleClick} className={className}>
      {content}
    </Link>
  );
};