import * as THREE from 'three';
import { Environment } from './Environment';
import { PlayerController } from './PlayerController';
import { CameraController } from './CameraController';
import { InputManager } from './InputManager';
import { PostFX } from './PostFX';
import { HUD } from './UI/HUD';

export class Game {
  private renderer!: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
  private environment!: Environment;
  private player!: PlayerController;
  private cameraController!: CameraController;
  private input = new InputManager();
  private post!: PostFX;
  private hud = new HUD();
  private clock = new THREE.Clock();
  private fpsSamples: number[] = [];
  private lowFpsTime = 0;
  private reduced = false;

  async start(): Promise<void> {
    // WebGL2 diperlukan agar pipeline grafis berjalan konsisten.
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
    if (!context) throw new Error('Perangkat tidak mendukung WebGL2.');
    this.renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    document.getElementById('app')!.prepend(canvas);

    this.scene.background = new THREE.Color(0xcbd9e4);
    this.scene.fog = new THREE.FogExp2(0xcbd9e4, 0.012);
    this.environment = new Environment(this.scene);
    this.environment.build();
    this.player = new PlayerController(this.scene);
    this.cameraController = new CameraController(this.camera, this.player.root, this.scene);
    this.post = new PostFX(this.renderer, this.scene, this.camera);
    this.hud.show();
    this.hud.bindRun((active) => this.input.setRun(active));
    this.hud.bindJoystick((x, y) => this.input.setTouchMove(x, y));
    this.hud.bindLook((dx, dy) => this.cameraController.look(dx, dy));
    this.hud.bindLook((dx, dy) => this.cameraController.look(dx, dy));
    this.hud.setProgress(100, 'Dunia siap — selamat menjelajah');
    window.addEventListener('resize', this.onResize);
    this.animate();
  }

  private onResize = (): void => {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
    this.post.resize(innerWidth, innerHeight);
  };

  private animate = (): void => {
    requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const state = this.input.update();
    this.player.update(dt, state, this.cameraController.yaw);
    this.cameraController.update(dt);
    this.environment.update(dt);
    this.post.render();
    this.adaptQuality(dt);
  };

  private adaptQuality(dt: number): void {
    const fps = 1 / Math.max(dt, 0.001);
    this.fpsSamples.push(fps);
    if (this.fpsSamples.length > 45) this.fpsSamples.shift();
    const average = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
    if (average < 45) this.lowFpsTime += dt;
    else this.lowFpsTime = Math.max(0, this.lowFpsTime - dt * 2);
    if (this.lowFpsTime > 3 && !this.reduced) {
      this.reduced = true;
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
      this.post.setReducedQuality(true);
    }
  }
}