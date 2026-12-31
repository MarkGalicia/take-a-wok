declare module "three" {
  export const SRGBColorSpace: string;

  export class Vector2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
  }

  export class BufferAttribute {
    count: number;
    getX(index: number): number;
    getY(index: number): number;
    setX(index: number, x: number): this;
    setZ(index: number, z: number): this;
  }

  export class BufferGeometry {
    attributes: Record<string, BufferAttribute | undefined>;
    index: {
      count: number;
      getX(index: number): number;
      setX(index: number, value: number): void;
    } | null;
    computeVertexNormals(): void;
    dispose(): void;
  }

  export class PlaneGeometry extends BufferGeometry {
    constructor(width?: number, height?: number, widthSegments?: number, heightSegments?: number);
  }

  export class Texture {
    colorSpace: string;
    anisotropy: number;
    dispose(): void;
  }

  export class CanvasTexture extends Texture {
    constructor(canvas: HTMLCanvasElement);
  }

  export class Material {
    transparent: boolean;
    opacity: number;
    dispose(): void;
  }

  export class MeshBasicMaterial extends Material {
    map: Texture | null;
    depthWrite: boolean;
    constructor(parameters?: {
      map?: Texture | null;
      transparent?: boolean;
      depthWrite?: boolean;
      opacity?: number;
    });
  }

  export class MeshPhysicalMaterial extends Material {
    map: Texture | null;
    alphaTest: number;
    roughness: number;
    metalness: number;
    clearcoat: number;
    clearcoatRoughness: number;
    envMapIntensity: number;
    needsUpdate: boolean;
    constructor(parameters?: {
      transparent?: boolean;
      alphaTest?: number;
      roughness?: number;
      metalness?: number;
      clearcoat?: number;
      clearcoatRoughness?: number;
      envMapIntensity?: number;
    });
  }

  export class Object3D {
    visible: boolean;
    parent: Object3D | null;
    position: {
      set(x: number, y: number, z: number): void;
    };
    scale: {
      set(x: number, y: number, z: number): void;
    };
    rotation: {
      order: string;
      set(x: number, y: number, z: number): void;
    };
    add(...objects: Object3D[]): this;
  }

  export class Group extends Object3D {}

  export class Mesh extends Object3D {
    renderOrder: number;
    constructor(geometry?: BufferGeometry, material?: Material);
  }

  export class Scene extends Object3D {
    environment: Texture | null;
  }

  export class AmbientLight extends Object3D {
    constructor(color?: number, intensity?: number);
  }

  export class DirectionalLight extends Object3D {
    constructor(color?: number, intensity?: number);
  }

  export class Camera extends Object3D {}

  export class PerspectiveCamera extends Camera {
    fov: number;
    aspect: number;
    near: number;
    far: number;
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    updateProjectionMatrix(): void;
  }

  export class WebGLRenderTarget {
    texture: Texture;
    dispose(): void;
  }

  export class PMREMGenerator {
    constructor(renderer: WebGLRenderer);
    fromScene(scene: Scene, sigma?: number): WebGLRenderTarget;
    dispose(): void;
  }

  export class WebGLRenderer {
    outputColorSpace: string;
    constructor(parameters?: { canvas?: HTMLCanvasElement; antialias?: boolean; alpha?: boolean });
    setPixelRatio(ratio: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Scene, camera: Camera): void;
    dispose(): void;
  }

  export interface Intersection {
    object: Object3D;
  }

  export class Raycaster {
    setFromCamera(coords: Vector2, camera: Camera): void;
    intersectObjects(objects: Object3D[], recursive?: boolean): Intersection[];
  }
}

declare module "three/examples/jsm/environments/RoomEnvironment.js" {
  import { Scene } from "three";
  export class RoomEnvironment extends Scene {
    constructor();
  }
}
