import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export interface ModelViewerAttributes extends HTMLAttributes<HTMLElement> {
  src?: string;
  alt?: string;
  poster?: string;
  loading?: 'auto' | 'lazy' | 'eager';
  reveal?: 'auto' | 'interaction' | 'manual';
  ar?: boolean;
  'ar-modes'?: string;
  'camera-controls'?: boolean;
  'disable-zoom'?: boolean;
  'auto-rotate'?: boolean;
  'auto-rotate-delay'?: number | string;
  'rotation-per-second'?: string;
  'shadow-intensity'?: number | string;
  'shadow-softness'?: number | string;
  exposure?: number | string;
  'tone-mapping'?: string;
  'environment-image'?: string;
  'camera-orbit'?: string;
  'camera-target'?: string;
  'min-camera-orbit'?: string;
  'max-camera-orbit'?: string;
  'field-of-view'?: string;
  'interaction-prompt'?: 'auto' | 'none';
  'touch-action'?: string;
}

export type ModelViewerElement = HTMLElement & {
  resetTurntableRotation?: () => void;
  jumpCameraToGoal?: () => void;
  cameraOrbit?: string;
  cameraTarget?: string;
  fieldOfView?: string;
  dismissPoster?: () => void;
  showPoster?: () => void;
  loaded?: boolean;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<ModelViewerAttributes, ModelViewerElement>;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<ModelViewerAttributes, ModelViewerElement>;
    }
  }
}
