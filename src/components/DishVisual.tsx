import { useState } from 'react';
import { Utensils } from 'lucide-react';
import { MenuItem } from '../data/menuData';

interface DishVisualProps {
  item: MenuItem;
  className?: string;
}

/**
 * Renders photorealistic studio food photography for every menu dish,
 * with a clean resilient fallback container if an asset fails to load.
 */
export function DishVisual({ item, className = '' }: DishVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.image && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#F3EFE7] ${className}`}>
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center bg-[#F2ECE1] text-[#1E4D33] p-6 text-center ${className}`}>
      <Utensils className="w-8 h-8 mb-2 opacity-70" />
      <span className="font-display text-xl font-semibold text-[#1C1917]">{item.name}</span>
      <span className="text-xs text-[#57534E] mt-1">{item.tamilNote}</span>
    </div>
  );
}
