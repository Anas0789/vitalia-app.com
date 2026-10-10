import React from 'react';
import { Fitness3DViewer, Fitness3DViewerProps } from './Fitness3DViewer';

interface Props {
  animationType?: string;
  exerciseName: string;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  equipmentName?: string;
  autoPlay?: boolean;
  className?: string;
  height?: number | string;
  showControls?: boolean;
  showTechniqueOverlay?: boolean;
}

export const MannequinAnimation: React.FC<Props> = (props) => {
  return <Fitness3DViewer {...props} />;
};

export { Fitness3DViewer };
export default MannequinAnimation;
