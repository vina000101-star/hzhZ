import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export class PostFX {
  private composer:EffectComposer;
  private ssao:SSAOPass;
  constructor(renderer:THREE.WebGLRenderer,scene:THREE.Scene,camera:THREE.Camera){
    this.composer=new EffectComposer(renderer);
    this.composer.addPass(new RenderPass(scene,camera));
    this.ssao=new SSAOPass(scene,camera,innerWidth,innerHeight);
    this.ssao.kernelRadius=12; this.ssao.minDistance=0.002; this.ssao.maxDistance=0.12;
    this.composer.addPass(this.ssao);
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.28,0.55,0.88));
    this.composer.addPass(new SMAAPass(innerWidth,innerHeight));
    this.composer.addPass(new OutputPass());
  }
  render():void{this.composer.render();}
  resize(w:number,h:number):void{this.composer.setSize(w,h);this.ssao.setSize(w,h);}
  setReducedQuality(reduced:boolean):void{this.ssao.enabled=!reduced;}
}