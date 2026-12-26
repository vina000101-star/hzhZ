import * as THREE from 'three';
import type { MoveInput } from './InputManager';

export class PlayerController {
  readonly root = new THREE.Group();
  private visual = new THREE.Group();
  private velocity = new THREE.Vector3();
  private walkPhase = 0;
  private leftLeg!: THREE.Group;
  private rightLeg!: THREE.Group;
  private leftArm!: THREE.Group;
  private rightArm!: THREE.Group;
  private sword!: THREE.Group;
  private robe!: THREE.Mesh;
  private hair!: THREE.Group;

  constructor(private scene: THREE.Scene) {
    this.root.position.set(0, 0, 4);
    this.scene.add(this.root);
    this.root.add(this.visual);
    this.buildCharacter();
  }

  private buildCharacter(): void {
    const robeMat = new THREE.MeshPhysicalMaterial({ color: 0xd8e0e3, roughness: 0.72, sheen: 0.35, sheenColor: 0xb9d3e2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x20262c, roughness: 0.78 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xe3c7b8, roughness: 0.8 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0xe7edf0, roughness: 0.42, metalness: 0.08 });
    const silver = new THREE.MeshStandardMaterial({ color: 0x9caeb8, metalness: 0.78, roughness: 0.25 });
    const make = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, pos: [number,number,number], scale?: [number,number,number]) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (scale) m.scale.set(...scale);
      m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
    };
    // Siluet pendekar: jubah berlapis, rambut putih panjang, sabuk gelap.
    make(new THREE.CapsuleGeometry(0.22, 0.58, 8, 16), robeMat, this.visual, [0, 1.12, 0], [1.15, 1.05, 0.72]);
    this.robe = make(new THREE.ConeGeometry(0.47, 0.92, 8, 1, true), robeMat, this.visual, [0, 0.68, 0], [1, 1, 0.72]);
    make(new THREE.CylinderGeometry(0.255, 0.29, 0.13, 16), darkMat, this.visual, [0, 0.86, 0]);
    make(new THREE.SphereGeometry(0.17, 24, 20), skin, this.visual, [0, 1.78, 0.02], [0.82, 1.12, 0.86]);
    make(new THREE.CylinderGeometry(0.09, 0.11, 0.28, 12), robeMat, this.visual, [0, 1.55, 0]);
    this.hair = new THREE.Group(); this.hair.position.set(0, 1.91, -0.02); this.visual.add(this.hair);
    make(new THREE.SphereGeometry(0.19, 20, 16), hairMat, this.hair, [0, 0.04, -0.025], [1, 1.05, 0.9]);
    make(new THREE.ConeGeometry(0.15, 0.42, 12), hairMat, this.hair, [0, 0.22, -0.01], [1, 1, 0.9]).rotation.x = -0.18;
    make(new THREE.CapsuleGeometry(0.075, 0.82, 5, 8), hairMat, this.hair, [0, -0.37, -0.17], [1, 1, 0.8]).rotation.x = -0.12;
    for (let i=0;i<7;i++) {
      const strand = make(new THREE.CapsuleGeometry(0.012, 0.7 + i*0.045, 3, 5), hairMat, this.hair,
        [(i-3)*0.035, -0.38, -0.2 - Math.abs(i-3)*0.012]);
      strand.rotation.z = (i-3)*0.045;
    }
    this.leftArm = new THREE.Group(); this.leftArm.position.set(-0.27, 1.42, 0); this.visual.add(this.leftArm);
    this.rightArm = new THREE.Group(); this.rightArm.position.set(0.27, 1.42, 0); this.visual.add(this.rightArm);
    for (const [arm, side] of [[this.leftArm,-1],[this.rightArm,1]] as [THREE.Group,number][]) {
      make(new THREE.CapsuleGeometry(0.085, 0.48, 5, 10), robeMat, arm, [side*0.04,-0.25,0], [1,1,1]).rotation.z = side*0.28;
      make(new THREE.SphereGeometry(0.075, 12, 10), skin, arm, [side*0.12,-0.53,0.02]);
    }
    this.leftLeg = new THREE.Group(); this.leftLeg.position.set(-0.13,0.55,0); this.visual.add(this.leftLeg);
    this.rightLeg = new THREE.Group(); this.rightLeg.position.set(0.13,0.55,0); this.visual.add(this.rightLeg);
    for (const leg of [this.leftLeg,this.rightLeg]) {
      make(new THREE.CapsuleGeometry(0.095,0.45,5,10), darkMat, leg, [0,-0.25,0]);
      make(new THREE.BoxGeometry(0.16,0.09,0.29), darkMat, leg, [0,-0.52,0.055]);
    }
    // Pedang di tangan kanan, terlihat jelas dari kamera belakang.
    this.sword = new THREE.Group(); this.sword.position.set(0.1,-0.56,0.02); this.rightArm.add(this.sword);
    make(new THREE.CylinderGeometry(0.025,0.025,0.25,8), darkMat, this.sword, [0,-0.03,0]);
    make(new THREE.BoxGeometry(0.23,0.045,0.07), silver, this.sword, [0,0.1,0]);
    const blade = make(new THREE.BoxGeometry(0.075,0.98,0.025), silver, this.sword, [0,0.61,0]);
    blade.rotation.z = -0.015;
    make(new THREE.ConeGeometry(0.038,0.16,4), silver, this.sword, [0,1.18,0]).rotation.z = Math.PI;
    this.sword.rotation.z = -0.32;
  }

  update(dt: number, input: MoveInput, cameraYaw: number): void {
    const moving = Math.hypot(input.x, input.y) > 0.08;
    const speed = input.running ? 7.2 : 3.5;
    const forward = new THREE.Vector3(Math.sin(cameraYaw),0,-Math.cos(cameraYaw));
    const right = new THREE.Vector3(Math.cos(cameraYaw),0,Math.sin(cameraYaw));
    const direction = right.multiplyScalar(input.x).add(forward.multiplyScalar(input.y)).normalize();
    const target = direction.multiplyScalar(moving ? speed : 0);
    this.velocity.lerp(target, 1 - Math.exp(-9 * dt));
    this.root.position.addScaledVector(this.velocity, dt);
    this.root.position.y = 0;
    if (moving) {
      const desired = Math.atan2(this.velocity.x, this.velocity.z);
      this.root.rotation.y = this.lerpAngle(this.root.rotation.y, desired, 1 - Math.exp(-12*dt));
    }
    const amount = Math.min(this.velocity.length()/7.2,1);
    this.walkPhase += dt * (input.running ? 13 : 8) * amount;
    const swing = Math.sin(this.walkPhase) * amount;
    this.leftLeg.rotation.x = swing * 0.62;
    this.rightLeg.rotation.x = -swing * 0.62;
    this.leftArm.rotation.x = -swing * 0.42;
    this.rightArm.rotation.x = swing * 0.22 - 0.32;
    this.visual.position.y = moving ? Math.abs(Math.sin(this.walkPhase*2))*0.035 : Math.sin(performance.now()*0.0015)*0.008;
    this.robe.rotation.z = THREE.MathUtils.damp(this.robe.rotation.z, -swing*0.035, 5, dt);
    this.hair.rotation.x = THREE.MathUtils.damp(this.hair.rotation.x, moving ? -0.1 : 0, 4, dt);
  }

  private lerpAngle(a:number,b:number,t:number):number {
    const d = Math.atan2(Math.sin(b-a),Math.cos(b-a)); return a+d*t;
  }
}