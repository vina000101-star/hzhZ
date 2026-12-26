export class HUD {
  private joystick=document.getElementById('joystick')!;
  private stick=document.getElementById('stick')!;
  private runButton=document.getElementById('run-button')!;
  private lookStart:{x:number;y:number}|null=null;
  show():void{document.getElementById('loading')?.classList.add('hidden');document.getElementById('hud')?.classList.remove('hidden');}
  setProgress(value:number,label:string):void{const bar=document.getElementById('load-progress');if(bar)bar.style.width=`${value}%`;const text=document.getElementById('load-label');if(text)text.textContent=label;}
  bindRun(callback:(active:boolean)=>void):void{
    this.runButton.addEventListener('pointerdown',e=>{e.preventDefault();callback(true);this.runButton.classList.add('active');});
    const end=()=>{callback(false);this.runButton.classList.remove('active');};
    this.runButton.addEventListener('pointerup',end);this.runButton.addEventListener('pointercancel',end);this.runButton.addEventListener('pointerleave',end);
  }
  bindJoystick(callback:(x:number,y:number)=>void):void{
    let pointer:number|null=null;
    this.joystick.addEventListener('pointerdown',e=>{pointer=e.pointerId;this.joystick.setPointerCapture(pointer);this.moveStick(e,callback);});
    this.joystick.addEventListener('pointermove',e=>{if(pointer===e.pointerId)this.moveStick(e,callback);});
    const end=()=>{pointer=null;this.stick.style.transform='translate(0,0)';callback(0,0);};
    this.joystick.addEventListener('pointerup',end);this.joystick.addEventListener('pointercancel',end);
  }
  private moveStick(e:PointerEvent,callback:(x:number,y:number)=>void):void{
    const r=this.joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=e.clientX-cx,dy=e.clientY-cy;const max=38,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}
    this.stick.style.transform=`translate(${dx}px,${dy}px)`;callback(dx/max,-dy/max);
  }
  bindLook(callback:(dx:number,dy:number)=>void):void{
    document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!this.joystick.contains(e.target as Node)&&e.target!==this.runButton)this.lookStart={x:e.clientX,y:e.clientY};});
    document.addEventListener('pointermove',e=>{if(this.lookStart){callback((e.clientX-this.lookStart.x)*1.15,(e.clientY-this.lookStart.y)*1.15);this.lookStart={x:e.clientX,y:e.clientY};}});
    document.addEventListener('pointerup',()=>this.lookStart=null);
  }
}
