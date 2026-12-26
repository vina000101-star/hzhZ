import * as THREE from 'three';
export class CameraController {
  yaw = 0;
  private pitch = 0.12;
  private target = new THREE.Vector3();
  private desired = new THREE.Vector3();
  private raycaster = new THREE.Raycaster();
  private obstacles: THREE.Object3D[] = [];
  constructor(private camera: THREE.PerspectiveCamera, private player: THREE.Object3D, scene: THREE.Scene) {
    this.obstacles = scene.children.filter(o => o.userData.cameraObstacle === true);
    window.addEventListener('mousemove', e => {
      if (document.pointerLockElement) this.look(e.movementX, e.movementY);
    });
    window.addEventListener('click', () => {
      if (innerWidth > 760 && !document.pointerLockElement) document.body.requestPointerLock?.();
    });
  }
  look(dx:number,dy:number):void {
    this.yaw -= dx * 0.0025;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy*0.002, -0.65, 0.8);
  }
  update(dt:number):void {
    const forward = new THREE.Vector3(Math.sin(this.yaw),0,-Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw),0,Math.sin(this.yaw));
    this.target.copy(this.player.position).add(new THREE.Vector3(0,1.42,0));
    this.desired.copy(this.target).addScaledVector(right,0.62).add(new THREE.Vector3(0,0.34,0)).addScaledVector(forward,-3.8);
    const ray = this.desired.clone().sub(this.target);
    this.raycaster.set(this.target,ray.clone().normalize()); this.raycaster.far = ray.length();
    const hits = this.raycaster.intersectObjects(this.obstacles,true);
    if (hits.length) this.desired.copy(this.target).addScaledVector(ray.normalize(),Math.max(0.55,hits[0].distance-0.2));
    this.camera.position.lerp(this.desired,1-Math.exp(-7.5*dt));
    const lookAt = this.target.clone().add(new THREE.Vector3(0,this.pitch,0));
    this.camera.lookAt(lookAt);
  }
}