import React from 'react';

interface Props {
  type: 'cap' | 'tshirt' | 'bottle' | 'towel' | 'special_tshirt' | 'gymbag' | 'hoodie' | 'trophy' | 'annual_pack';
  className?: string;
}

export const RewardProductMockup: React.FC<Props> = ({ type, className = '' }) => {
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#FAF9F7] to-[#EFECE6] rounded-2xl p-4 select-none ${className}`}>
      
      {/* Background radial studio spotlight */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.8)_0%,rgba(235,232,225,0.4)_70%)]" />

      {/* Product Illustration */}
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        {type === 'cap' && (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg" viewBox="0 0 100 100" fill="none">
            {/* Cap Crown */}
            <path d="M22 62C20 42 35 24 50 24C65 24 80 42 78 62Z" fill="#1C1F1D" />
            <path d="M28 62C26 46 38 30 50 30C62 30 74 46 72 62Z" fill="#242825" />
            {/* Peak / Visor */}
            <path d="M14 62C25 60 75 60 86 62C88 67 78 72 50 72C22 72 12 67 14 62Z" fill="#151716" />
            {/* Top Button */}
            <circle cx="50" cy="24" r="3" fill="#10B981" />
            {/* Front Embroidered 3D Logo V */}
            <path d="M45 42L50 53L55 42H58L51.5 56H48.5L42 42H45Z" fill="#34D399" />
            {/* Stitched Seams */}
            <path d="M50 24V60" stroke="#374151" strokeWidth="0.8" strokeDasharray="2 1.5" />
          </svg>
        )}

        {type === 'tshirt' && (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg" viewBox="0 0 100 100" fill="none">
            {/* Sleeves and Torso */}
            <path d="M30 22L16 38L24 45L31 36V78H69V36L76 45L84 38L70 22C64 26 36 26 30 22Z" fill="#181C1A" />
            {/* Inner Collar */}
            <path d="M40 22C43 28 57 28 60 22C57 25 43 25 40 22Z" fill="#2D5A43" />
            {/* Torso Athletic Shading */}
            <path d="M34 36H66V75H34V36Z" fill="#222724" />
            {/* Chest Minimalist Brand Wordmark */}
            <text x="50" y="46" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="900" letterSpacing="1.5">
              VITALIA
            </text>
            <text x="50" y="52" textAnchor="middle" fill="#34D399" fontSize="3" fontWeight="700" letterSpacing="0.8">
              ATHLETIC DEPT.
            </text>
            {/* Custom Athlete Patch on sleeve */}
            <rect x="18" y="38" width="5" height="3" rx="0.5" fill="#10B981" />
          </svg>
        )}

        {type === 'bottle' && (
          <svg className="w-20 h-28 sm:w-24 sm:h-32 drop-shadow-xl" viewBox="0 0 80 120" fill="none">
            {/* Cap & Spout */}
            <rect x="33" y="10" width="14" height="8" rx="2" fill="#10B981" />
            <rect x="31" y="18" width="18" height="6" rx="2" fill="#242825" />
            {/* Bottle Body */}
            <path d="M26 28C26 24 54 24 54 28V102C54 106 26 106 26 102V28Z" fill="#181C1A" />
            {/* Matte Reflection */}
            <path d="M28 28V102H33V28H28Z" fill="#2D3330" opacity="0.8" />
            {/* Laser Engraved Logo */}
            <path d="M38 52L40 58L42 52H44L40.8 60H39.2L36 52H38Z" fill="#A7F3D0" />
            <text x="40" y="68" textAnchor="middle" fill="#E5E7EB" fontSize="4" fontWeight="800" letterSpacing="1">
              VITALIA
            </text>
            <text x="40" y="74" textAnchor="middle" fill="#6EE7B7" fontSize="2.8" fontWeight="600">
              750 ML • 24H
            </text>
          </svg>
        )}

        {type === 'towel' && (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-md" viewBox="0 0 100 100" fill="none">
            {/* Folded Technical Gym Towel */}
            <rect x="22" y="32" width="56" height="42" rx="6" fill="#1E3A2F" />
            <rect x="26" y="26" width="48" height="12" rx="4" fill="#2D5A43" />
            {/* Towel Microfiber Texture lines */}
            <line x1="28" y1="44" x2="72" y2="44" stroke="#142921" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="28" y1="52" x2="72" y2="52" stroke="#142921" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="28" y1="60" x2="72" y2="60" stroke="#142921" strokeWidth="1" strokeDasharray="3 2" />
            {/* Embroidered Tag with 30D Streak Fire */}
            <rect x="52" y="58" width="22" height="12" rx="2" fill="#F59E0B" />
            <text x="63" y="66" textAnchor="middle" fill="#142921" fontSize="3.8" fontWeight="900">
              30 DÍAS
            </text>
          </svg>
        )}

        {type === 'special_tshirt' && (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg" viewBox="0 0 100 100" fill="none">
            {/* Special Edition Black & Gold / Emerald Accent */}
            <path d="M30 22L16 38L24 45L31 36V78H69V36L76 45L84 38L70 22C64 26 36 26 30 22Z" fill="#111827" />
            <path d="M40 22C43 28 57 28 60 22C57 25 43 25 40 22Z" fill="#F59E0B" />
            <circle cx="50" cy="50" r="14" stroke="#F59E0B" strokeWidth="1" strokeDasharray="2 1" />
            <text x="50" y="48" textAnchor="middle" fill="#FBBF24" fontSize="4.5" fontWeight="900" letterSpacing="0.8">
              60 DAYS
            </text>
            <text x="50" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="3" fontWeight="700" letterSpacing="0.5">
              CONSTANCY
            </text>
          </svg>
        )}

        {type === 'gymbag' && (
          <svg className="w-26 h-24 sm:w-30 sm:h-28 drop-shadow-xl" viewBox="0 0 100 100" fill="none">
            {/* Duffel Bag Body */}
            <rect x="20" y="40" width="60" height="34" rx="10" fill="#1C1F1D" />
            {/* Reinforced Handles */}
            <path d="M35 40V24C35 22 65 22 65 24V40" stroke="#2D5A43" strokeWidth="3" strokeLinecap="round" />
            {/* Padded Shoulder Strap */}
            <path d="M18 46C20 18 80 18 82 46" stroke="#374151" strokeWidth="1.8" strokeDasharray="4 2" />
            {/* Ventilated Shoe Pocket */}
            <path d="M68 40H80V74H68V40Z" fill="#141715" />
            <circle cx="74" cy="52" r="1.5" fill="#4B5563" />
            <circle cx="74" cy="62" r="1.5" fill="#4B5563" />
            {/* Logo */}
            <text x="44" y="58" textAnchor="middle" fill="#34D399" fontSize="5" fontWeight="900" letterSpacing="1.2">
              VITALIA 40L
            </text>
          </svg>
        )}

        {type === 'hoodie' && (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-xl" viewBox="0 0 100 100" fill="none">
            {/* Heavyweight Hoodie Silhouette */}
            <path d="M30 24L12 44L22 52L30 40V82H70V40L78 52L88 44L70 24C65 29 35 29 30 24Z" fill="#18231E" />
            {/* Hood Double Panel */}
            <path d="M38 16C38 8 62 8 62 16C62 25 38 25 38 16Z" fill="#24362E" />
            {/* Kangaroo Front Pocket */}
            <path d="M38 62H62L65 76H35L38 62Z" fill="#121B17" />
            {/* Drawstrings */}
            <line x1="46" y1="26" x2="46" y2="40" stroke="#10B981" strokeWidth="1.2" />
            <line x1="54" y1="26" x2="54" y2="40" stroke="#10B981" strokeWidth="1.2" />
            <text x="50" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="5.5" fontWeight="900" letterSpacing="1">
              VITALIA
            </text>
            <text x="50" y="54" textAnchor="middle" fill="#6EE7B7" fontSize="2.8" fontWeight="700">
              HEAVYWEIGHT 450G
            </text>
          </svg>
        )}

        {type === 'trophy' && (
          <svg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-xl" viewBox="0 0 100 100" fill="none">
            {/* Powerlifting Belt & Shaker Trophy */}
            <rect x="25" y="68" width="50" height="14" rx="4" fill="#451A03" />
            {/* Steel Lever Buckle */}
            <rect x="42" y="66" width="16" height="18" rx="2" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="1" />
            <line x1="50" y1="68" x2="50" y2="82" stroke="#4B5563" strokeWidth="2" />
            {/* Shaker */}
            <rect x="42" y="24" width="16" height="34" rx="3" fill="#1C1F1D" />
            <rect x="40" y="20" width="20" height="6" rx="2" fill="#F59E0B" />
            <circle cx="50" cy="40" r="4" fill="#FBBF24" />
            <text x="50" y="42" textAnchor="middle" fill="#1C1F1D" fontSize="3.5" fontWeight="900">
              V
            </text>
          </svg>
        )}

        {type === 'annual_pack' && (
          <svg className="w-26 h-26 sm:w-30 sm:h-30 drop-shadow-2xl" viewBox="0 0 100 100" fill="none">
            {/* Collector's Box / Pack */}
            <rect x="18" y="28" width="64" height="52" rx="8" fill="#111827" stroke="#F59E0B" strokeWidth="1.5" />
            {/* Gold Ribbon / Seal */}
            <path d="M42 28V80" stroke="#F59E0B" strokeWidth="4" />
            <circle cx="42" cy="54" r="14" fill="#F59E0B" />
            <circle cx="42" cy="54" r="11" fill="#78350F" />
            <text x="42" y="52" textAnchor="middle" fill="#FDE68A" fontSize="4.5" fontWeight="900">
              365
            </text>
            <text x="42" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="2.5" fontWeight="800">
              DAYS
            </text>
            <text x="65" y="46" textAnchor="middle" fill="#FDE68A" fontSize="4" fontWeight="900">
              ANNUAL
            </text>
            <text x="65" y="52" textAnchor="middle" fill="#FFFFFF" fontSize="3.5" fontWeight="700">
              PACK
            </text>
            <text x="65" y="60" textAnchor="middle" fill="#10B981" fontSize="2.8" fontWeight="800">
              LIMITED ED.
            </text>
          </svg>
        )}
      </div>

    </div>
  );
};
