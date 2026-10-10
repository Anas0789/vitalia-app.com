import React, { useRef, useEffect } from 'react';
import { AvatarCustomization } from '../types';
import { Sparkles, Flame, Shield, Award } from 'lucide-react';

interface PersonalAvatar3DProps {
  customization?: AvatarCustomization;
  level?: number;
  levelTitle?: string;
  streak?: number;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  className?: string;
  onClick?: () => void;
}

export const PersonalAvatar3D: React.FC<PersonalAvatar3DProps> = ({
  customization = {
    gender: 'male',
    skinTone: '#E0AC69',
    outfitStyle: 'vital_emerald',
    tshirtColor: '#1E3A2F',
    pantsColor: '#181C1A',
    shoesColor: '#EBE8E1',
    accessory: 'smartband',
    pose: 'athletic_ready',
  },
  level = 1,
  levelTitle = 'PRINCIPIANTE',
  streak = 1,
  interactive = false,
  size = 'md',
  className = '',
  onClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Dimensions based on size
  const dims = {
    sm: { width: 120, height: 160 },
    md: { width: 180, height: 240 },
    lg: { width: 260, height: 350 },
    hero: { width: 320, height: 420 },
  }[size];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let startTime = performance.now();

    const render = (time: number) => {
      const elapsed = (time - startTime) / 1000;
      const breath = Math.sin(elapsed * 2.2) * 2.5; // subtle breathing motion
      const auraPulse = Math.sin(elapsed * 3) * 0.15 + 0.85;

      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Studio pedestal / ambient floor shadow
      const centerX = w / 2;
      const baseY = h * 0.88;

      // Glow behind character if streak is active
      if (streak >= 7) {
        const streakGrad = ctx.createRadialGradient(centerX, baseY - 80, 20, centerX, baseY - 80, 140);
        streakGrad.addColorStop(0, `rgba(245, 158, 11, ${0.25 * auraPulse})`);
        streakGrad.addColorStop(0.6, `rgba(234, 88, 12, ${0.12 * auraPulse})`);
        streakGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = streakGrad;
        ctx.beginPath();
        ctx.arc(centerX, baseY - 80, 140, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pedestal gradient
      const shadowGrad = ctx.createRadialGradient(centerX, baseY, 10, centerX, baseY, 75);
      shadowGrad.addColorStop(0, 'rgba(20, 30, 25, 0.45)');
      shadowGrad.addColorStop(0.6, 'rgba(20, 30, 25, 0.15)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(centerX, baseY, 68, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pedestal metallic rim
      ctx.strokeStyle = 'rgba(45, 90, 67, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(centerX, baseY, 62, 14, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Stylized 3D Character Drawing (Proportions: 7.5 heads high, athletic silhouette)
      ctx.save();

      // Head scale & position
      const headRadius = size === 'sm' ? 14 : size === 'md' ? 20 : 26;
      const headY = (size === 'sm' ? 36 : size === 'md' ? 50 : 70) + breath * 0.5;

      // --- LEGS & SHOES (drawn first behind torso) ---
      const hipY = headY + headRadius * 4.2;
      const kneeY = hipY + headRadius * 2.5;
      const footY = baseY - 4;

      const legWidth = headRadius * 0.58;
      const legSpacing = headRadius * 0.85;

      // Pants Color
      ctx.fillStyle = customization.pantsColor || '#181C1A';

      // Left Leg
      ctx.beginPath();
      ctx.roundRect(centerX - legSpacing - legWidth * 0.5, hipY, legWidth, kneeY - hipY + 10, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(centerX - legSpacing - legWidth * 0.4, kneeY, legWidth * 0.85, footY - kneeY, 6);
      ctx.fill();

      // Right Leg
      ctx.beginPath();
      ctx.roundRect(centerX + legSpacing - legWidth * 0.5, hipY, legWidth, kneeY - hipY + 10, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(centerX + legSpacing - legWidth * 0.4, kneeY, legWidth * 0.85, footY - kneeY, 6);
      ctx.fill();

      // Athletic Shoes
      ctx.fillStyle = customization.shoesColor || '#EBE8E1';
      // Left shoe
      ctx.beginPath();
      ctx.roundRect(centerX - legSpacing - legWidth * 0.7, footY - 8, legWidth * 1.4, 12, [4, 8, 4, 4]);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.fillRect(centerX - legSpacing - legWidth * 0.5, footY + 1, legWidth * 1.1, 3); // shoe sole accent

      // Right shoe
      ctx.fillStyle = customization.shoesColor || '#EBE8E1';
      ctx.beginPath();
      ctx.roundRect(centerX + legSpacing - legWidth * 0.7, footY - 8, legWidth * 1.4, 12, [8, 4, 4, 4]);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.fillRect(centerX + legSpacing - legWidth * 0.6, footY + 1, legWidth * 1.1, 3); // shoe sole accent

      // --- TORSO / ATHLETIC T-SHIRT ---
      const torsoTop = headY + headRadius * 1.25 + breath;
      const shoulderWidth = headRadius * 3.4;
      const waistWidth = headRadius * 2.2;
      const torsoHeight = headRadius * 3.1;

      // T-shirt gradient for 3D volumetric depth
      const tshirtGrad = ctx.createLinearGradient(centerX - shoulderWidth * 0.5, torsoTop, centerX + shoulderWidth * 0.5, torsoTop + torsoHeight);
      tshirtGrad.addColorStop(0, customization.tshirtColor || '#1E3A2F');
      tshirtGrad.addColorStop(0.5, '#254B3B');
      tshirtGrad.addColorStop(1, '#142921');

      ctx.fillStyle = tshirtGrad;
      ctx.beginPath();
      ctx.moveTo(centerX - shoulderWidth * 0.5, torsoTop);
      ctx.lineTo(centerX + shoulderWidth * 0.5, torsoTop);
      ctx.lineTo(centerX + waistWidth * 0.5, torsoTop + torsoHeight);
      ctx.lineTo(centerX - waistWidth * 0.5, torsoTop + torsoHeight);
      ctx.closePath();
      ctx.fill();

      // VITALIA Brand Chest Emblem
      ctx.fillStyle = '#6EE7B7';
      ctx.font = `bold ${Math.max(9, Math.round(headRadius * 0.5))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('V', centerX, torsoTop + torsoHeight * 0.32);

      // --- ARMS ---
      const armWidth = headRadius * 0.55;
      const armLength = headRadius * 2.8;

      // Skin tone gradient
      const skinGrad = ctx.createLinearGradient(0, torsoTop, 0, torsoTop + armLength);
      skinGrad.addColorStop(0, customization.skinTone || '#E0AC69');
      skinGrad.addColorStop(1, '#C78C4C');

      // Arms styling based on pose
      if (customization.pose === 'arms_crossed') {
        // Crossed arms across chest
        ctx.fillStyle = skinGrad;
        ctx.beginPath();
        ctx.roundRect(centerX - shoulderWidth * 0.45, torsoTop + torsoHeight * 0.45, shoulderWidth * 0.9, armWidth * 1.1, 8);
        ctx.fill();
      } else if (customization.pose === 'champion') {
        // Arms raised in victory
        ctx.fillStyle = skinGrad;
        // Left arm up
        ctx.beginPath();
        ctx.roundRect(centerX - shoulderWidth * 0.65, torsoTop - armLength * 0.7, armWidth, armLength, 6);
        ctx.fill();
        // Right arm up
        ctx.beginPath();
        ctx.roundRect(centerX + shoulderWidth * 0.45, torsoTop - armLength * 0.7, armWidth, armLength, 6);
        ctx.fill();
      } else {
        // Natural athletic ready pose (arms along sides)
        ctx.fillStyle = skinGrad;
        // Left Arm
        ctx.beginPath();
        ctx.roundRect(centerX - shoulderWidth * 0.55 - armWidth * 0.4, torsoTop + 6, armWidth, armLength, 8);
        ctx.fill();

        // Right Arm
        ctx.beginPath();
        ctx.roundRect(centerX + shoulderWidth * 0.55 - armWidth * 0.6, torsoTop + 6, armWidth, armLength, 8);
        ctx.fill();

        // Smartband accessory on left wrist
        if (customization.accessory === 'smartband') {
          ctx.fillStyle = '#059669';
          ctx.fillRect(centerX - shoulderWidth * 0.55 - armWidth * 0.4, torsoTop + armLength * 0.78, armWidth, 5);
        }
      }

      // --- NECK & HEAD ---
      // Neck
      ctx.fillStyle = customization.skinTone || '#E0AC69';
      ctx.beginPath();
      ctx.roundRect(centerX - headRadius * 0.35, headY + headRadius * 0.6, headRadius * 0.7, headRadius * 0.8, 4);
      ctx.fill();

      // Head 3D Sphere with smooth studio lighting
      const headGrad = ctx.createRadialGradient(
        centerX - headRadius * 0.3,
        headY - headRadius * 0.3,
        headRadius * 0.2,
        centerX,
        headY,
        headRadius
      );
      headGrad.addColorStop(0, '#FFE8D6');
      headGrad.addColorStop(0.4, customization.skinTone || '#E0AC69');
      headGrad.addColorStop(1, '#9C6839');

      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(centerX, headY, headRadius, 0, Math.PI * 2);
      ctx.fill();

      // Athletic hair / headband
      ctx.fillStyle = '#261C14';
      ctx.beginPath();
      ctx.arc(centerX, headY - headRadius * 0.25, headRadius * 0.95, Math.PI, Math.PI * 2);
      ctx.fill();

      if (customization.accessory === 'sweatband') {
        ctx.fillStyle = '#10B981';
        ctx.fillRect(centerX - headRadius * 0.9, headY - headRadius * 0.2, headRadius * 1.8, 6);
      }

      ctx.restore();

      animFrame = requestAnimationFrame(render);
    };

    animFrame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrame);
    };
  }, [customization, streak, size]);

  return (
    <div 
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center select-none ${interactive ? 'cursor-pointer group' : ''} ${className}`}
    >
      {/* 3D Canvas Viewport */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={dims.width}
          height={dims.height}
          className="drop-shadow-xl transition-transform duration-300 group-hover:scale-105"
        />

        {/* Level & Streak Floating Badges */}
        {size !== 'sm' && (
          <>
            {/* Top Level Pill */}
            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-stone-200/80 shadow-xs flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#2D5A43]" />
              <span className="text-[10px] font-black uppercase text-[#1E3A2F]">
                LVL {level}
              </span>
            </div>

            {/* Streak Flame Badge */}
            {streak > 0 && (
              <div className="absolute top-2 right-2 bg-amber-50/95 backdrop-blur-md px-2.5 py-1 rounded-full border border-amber-200 shadow-xs flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
                <span className="text-[10px] font-black text-amber-900">
                  {streak}d
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Subtitle / Title */}
      {size !== 'sm' && (
        <div className="text-center mt-1">
          <span className="text-[11px] font-black font-heading tracking-widest text-[#2D5A43] uppercase block">
            {levelTitle}
          </span>
          {interactive && (
            <span className="text-[10px] font-semibold text-stone-400 group-hover:text-emerald-700 transition">
              Personalizar avatar ✨
            </span>
          )}
        </div>
      )}
    </div>
  );
};
