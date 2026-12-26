import * as THREE from 'three';
export class Environment {
  private snow!: THREE.Points;
  private time = 0;
  constructor(private scene:THREE.Scene) {}
  build():void {
    const hemi = new THREE.HemisphereLight(0xdceeff,0x68747d,1.05); this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff4e6,3.1); sun.position.set(-25,38,18); sun.castShadow=true;
    sun.shadow.mapSize.set(4096,4096); sun.shadow.camera.left=-35; sun.shadow.camera.right=35;
    sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35; sun.shadow.bias=-0.0005; sun.shadow.normalBias=0.025;
    this.scene.add(sun);
    const fill = new THREE.PointLight(0x9fc9ed,38,28); fill.position.set(4,5,-5); this.scene.add(fill);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220,220,100,100),new THREE.MeshStandardMaterial({color:0xd8e1e5,roughness:0.96}));
    ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; this.scene.add(ground);
    // Bukit-bukit bersalju di horizon.
    const mountainMat = new THREE.MeshStandardMaterial({color:0x9eafb9,roughness:0.95});
    for(let i=0;i<22;i++){
      const a=i/22*Math.PI*2, radius=46+(i%4)*8, h=13+(i%5)*3;
      const m=new THREE.Mesh(new THREE.ConeGeometry(8+(i%3)*2,h,7),mountainMat);
      m.position.set(Math.cos(a)*radius,h/2-1,Math.sin(a)*radius-12); m.rotation.y=a; m.castShadow=true; this.scene.add(m);
    }
    // Pohon pinus instanced sederhana dengan salju di ujung dahan.
    const trunkMat=new THREE.MeshStandardMaterial({color:0x514b49,roughness:1});
    const leafMat=new THREE.MeshStandardMaterial({color:0x344b50,roughness:0.9});
    const snowMat=new THREE.MeshStandardMaterial({color:0xeaf1f3,roughness:0.9});
    for(let i=0;i<95;i++){
      const a=i*2.399, r=8+(i%11)*2.1;
      const x=Math.cos(a)*r,z=Math.sin(a)*r-5;
      const h=3.5+(i%5)*0.6;
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.17,h*0.45,7),trunkMat);
      trunk.position.set(x,h*0.22,z); trunk.castShadow=true; this.scene.add(trunk);
      for(let tier=0;tier<3;tier++){
        const cone=new THREE.Mesh(new THREE.ConeGeometry(1.25-tier*0.22,1.8,8),leafMat);
        cone.position.set(x,h*0.32+tier*0.72,z); cone.castShadow=true; cone.receiveShadow=true; this.scene.add(cone);
        const cap=new THREE.Mesh(new THREE.ConeGeometry(0.82-tier*0.16,0.72,8),snowMat);
        cap.position.set(x,h*0.42+tier*0.72,z); cap.castShadow=true; this.scene.add(cap);
      }
    }
    // Batu dan kristal es dekoratif.
    for(let i=0;i<38;i++){
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(0.35+(i%4)*0.18,1),new THREE.MeshStandardMaterial({color:i%2?0x8799a3:0xb7c6ce,roughness:0.78}));
      const a=i*2.1,r=5+(i%8)*1.5; rock.position.set(Math.cos(a)*r,0.25,Math.sin(a)*r-7); rock.rotation.set(i,i*0.4,i*0.2); rock.castShadow=true; this.scene.add(rock);
    }
    const snowGeo=new THREE.BufferGeometry(), count=1800, positions=new Float32Array(count*3);
    for(let i=0;i<count;i++){positions[i*3]=(Math.random()-0.5)*75;positions[i*3+1]=Math.random()*24;positions[i*3+2]=(Math.random()-0.5)*75;}
    snowGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
    this.snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:0.075,transparent:true,opacity:0.82,depthWrite:false}));
    this.scene.add(this.snow);
  }
  update(dt:number):void{
    this.time+=dt;
    const p=this.snow.geometry.attributes.position as THREE.BufferAttribute;
    for(let i=0;i<p.count;i++){p.array[i*3+1]-=dt*(1.2+(i%5)*0.16);p.array[i*3]+=Math.sin(this.time+i)*dt*0.12;if(p.array[i*3+1]<0)p.array[i*3+1]=22+(i%7);}
    p.needsUpdate=true; this.snow.position.z=Math.sin(this.time*0.1)*1.2;
  }
}