import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Maximize2, 
  ZoomIn, 
  ZoomOut, 
  Compass, 
  Sparkles,
  Info,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export type CameraPreset = 'front' | 'three_quarter' | 'side' | 'back';

export interface Fitness3DViewerProps {
  animationType?: string;
  exerciseName?: string;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  equipmentName?: string;
  autoPlay?: boolean;
  interactive?: boolean;
  showControls?: boolean;
  showTechniqueOverlay?: boolean;
  className?: string;
  height?: number | string;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export const Fitness3DViewer: React.FC<Fitness3DViewerProps> = ({
  animationType = 'squat',
  exerciseName = 'Sentadilla con Barra',
  primaryMuscles = ['Cuádriceps', 'Glúteo mayor'],
  secondaryMuscles = ['Isquiotibiales', 'Core', 'Erectores'],
  equipmentName = 'Barra Olímpica',
  autoPlay = true,
  interactive = true,
  showControls = true,
  showTechniqueOverlay = true,
  className = '',
  height = 360,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animation cycle state: t goes 0 -> 1 -> 0 continuously
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [animProgress, setAnimProgress] = useState(0); // 0 to 1
  const [phaseIndex, setPhaseIndex] = useState(0); // 0 to 4

  // Camera angles
  // yaw: 0 = front, π/4 = 3/4 angle, π/2 = side, π = back
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('three_quarter');
  const [yaw, setYaw] = useState<number>(Math.PI / 4); // 45 deg initial
  const [pitch, setPitch] = useState<number>(0.12); // slight downward angle
  const [zoom, setZoom] = useState<number>(1.05);

  // Mouse / Touch drag orbiting state
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  const phases = useMemo(() => [
    { label: 'Posición Inicial', short: 'Inicial', desc: 'Alineación anatómica neutra y activación del core' },
    { label: 'Fase Excéntrica', short: 'Descenso', desc: 'Bajada controlada en 2-3 segundos' },
    { label: 'Punto de Inflexión', short: 'Máx. ROM', desc: 'Máxima profundidad o estiramiento seguro' },
    { label: 'Fase Concéntrica', short: 'Subida', desc: 'Empuje y contracción muscular activa' },
    { label: 'Bloqueo Controlado', short: 'Final', desc: 'Extensión completa sin hiperextensión articular' },
  ], []);

  // Determine current active phase based on progress
  useEffect(() => {
    // Phase 0: 0.0 - 0.15
    // Phase 1: 0.15 - 0.45
    // Phase 2: 0.45 - 0.60
    // Phase 3: 0.60 - 0.90
    // Phase 4: 0.90 - 1.00
    if (animProgress < 0.15) setPhaseIndex(0);
    else if (animProgress < 0.48) setPhaseIndex(1);
    else if (animProgress < 0.62) setPhaseIndex(2);
    else if (animProgress < 0.90) setPhaseIndex(3);
    else setPhaseIndex(4);
  }, [animProgress]);

  // Handle Preset changes
  const applyPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    switch (preset) {
      case 'front':
        setYaw(0);
        setPitch(0.08);
        break;
      case 'three_quarter':
        setYaw(Math.PI / 4.5);
        setPitch(0.12);
        break;
      case 'side':
        setYaw(Math.PI / 2);
        setPitch(0.08);
        break;
      case 'back':
        setYaw(Math.PI);
        setPitch(0.12);
        break;
    }
  };

  // 60FPS Animation Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();
    const cycleDuration = 2400; // 2.4 seconds per rep

    const animate = (currentTime: number) => {
      const delta = currentTime - lastTime;
      lastTime = currentTime;

      if (isPlaying) {
        setAnimProgress((prev) => {
          const next = (prev + delta / cycleDuration) % 1;
          return next;
        });
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying]);

  // Smooth interpolation helper (ease-in-out sinusoidal)
  const getBiomechanicalDepth = (t: number) => {
    // 0 -> 1 -> 0
    // 0 to 0.5 is eccentric down (0 -> 1)
    // 0.5 to 1.0 is concentric up (1 -> 0)
    if (t <= 0.5) {
      const normalized = t / 0.5;
      // smooth ease in-out
      return 0.5 - 0.5 * Math.cos(normalized * Math.PI);
    } else {
      const normalized = (t - 0.5) / 0.5;
      return 0.5 + 0.5 * Math.cos(normalized * Math.PI);
    }
  };

  // Muscle highlight checker
  const isMusclePrimary = (muscleGroup: string): boolean => {
    const lower = muscleGroup.toLowerCase();
    return primaryMuscles.some((m) => m.toLowerCase().includes(lower));
  };

  const isMuscleSecondary = (muscleGroup: string): boolean => {
    const lower = muscleGroup.toLowerCase();
    return secondaryMuscles.some((m) => m.toLowerCase().includes(lower));
  };

  // Primary rendering effect on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high-DPI retina display
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 400;
    const heightPx = rect.height || 360;

    if (canvas.width !== width * dpr || canvas.height !== heightPx * dpr) {
      canvas.width = width * dpr;
      canvas.height = heightPx * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Clear & Background Gradient (Studio dark gym aesthetic)
    const bgGrad = ctx.createRadialGradient(
      width / 2, heightPx * 0.45, 20,
      width / 2, heightPx * 0.5, Math.max(width, heightPx) * 0.75
    );
    bgGrad.addColorStop(0, '#1E2521');
    bgGrad.addColorStop(0.5, '#151A17');
    bgGrad.addColorStop(1, '#0D110F');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, heightPx);

    // 2. Subtle 3D Floor Grid
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.08)';
    ctx.lineWidth = 1;
    const floorY = heightPx * 0.88;
    for (let r = 20; r <= 160; r += 35) {
      ctx.beginPath();
      ctx.ellipse(width / 2, floorY, r * 1.3, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Cross axis grid lines
    ctx.beginPath();
    ctx.moveTo(width / 2 - 200, floorY);
    ctx.lineTo(width / 2 + 200, floorY);
    ctx.moveTo(width / 2, floorY - 60);
    ctx.lineTo(width / 2, floorY + 60);
    ctx.stroke();

    // 3. 3D Mathematical Projection Math
    const centerX = width / 2;
    const centerY = heightPx * 0.52;
    const fov = 480;

    const project = (p: Point3D): ProjectedPoint => {
      // Rotation around Y (yaw)
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = p.x * cosY + p.z * sinY;
      const z1 = -p.x * sinY + p.z * cosY;

      // Rotation around X (pitch)
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = p.y * cosP - z1 * sinP;
      const z2 = p.y * sinP + z1 * cosP;

      // Perspective projection
      const perspective = fov / (fov + z2);
      return {
        x: centerX + x1 * perspective * zoom,
        y: centerY + y2 * perspective * zoom,
        z: z2,
        scale: perspective * zoom,
      };
    };

    // Current movement depth (0 = top / start, 1 = max contraction/depth)
    const depth = getBiomechanicalDepth(animProgress);

    // 4. BIOMECHANICAL SKELETON & MODEL GENERATOR
    // Generate precise athletic 3D joint and muscle landmarks based on exercise type and depth
    let headPos: Point3D = { x: 0, y: -130, z: 0 };
    let neckPos: Point3D = { x: 0, y: -108, z: 0 };
    let shoulderL: Point3D = { x: -38, y: -95, z: 0 };
    let shoulderR: Point3D = { x: 38, y: -95, z: 0 };
    let chestCenter: Point3D = { x: 0, y: -82, z: 6 };
    let torsoMid: Point3D = { x: 0, y: -50, z: 3 };
    let pelvisCenter: Point3D = { x: 0, y: -10, z: 0 };
    let hipL: Point3D = { x: -22, y: -8, z: 0 };
    let hipR: Point3D = { x: 22, y: -8, z: 0 };

    let elbowL: Point3D = { x: -44, y: -45, z: 2 };
    let elbowR: Point3D = { x: 44, y: -45, z: 2 };
    let handL: Point3D = { x: -40, y: 0, z: 10 };
    let handR: Point3D = { x: 40, y: 0, z: 10 };

    let kneeL: Point3D = { x: -22, y: 55, z: 0 };
    let kneeR: Point3D = { x: 22, y: 55, z: 0 };
    let ankleL: Point3D = { x: -22, y: 120, z: 0 };
    let ankleR: Point3D = { x: 22, y: 120, z: 0 };
    let footL: Point3D = { x: -22, y: 125, z: 14 };
    let footR: Point3D = { x: 22, y: 125, z: 14 };

    // Dynamic Equipment Coords
    let barbellPos: { left: Point3D; right: Point3D } | null = null;
    let dumbbellLPos: Point3D | null = null;
    let dumbbellRPos: Point3D | null = null;
    let benchCoords: { head: Point3D; foot: Point3D } | null = null;
    let pullupBarCoords: { left: Point3D; right: Point3D } | null = null;
    let cablePulleyPos: Point3D | null = null;

    // Movement Vectors / Trajectory Arrow Coords
    let trajectoryArrow: { from: ProjectedPoint; to: ProjectedPoint; label: string } | null = null;

    // KINEMATIC SOLVER ACCORDING TO EXERCISE
    const type = animationType.toLowerCase();

    if (type.includes('squat') || type.includes('sentadilla')) {
      // SQUAT (Sentadilla)
      // Hips travel backward (z: -32) and downward (y: +48)
      // Torso leans forward ~25 degrees
      // Knees push forward and outward slightly
      const squatDrop = depth * 55;
      const hipPushBack = -depth * 32;
      const torsoForward = depth * 16;

      pelvisCenter = { x: 0, y: -10 + squatDrop, z: hipPushBack };
      hipL = { x: -24 - depth * 6, y: -8 + squatDrop, z: hipPushBack };
      hipR = { x: 24 + depth * 6, y: -8 + squatDrop, z: hipPushBack };

      kneeL = { x: -28 - depth * 8, y: 55 + squatDrop * 0.35, z: 14 + depth * 14 };
      kneeR = { x: 28 + depth * 8, y: 55 + squatDrop * 0.35, z: 14 + depth * 14 };

      torsoMid = { x: 0, y: -50 + squatDrop * 0.75, z: hipPushBack * 0.5 + torsoForward * 0.5 };
      chestCenter = { x: 0, y: -82 + squatDrop * 0.8, z: torsoForward };
      shoulderL = { x: -38, y: -95 + squatDrop * 0.85, z: torsoForward * 0.9 };
      shoulderR = { x: 38, y: -95 + squatDrop * 0.85, z: torsoForward * 0.9 };
      neckPos = { x: 0, y: -108 + squatDrop * 0.85, z: torsoForward };
      headPos = { x: 0, y: -130 + squatDrop * 0.85, z: torsoForward + 4 };

      // Arms gripping Olympic bar on traps
      elbowL = { x: -48, y: -72 + squatDrop * 0.85, z: -8 };
      elbowR = { x: 48, y: -72 + squatDrop * 0.85, z: -8 };
      handL = { x: -55, y: -94 + squatDrop * 0.85, z: -2 };
      handR = { x: 55, y: -94 + squatDrop * 0.85, z: -2 };

      // Barbell on upper back / trapezius
      barbellPos = {
        left: { x: -110, y: -96 + squatDrop * 0.85, z: -4 },
        right: { x: 110, y: -96 + squatDrop * 0.85, z: -4 },
      };
    } else if (type.includes('bench') || type.includes('press_banca')) {
      // BENCH PRESS (Press de banca)
      // Supine horizontal figure on bench (y is horizontal length, z is vertical press height)
      const pressElevation = (1 - depth) * 44; // 0 down on chest, 44 up lockout

      headPos = { x: 0, y: -20, z: -65 };
      neckPos = { x: 0, y: -20, z: -45 };
      shoulderL = { x: -36, y: -18, z: -35 };
      shoulderR = { x: 36, y: -18, z: -35 };
      chestCenter = { x: 0, y: -14, z: -22 };
      torsoMid = { x: 0, y: -16, z: 5 };
      pelvisCenter = { x: 0, y: -16, z: 35 };
      hipL = { x: -20, y: -16, z: 35 };
      hipR = { x: 20, y: -16, z: 35 };

      // Legs bent down to floor for drive
      kneeL = { x: -30, y: 20, z: 42 };
      kneeR = { x: 30, y: 20, z: 42 };
      ankleL = { x: -32, y: 70, z: 42 };
      ankleR = { x: 32, y: 70, z: 42 };
      footL = { x: -32, y: 72, z: 48 };
      footR = { x: 32, y: 72, z: 48 };

      // Arms pressing bar up & down
      const barHeight = -10 + pressElevation;
      elbowL = { x: -46 - (1 - depth) * 8, y: -10, z: -30 + pressElevation * 0.4 };
      elbowR = { x: 46 + (1 - depth) * 8, y: -10, z: -30 + pressElevation * 0.4 };
      handL = { x: -45, y: -8, z: barHeight };
      handR = { x: 45, y: -8, z: barHeight };

      barbellPos = {
        left: { x: -115, y: -8, z: barHeight },
        right: { x: 115, y: -8, z: barHeight },
      };

      benchCoords = {
        head: { x: 0, y: -24, z: -75 },
        foot: { x: 0, y: -24, z: 50 },
      };
    } else if (type.includes('biceps') || type.includes('curl')) {
      // BICEPS CURL (Curl con mancuernas / barra)
      // Elbows locked at ribs, hands curl upward
      const curlAngle = depth; // 0 down, 1 full flexed
      const handY = 0 - curlAngle * 72;
      const handZ = 12 + curlAngle * 28;

      elbowL = { x: -36, y: -45, z: 2 };
      elbowR = { x: 36, y: -45, z: 2 };
      handL = { x: -34, y: handY, z: handZ };
      handR = { x: 34, y: handY, z: handZ };

      dumbbellLPos = handL;
      dumbbellRPos = handR;
    } else if (type.includes('triceps') || type.includes('pushdown')) {
      // TRICEPS PUSHDOWN (Polea)
      // Elbows tucked, forearms push down
      const pushAngle = depth; // 0 top (90 deg), 1 bottom locked
      const handY = -45 + pushAngle * 55;
      const handZ = 20 - pushAngle * 10;

      elbowL = { x: -32, y: -45, z: 4 };
      elbowR = { x: 32, y: -45, z: 4 };
      handL = { x: -20, y: handY, z: handZ };
      handR = { x: 20, y: handY, z: handZ };

      cablePulleyPos = { x: 0, y: -140, z: 15 };
    } else if (type.includes('deadlift') || type.includes('peso_muerto')) {
      // DEADLIFT (Peso muerto)
      // Hip hinge: hips push far back, torso tilts forward, bar travels along shins to hips
      const dlDrop = depth * 55;
      const dlHingeZ = -depth * 38;

      pelvisCenter = { x: 0, y: -10 + dlDrop * 0.6, z: dlHingeZ };
      hipL = { x: -22, y: -8 + dlDrop * 0.6, z: dlHingeZ };
      hipR = { x: 22, y: -8 + dlDrop * 0.6, z: dlHingeZ };

      kneeL = { x: -24, y: 55 + dlDrop * 0.3, z: -2 };
      kneeR = { x: 24, y: 55 + dlDrop * 0.3, z: -2 };

      torsoMid = { x: 0, y: -50 + dlDrop * 0.8, z: dlHingeZ * 0.5 + depth * 15 };
      chestCenter = { x: 0, y: -82 + dlDrop * 0.85, z: depth * 22 };
      headPos = { x: 0, y: -128 + dlDrop * 0.85, z: depth * 24 };

      const barY = -5 + dlDrop * 1.35;
      handL = { x: -36, y: barY, z: 8 };
      handR = { x: 36, y: barY, z: 8 };
      elbowL = { x: -38, y: barY - 40, z: 6 };
      elbowR = { x: 38, y: barY - 40, z: 6 };

      barbellPos = {
        left: { x: -110, y: barY, z: 8 },
        right: { x: 110, y: barY, z: 8 },
      };
    } else if (type.includes('pullup') || type.includes('dominada')) {
      // PULL-UP (Dominadas)
      // Hanging from overhead bar, body pulls up
      const pullElevation = depth * 55;

      pullupBarCoords = {
        left: { x: -80, y: -145, z: 0 },
        right: { x: 80, y: -145, z: 0 },
      };

      handL = { x: -55, y: -145, z: 0 };
      handR = { x: 55, y: -145, z: 0 };

      headPos = { x: 0, y: -115 - pullElevation, z: 0 };
      neckPos = { x: 0, y: -95 - pullElevation, z: 0 };
      shoulderL = { x: -38, y: -85 - pullElevation, z: 0 };
      shoulderR = { x: 38, y: -85 - pullElevation, z: 0 };
      chestCenter = { x: 0, y: -72 - pullElevation, z: 6 };
      pelvisCenter = { x: 0, y: 0 - pullElevation, z: 0 };
      kneeL = { x: -18, y: 65 - pullElevation, z: -10 };
      kneeR = { x: 18, y: 65 - pullElevation, z: -10 };
      ankleL = { x: -18, y: 125 - pullElevation, z: -25 };
      ankleR = { x: 18, y: 125 - pullElevation, z: -25 };
    } else if (type.includes('overhead') || type.includes('press_militar')) {
      // OVERHEAD PRESS (Press militar)
      const pressUp = depth * 65;
      const barY = -92 - pressUp;

      elbowL = { x: -44, y: -50 - pressUp * 0.6, z: 4 };
      elbowR = { x: 44, y: -50 - pressUp * 0.6, z: 4 };
      handL = { x: -48, y: barY, z: 2 };
      handR = { x: 48, y: barY, z: 2 };

      barbellPos = {
        left: { x: -110, y: barY, z: 2 },
        right: { x: 110, y: barY, z: 2 },
      };
    } else if (type.includes('lateral') || type.includes('elevacion')) {
      // LATERAL RAISES (Elevaciones laterales)
      const armAbduction = depth; // 0 down, 1 at 90 deg shoulder height
      const handX = 35 + armAbduction * 50;
      const handY = 0 - armAbduction * 90;

      elbowL = { x: -handX * 0.7, y: handY * 0.75 - 20, z: 0 };
      elbowR = { x: handX * 0.7, y: handY * 0.75 - 20, z: 0 };
      handL = { x: -handX, y: handY, z: 0 };
      handR = { x: handX, y: handY, z: 0 };

      dumbbellLPos = handL;
      dumbbellRPos = handR;
    } else {
      // DEFAULT / RUNNING / CARDIO / GENERIC
      const bounce = Math.sin(animProgress * Math.PI * 2) * 8;
      headPos.y += bounce;
      pelvisCenter.y += bounce;
      chestCenter.y += bounce;
    }

    // PROJECT ALL SKELETAL JOINTS TO 2D SCREEN SPACE
    const pHead = project(headPos);
    const pNeck = project(neckPos);
    const pShoulderL = project(shoulderL);
    const pShoulderR = project(shoulderR);
    const pChest = project(chestCenter);
    const pTorsoMid = project(torsoMid);
    const pPelvis = project(pelvisCenter);
    const pHipL = project(hipL);
    const pHipR = project(hipR);

    const pElbowL = project(elbowL);
    const pElbowR = project(elbowR);
    const pHandL = project(handL);
    const pHandR = project(handR);

    const pKneeL = project(kneeL);
    const pKneeR = project(kneeR);
    const pAnkleL = project(ankleL);
    const pAnkleR = project(ankleR);
    const pFootL = project(footL);
    const pFootR = project(footR);

    // 5. COLOR & SHADING PALETTE FOR ATHLETIC 3D VOLUMES
    const getMuscleColor = (muscleKey: string): { fill: string; stroke: string; glow: boolean; isPrimary: boolean } => {
      const isPri = isMusclePrimary(muscleKey);
      const isSec = isMuscleSecondary(muscleKey);

      if (isPri) {
        return {
          fill: '#10B981', // Energetic active emerald
          stroke: '#34D399',
          glow: true,
          isPrimary: true,
        };
      }
      if (isSec) {
        return {
          fill: '#059669', // Subtle secondary emerald
          stroke: '#10B981',
          glow: false,
          isPrimary: false,
        };
      }
      // Neutral athletic titanium matte finish
      return {
        fill: '#2C3530',
        stroke: '#435149',
        glow: false,
        isPrimary: false,
      };
    };

    // Helper to draw a shaded volumetric 3D muscle capsule between two projected points
    const drawMuscleCapsule = (
      p1: ProjectedPoint,
      p2: ProjectedPoint,
      radius: number,
      muscleKey: string,
      taper: number = 1.0 // ratio radius2 / radius1
    ) => {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) return;

      const nx = -dy / len;
      const ny = dx / len;

      const r1 = radius * p1.scale;
      const r2 = radius * taper * p2.scale;

      const style = getMuscleColor(muscleKey);

      ctx.save();
      if (style.glow) {
        ctx.shadowColor = 'rgba(52, 211, 153, 0.75)';
        ctx.shadowBlur = 14;
      }

      // Shaded anatomical volumetric gradient
      const grad = ctx.createLinearGradient(
        p1.x + nx * r1, p1.y + ny * r1,
        p1.x - nx * r1, p1.y - ny * r1
      );

      if (style.isPrimary) {
        grad.addColorStop(0, '#6EE7B7');
        grad.addColorStop(0.3, '#10B981');
        grad.addColorStop(1, '#065F46');
      } else if (style.glow) {
        grad.addColorStop(0, '#34D399');
        grad.addColorStop(0.5, '#059669');
        grad.addColorStop(1, '#064E3B');
      } else {
        grad.addColorStop(0, '#47564E');
        grad.addColorStop(0.4, '#2B3530');
        grad.addColorStop(1, '#1A211D');
      }

      ctx.fillStyle = grad;
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = style.isPrimary ? 2.5 : 1.2;

      ctx.beginPath();
      ctx.moveTo(p1.x + nx * r1, p1.y + ny * r1);
      ctx.lineTo(p2.x + nx * r2, p2.y + ny * r2);
      ctx.arc(p2.x, p2.y, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
      ctx.lineTo(p1.x - nx * r1, p1.y - ny * r1);
      ctx.arc(p1.x, p1.y, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Specular muscle ridge highlight
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.strokeStyle = style.isPrimary ? 'rgba(255, 255, 255, 0.45)' : 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.moveTo(p1.x + nx * r1 * 0.4, p1.y + ny * r1 * 0.4);
      ctx.lineTo(p2.x + nx * r2 * 0.4, p2.y + ny * r2 * 0.4);
      ctx.stroke();

      ctx.restore();
    };

    // Helper to draw realistic shaded joint orb
    const drawJoint = (p: ProjectedPoint, r: number, highlight: boolean = false) => {
      ctx.save();
      const rad = r * p.scale;
      const grad = ctx.createRadialGradient(
        p.x - rad * 0.3, p.y - rad * 0.3, rad * 0.1,
        p.x, p.y, rad
      );
      if (highlight) {
        grad.addColorStop(0, '#A7F3D0');
        grad.addColorStop(0.5, '#10B981');
        grad.addColorStop(1, '#065F46');
        ctx.shadowColor = 'rgba(52, 211, 153, 0.6)';
        ctx.shadowBlur = 8;
      } else {
        grad.addColorStop(0, '#5A6C62');
        grad.addColorStop(0.6, '#313C36');
        grad.addColorStop(1, '#19201C');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = highlight ? '#6EE7B7' : '#45554B';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    };

    // 6. DRAW EQUIPMENT (BACK LAYER - e.g. Bench or Pull-up rig)
    if (benchCoords) {
      const pHeadBench = project(benchCoords.head);
      const pFootBench = project(benchCoords.foot);

      // Bench Pad (Padded black leather with stitched edges)
      ctx.save();
      ctx.lineWidth = 20 * pHeadBench.scale;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#222825';
      ctx.beginPath();
      ctx.moveTo(pHeadBench.x, pHeadBench.y);
      ctx.lineTo(pFootBench.x, pFootBench.y);
      ctx.stroke();

      // Top stitching seam
      ctx.lineWidth = 2 * pHeadBench.scale;
      ctx.strokeStyle = '#34D399';
      ctx.stroke();

      // Bench steel legs
      ctx.strokeStyle = '#38443D';
      ctx.lineWidth = 6 * pHeadBench.scale;
      ctx.beginPath();
      ctx.moveTo(pHeadBench.x, pHeadBench.y);
      ctx.lineTo(pHeadBench.x, pHeadBench.y + 40);
      ctx.moveTo(pFootBench.x, pFootBench.y);
      ctx.lineTo(pFootBench.x, pFootBench.y + 40);
      ctx.stroke();
      ctx.restore();
    }

    if (pullupBarCoords) {
      const pL = project(pullupBarCoords.left);
      const pR = project(pullupBarCoords.right);
      ctx.save();
      // Steel bar
      ctx.strokeStyle = '#D1D5DB';
      ctx.lineWidth = 8 * pL.scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
      // Knurled grip grips
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 9 * pL.scale;
      ctx.beginPath();
      ctx.moveTo(pL.x + 20, pL.y);
      ctx.lineTo(pL.x + 55, pL.y);
      ctx.moveTo(pR.x - 55, pR.y);
      ctx.lineTo(pR.x - 20, pR.y);
      ctx.stroke();
      ctx.restore();
    }

    // 7. DRAW ATHLETIC HUMAN ANATOMY (DEPTH-SORTED VOLUMES)

    // A. LOWER BODY (Piernas, Cuádriceps, Isquiotibiales, Gemelos)
    // Left Leg
    drawMuscleCapsule(pHipL, pKneeL, 14, 'cuádriceps', 0.85);
    drawJoint(pKneeL, 9, isMusclePrimary('cuádriceps'));
    drawMuscleCapsule(pKneeL, pAnkleL, 11, 'gemelos', 0.65);
    drawJoint(pAnkleL, 6);

    // Left Athletic Training Shoe
    ctx.save();
    ctx.fillStyle = '#1E2522';
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(pFootL.x, pFootL.y, 14 * pFootL.scale, 6 * pFootL.scale, yaw * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Right Leg
    drawMuscleCapsule(pHipR, pKneeR, 14, 'cuádriceps', 0.85);
    drawJoint(pKneeR, 9, isMusclePrimary('cuádriceps'));
    drawMuscleCapsule(pKneeR, pAnkleR, 11, 'gemelos', 0.65);
    drawJoint(pAnkleR, 6);

    // Right Athletic Training Shoe
    ctx.save();
    ctx.fillStyle = '#1E2522';
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(pFootR.x, pFootR.y, 14 * pFootR.scale, 6 * pFootR.scale, -yaw * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // B. PELVIS & GLUTEUS
    const gluteStyle = getMuscleColor('glúteos');
    ctx.save();
    if (gluteStyle.glow) {
      ctx.shadowColor = 'rgba(52, 211, 153, 0.7)';
      ctx.shadowBlur = 12;
    }
    const pelvisGrad = ctx.createRadialGradient(
      pPelvis.x, pPelvis.y, 4,
      pPelvis.x, pPelvis.y, 22 * pPelvis.scale
    );
    if (gluteStyle.isPrimary) {
      pelvisGrad.addColorStop(0, '#6EE7B7');
      pelvisGrad.addColorStop(0.5, '#10B981');
      pelvisGrad.addColorStop(1, '#065F46');
    } else {
      pelvisGrad.addColorStop(0, '#435149');
      pelvisGrad.addColorStop(0.6, '#28322D');
      pelvisGrad.addColorStop(1, '#1A211D');
    }
    ctx.fillStyle = pelvisGrad;
    ctx.strokeStyle = gluteStyle.stroke;
    ctx.lineWidth = gluteStyle.isPrimary ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.ellipse(pPelvis.x, pPelvis.y, 26 * pPelvis.scale, 18 * pPelvis.scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // C. TORSO & CORE & BACK (Sculpted V-taper, Rectus Abdominis, Pectorales, Dorsales)
    // Spine & Core column
    drawMuscleCapsule(pPelvis, pTorsoMid, 22, 'core', 0.95);
    drawMuscleCapsule(pTorsoMid, pChest, 24, 'pecho', 1.1);

    // Anatomical 6-pack abdominal definition lines
    ctx.save();
    const coreActive = isMusclePrimary('core') || isMusclePrimary('abdomen');
    ctx.strokeStyle = coreActive ? '#34D399' : 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = coreActive ? 2 : 1;
    // Central linea alba
    ctx.beginPath();
    ctx.moveTo(pChest.x, pChest.y);
    ctx.lineTo(pPelvis.x, pPelvis.y);
    ctx.stroke();
    // 3 horizontal ab tendinous intersections
    for (let f = 0.3; f <= 0.7; f += 0.2) {
      const midY = pChest.y + (pPelvis.y - pChest.y) * f;
      const midX = pChest.x + (pPelvis.x - pChest.x) * f;
      ctx.beginPath();
      ctx.moveTo(midX - 10 * pChest.scale, midY);
      ctx.lineTo(midX + 10 * pChest.scale, midY);
      ctx.stroke();
    }
    ctx.restore();

    // Pectoral major plates (Left and Right chest plates)
    const chestStyle = getMuscleColor('pecho');
    ctx.save();
    if (chestStyle.glow) {
      ctx.shadowColor = 'rgba(52, 211, 153, 0.8)';
      ctx.shadowBlur = 14;
    }
    const chestGrad = ctx.createLinearGradient(
      pShoulderL.x, pChest.y,
      pShoulderR.x, pChest.y
    );
    if (chestStyle.isPrimary) {
      chestGrad.addColorStop(0, '#065F46');
      chestGrad.addColorStop(0.3, '#10B981');
      chestGrad.addColorStop(0.5, '#064E3B');
      chestGrad.addColorStop(0.7, '#10B981');
      chestGrad.addColorStop(1, '#065F46');
    } else {
      chestGrad.addColorStop(0, '#2C3631');
      chestGrad.addColorStop(0.5, '#404E46');
      chestGrad.addColorStop(1, '#2C3631');
    }
    ctx.fillStyle = chestGrad;
    ctx.strokeStyle = chestStyle.stroke;
    ctx.lineWidth = chestStyle.isPrimary ? 2.5 : 1.2;

    // Left Pec
    ctx.beginPath();
    ctx.ellipse(
      pChest.x - 14 * pChest.scale, pChest.y - 2 * pChest.scale,
      15 * pChest.scale, 11 * pChest.scale,
      -0.1, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();

    // Right Pec
    ctx.beginPath();
    ctx.ellipse(
      pChest.x + 14 * pChest.scale, pChest.y - 2 * pChest.scale,
      15 * pChest.scale, 11 * pChest.scale,
      0.1, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // D. SHOULDERS (Deltoides anterior/lateral/posterior)
    drawJoint(pShoulderL, 13, isMusclePrimary('deltoides') || isMusclePrimary('hombros'));
    drawJoint(pShoulderR, 13, isMusclePrimary('deltoides') || isMusclePrimary('hombros'));

    // E. ARMS (Bíceps, Tríceps, Antebrazo, Manos)
    // Left Arm
    const bicepOrTricep = isMusclePrimary('tríceps') ? 'tríceps' : 'bíceps';
    drawMuscleCapsule(pShoulderL, pElbowL, 11, bicepOrTricep, 0.85);
    drawJoint(pElbowL, 8);
    drawMuscleCapsule(pElbowL, pHandL, 9, 'antebrazo', 0.7);
    drawJoint(pHandL, 6);

    // Right Arm
    drawMuscleCapsule(pShoulderR, pElbowR, 11, bicepOrTricep, 0.85);
    drawJoint(pElbowR, 8);
    drawMuscleCapsule(pElbowR, pHandR, 9, 'antebrazo', 0.7);
    drawJoint(pHandR, 6);

    // F. NECK & SCULPTED 3D HEAD (Athletic Head with Jawline & Visor)
    drawMuscleCapsule(pNeck, pHead, 10, 'trapecio', 1.0);

    ctx.save();
    const headRadius = 15 * pHead.scale;
    const headGrad = ctx.createRadialGradient(
      pHead.x - headRadius * 0.3, pHead.y - headRadius * 0.3, headRadius * 0.1,
      pHead.x, pHead.y, headRadius
    );
    headGrad.addColorStop(0, '#5A6C62');
    headGrad.addColorStop(0.5, '#35433C');
    headGrad.addColorStop(1, '#1A211D');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#4A5B52';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(pHead.x, pHead.y, headRadius * 0.9, headRadius * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleek Athletic Optical Visor (shows looking direction in 3D)
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2.5;
    const visorAngle = Math.sin(yaw);
    ctx.beginPath();
    ctx.moveTo(pHead.x - 8 * pHead.scale + visorAngle * 4, pHead.y - 2 * pHead.scale);
    ctx.lineTo(pHead.x + 8 * pHead.scale + visorAngle * 4, pHead.y - 2 * pHead.scale);
    ctx.stroke();
    ctx.restore();

    // 8. DRAW EQUIPMENT (FRONT LAYER - Olympic Barbell, Dumbbells, Kettlebell)
    if (barbellPos) {
      const pBarL = project(barbellPos.left);
      const pBarR = project(barbellPos.right);

      ctx.save();
      // Chrome Barbell Shaft
      const shaftGrad = ctx.createLinearGradient(pBarL.x, pBarL.y, pBarR.x, pBarR.y);
      shaftGrad.addColorStop(0, '#E5E7EB');
      shaftGrad.addColorStop(0.5, '#F3F4F6');
      shaftGrad.addColorStop(1, '#9CA3AF');

      ctx.strokeStyle = shaftGrad;
      ctx.lineWidth = 6 * pBarL.scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pBarL.x, pBarL.y);
      ctx.lineTo(pBarR.x, pBarR.y);
      ctx.stroke();

      // Knurling texture zones on barbell
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
      ctx.lineWidth = 6 * pBarL.scale;
      // Center knurl
      const cx = (pBarL.x + pBarR.x) / 2;
      const cy = (pBarL.y + pBarR.y) / 2;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy);
      ctx.lineTo(cx + 15, cy);
      ctx.stroke();

      // Olympic Discs / Bumper Plates with outer rims and 20 KG label
      const drawOlympicPlate = (px: number, py: number, r: number, color: string, label: string) => {
        ctx.save();
        const rad = r * pBarL.scale;
        // Shadow
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 10;
        // Disc body
        ctx.fillStyle = color;
        ctx.strokeStyle = '#F9FAFB';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(px, py, rad * 0.35, rad, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner chrome ring hub
        ctx.fillStyle = '#D1D5DB';
        ctx.beginPath();
        ctx.ellipse(px, py, rad * 0.12, rad * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();

        // Weight text stamp
        if (pBarL.scale > 0.85) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, px, py - rad * 0.45);
        }
        ctx.restore();
      };

      // Outer plates Left
      drawOlympicPlate(pBarL.x + 25, pBarL.y, 38, '#1E293B', '20 KG');
      drawOlympicPlate(pBarL.x + 14, pBarL.y, 34, '#2563EB', '15 KG');
      // Collar clamp
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(pBarL.x + 36, pBarL.y, 4, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outer plates Right
      drawOlympicPlate(pBarR.x - 25, pBarR.y, 38, '#1E293B', '20 KG');
      drawOlympicPlate(pBarR.x - 14, pBarR.y, 34, '#2563EB', '15 KG');
      // Collar clamp
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(pBarR.x - 36, pBarR.y, 4, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    if (dumbbellLPos && dumbbellRPos) {
      const pDL = project(dumbbellLPos);
      const pDR = project(dumbbellRPos);

      const drawProDumbbell = (p: ProjectedPoint) => {
        ctx.save();
        const r = 16 * p.scale;
        // Knurled chrome handle
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 5 * p.scale;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 12);
        ctx.lineTo(p.x, p.y + 12);
        ctx.stroke();

        // Hex cast iron heads
        ctx.fillStyle = '#181E1B';
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 1.5;
        // Top head
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 14, r, r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bottom head
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 14, r, r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Stamped weight
        ctx.fillStyle = '#E5E7EB';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('12 KG', p.x, p.y - 13);
        ctx.restore();
      };

      drawProDumbbell(pDL);
      drawProDumbbell(pDR);
    }

    if (cablePulleyPos) {
      const pPulley = project(cablePulleyPos);
      ctx.save();
      // Pulley wheel
      ctx.fillStyle = '#4B5563';
      ctx.beginPath();
      ctx.arc(pPulley.x, pPulley.y, 12 * pPulley.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9CA3AF';
      ctx.stroke();

      // Steel braided cables extending to hands
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2 * pPulley.scale;
      ctx.beginPath();
      ctx.moveTo(pPulley.x, pPulley.y);
      ctx.lineTo(pHandL.x, pHandL.y);
      ctx.moveTo(pPulley.x, pPulley.y);
      ctx.lineTo(pHandR.x, pHandR.y);
      ctx.stroke();
      ctx.restore();
    }

    // 9. BIOMECHANICAL RANGE OF MOTION ARROW & GUIDE
    ctx.save();
    const arrowDir = animProgress < 0.5 ? 1 : -1; // down or up
    const arrowX = width * 0.84;
    const arrowStartY = heightPx * 0.35;
    const arrowEndY = heightPx * 0.65;
    const currentArrowY = arrowStartY + (arrowEndY - arrowStartY) * depth;

    // Laser alignment vertical guideline
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.2)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(arrowX, arrowStartY);
    ctx.lineTo(arrowX, arrowEndY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing Arrow Head
    ctx.fillStyle = '#34D399';
    ctx.shadowColor = 'rgba(52, 211, 153, 0.8)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    if (arrowDir > 0) {
      // Pointing down
      ctx.moveTo(arrowX, currentArrowY + 8);
      ctx.lineTo(arrowX - 6, currentArrowY - 4);
      ctx.lineTo(arrowX + 6, currentArrowY - 4);
    } else {
      // Pointing up
      ctx.moveTo(arrowX, currentArrowY - 8);
      ctx.lineTo(arrowX - 6, currentArrowY + 4);
      ctx.lineTo(arrowX + 6, currentArrowY + 4);
    }
    ctx.closePath();
    ctx.fill();

    // ROM Percentage text
    ctx.shadowBlur = 0;
    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#6EE7B7';
    ctx.textAlign = 'right';
    const romPercent = Math.round(depth * 100);
    ctx.fillText(`ROM ${romPercent}%`, arrowX - 10, currentArrowY + 3);
    ctx.restore();

    ctx.restore();
  }, [
    animProgress,
    yaw,
    pitch,
    zoom,
    animationType,
    primaryMuscles,
    secondaryMuscles,
    height,
  ]);

  // Touch and Mouse interactive 360° Drag Orbiting handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!interactive) return;
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !interactive) return;
    const deltaX = e.clientX - lastMousePosRef.current.x;
    const deltaY = e.clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };

    // Orbit sensitivity
    setYaw((prev) => (prev + deltaX * 0.012) % (Math.PI * 2));
    setPitch((prev) => Math.max(-0.25, Math.min(0.35, prev + deltaY * 0.008)));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Touch support for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!interactive || e.touches.length !== 1) return;
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || !interactive || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - lastMousePosRef.current.x;
    const deltaY = e.touches[0].clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };

    setYaw((prev) => (prev + deltaX * 0.015) % (Math.PI * 2));
    setPitch((prev) => Math.max(-0.25, Math.min(0.35, prev + deltaY * 0.01)));
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
  };

  // Zoom controls
  const handleZoomIn = () => setZoom((prev) => Math.min(1.45, prev + 0.1));
  const handleZoomOut = () => setZoom((prev) => Math.max(0.75, prev - 0.1));
  const handleRotateCycle = () => {
    const sequence: CameraPreset[] = ['front', 'three_quarter', 'side', 'back'];
    const currIdx = sequence.indexOf(cameraPreset);
    const next = sequence[(currIdx + 1) % sequence.length];
    applyPreset(next);
  };

  return (
    <div
      className={`relative w-full rounded-[28px] overflow-hidden bg-[#0F1311] border border-stone-800 shadow-xl flex flex-col select-none ${className}`}
      style={{ minHeight: typeof height === 'number' ? `${height}px` : height }}
    >
      {/* Top Header Bar with Model Brand & Preset Angle Selector */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        
        {/* Left: 3D Biomechanical Badge */}
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-emerald-900/60 pointer-events-auto shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 font-heading">
            VITALIA 3D FITNESS
          </span>
          <span className="text-[10px] font-semibold text-stone-400 border-l border-stone-700 pl-2">
            {equipmentName}
          </span>
        </div>

        {/* Right: Camera Angle Presets & Zoom Buttons as requested in section 8 */}
        <div className="flex items-center gap-1.5 pointer-events-auto bg-black/60 backdrop-blur-md p-1 rounded-2xl border border-stone-800">
          <button
            type="button"
            onClick={() => applyPreset('front')}
            className={`px-2 py-1 rounded-xl text-[10px] font-extrabold transition ${
              cameraPreset === 'front'
                ? 'bg-[#10B981] text-black shadow-sm'
                : 'text-stone-300 hover:text-white hover:bg-stone-800'
            }`}
            title="Vista Frontal (0°)"
          >
            Frontal
          </button>

          <button
            type="button"
            onClick={() => applyPreset('three_quarter')}
            className={`px-2 py-1 rounded-xl text-[10px] font-extrabold transition ${
              cameraPreset === 'three_quarter'
                ? 'bg-[#10B981] text-black shadow-sm'
                : 'text-stone-300 hover:text-white hover:bg-stone-800'
            }`}
            title="Vista 3/4 Perspectiva (45°)"
          >
            3/4
          </button>

          <button
            type="button"
            onClick={() => applyPreset('side')}
            className={`px-2 py-1 rounded-xl text-[10px] font-extrabold transition ${
              cameraPreset === 'side'
                ? 'bg-[#10B981] text-black shadow-sm'
                : 'text-stone-300 hover:text-white hover:bg-stone-800'
            }`}
            title="Vista Lateral (90°)"
          >
            Lateral
          </button>

          <button
            type="button"
            onClick={() => applyPreset('back')}
            className={`px-2 py-1 rounded-xl text-[10px] font-extrabold transition ${
              cameraPreset === 'back'
                ? 'bg-[#10B981] text-black shadow-sm'
                : 'text-stone-300 hover:text-white hover:bg-stone-800'
            }`}
            title="Vista Trasera (180°)"
          >
            Trasero
          </button>

          {/* Quick Rotate Cycle */}
          <button
            type="button"
            onClick={handleRotateCycle}
            className="w-6 h-6 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center transition ml-1"
            title="Rotar ángulo de cámara"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>

          {/* Zoom controls */}
          <button
            type="button"
            onClick={handleZoomIn}
            className="w-6 h-6 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center transition"
            title="Acercar (+)"
          >
            <ZoomIn className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="w-6 h-6 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 flex items-center justify-center transition"
            title="Alejar (−)"
          >
            <ZoomOut className="w-3 h-3" />
          </button>
        </div>

      </div>

      {/* Main 3D Canvas Viewport */}
      <div
        className="w-full flex-1 flex items-center justify-center relative cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
          style={{ minHeight: typeof height === 'number' ? `${height}px` : height }}
        />

        {/* Orbit Drag Instruction Overlay (Discreet) */}
        <div className="absolute top-14 left-3 pointer-events-none opacity-40 hover:opacity-100 transition text-[9px] text-stone-400 flex items-center gap-1">
          <span>Arrastra para rotar 360° libremente</span>
        </div>

        {/* Muscle Activation Overlay Badge (Section 2) */}
        <div className="absolute bottom-14 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
          <div className="bg-black/75 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-emerald-900/60 shadow-md flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold text-white">
              Principal: <strong className="text-emerald-400 font-black">{primaryMuscles.join(', ')}</strong>
            </span>
          </div>

          {secondaryMuscles && secondaryMuscles.length > 0 && (
            <div className="bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-xl border border-stone-800 shadow-md flex items-center gap-2 text-[10px] text-stone-300">
              <span className="w-2 h-2 rounded-full bg-emerald-700" />
              <span>Secundarios: {secondaryMuscles.slice(0, 3).join(' • ')}</span>
            </div>
          )}
        </div>

        {/* Current Biomechanical Phase Tag */}
        <div className="absolute bottom-14 right-3 z-10 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-800 text-right pointer-events-none">
          <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest block font-heading">
            {phases[phaseIndex].label}
          </span>
          <span className="text-[11px] font-semibold text-stone-200">
            {phases[phaseIndex].desc}
          </span>
        </div>
      </div>

      {/* Bottom Controls Bar (Section 3: Play/Pause, Timeline Dots, Phase Scrubber) */}
      {showControls && (
        <div className="w-full bg-[#141916] border-t border-stone-800/80 px-4 py-2.5 z-20 flex items-center justify-between">
          
          {/* Play / Pause / Reset */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-[#10B981] hover:text-black text-white flex items-center justify-center transition shadow-xs"
              title={isPlaying ? 'Pausar animación' : 'Reanudar loop'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setAnimProgress(0);
                setIsPlaying(true);
              }}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-stone-700 text-stone-300 hover:text-white flex items-center justify-center transition"
              title="Reiniciar repetición"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Biomechanical 5-Phase Timeline Dots */}
          <div className="flex items-center gap-1.5">
            {phases.map((ph, idx) => {
              const isActive = phaseIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const targets = [0.05, 0.30, 0.52, 0.75, 0.95];
                    setAnimProgress(targets[idx]);
                    setIsPlaying(false);
                  }}
                  className={`h-2.5 rounded-full transition-all flex items-center justify-center ${
                    isActive ? 'w-8 bg-[#34D399] shadow-sm' : 'w-2 bg-stone-700 hover:bg-stone-500'
                  }`}
                  title={`${ph.label}: ${ph.desc}`}
                />
              );
            })}
          </div>

          {/* Rep Speed / Loop Badge */}
          <div className="text-[10px] font-bold text-stone-400 bg-white/5 px-2 py-1 rounded-lg">
            <span>Tempo 2.4s • 60 FPS</span>
          </div>

        </div>
      )}
    </div>
  );
};
