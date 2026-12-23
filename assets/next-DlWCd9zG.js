import{M as qe,aL as Xe,aj as Pe,b4 as ye,af as D,aI as q,Y as w,am as j,bv as W,bw as Ae,a9 as $e,ae as _,V as M,bf as Re,L as Ke,bx as Ye,by as Ze,bz as Je,bA as et,bB as tt,bC as it,A as st,bD as at,bE as rt,aF as we,S as ot,aw as nt,ak as Me,bu as lt,bF as ht,bt as ut,bG as ft,aC as ct}from"./city-CWD9HoWt.js";const Ee={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class I{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const dt=new Xe(-1,1,1,-1,0,1);class pt extends Pe{constructor(){super(),this.setAttribute("position",new ye([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ye([0,2,0,0,2,0],2))}}const mt=new pt;class ie{constructor(e){this._mesh=new qe(mt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,dt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class te extends I{constructor(e,i){super(),this.textureID=i!==void 0?i:"tDiffuse",e instanceof D?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=q.clone(e.uniforms),this.material=new D({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new ie(this.material)}render(e,i,o){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=o.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class Te extends I{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,o){const l=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let r,m;this.inverse?(r=0,m=1):(r=1,m=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(l.REPLACE,l.REPLACE,l.REPLACE),s.buffers.stencil.setFunc(l.ALWAYS,r,4294967295),s.buffers.stencil.setClear(m),s.buffers.stencil.setLocked(!0),e.setRenderTarget(o),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(l.EQUAL,1,4294967295),s.buffers.stencil.setOp(l.KEEP,l.KEEP,l.KEEP),s.buffers.stencil.setLocked(!0)}}class gt extends I{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Se{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const o=e.getSize(new w);this._width=o.width,this._height=o.height,i=new j(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:W}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new te(Ee),this.copyPass.material.blending=Ae,this.clock=new $e}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const i=this.renderer.getRenderTarget();let o=!1;for(let l=0,s=this.passes.length;l<s;l++){const r=this.passes[l];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(l),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,o),r.needsSwap){if(o){const m=this.renderer.getContext(),x=this.renderer.state.buffers.stencil;x.setFunc(m.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),x.setFunc(m.EQUAL,1,4294967295)}this.swapBuffers()}Te!==void 0&&(r instanceof Te?o=!0:r instanceof gt&&(o=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new w);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const o=this._width*this._pixelRatio,l=this._height*this._pixelRatio;this.renderTarget1.setSize(o,l),this.renderTarget2.setSize(o,l);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(o,l)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Ce extends I{constructor(e,i,o=null,l=null,s=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=o,this.clearColor=l,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new _}render(e,i,o){const l=e.autoClear;e.autoClear=!1;let s,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:o),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=l}}const xt={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new _(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class k extends I{constructor(e,i,o,l){super(),this.strength=i!==void 0?i:1,this.radius=o,this.threshold=l,this.resolution=e!==void 0?new w(e.x,e.y):new w(256,256),this.clearColor=new _(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new j(s,r,{type:W}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let b=0;b<this.nMips;b++){const P=new j(s,r,{type:W});P.texture.name="UnrealBloomPass.h"+b,P.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(P);const B=new j(s,r,{type:W});B.texture.name="UnrealBloomPass.v"+b,B.texture.generateMipmaps=!1,this.renderTargetsVertical.push(B),s=Math.round(s/2),r=Math.round(r/2)}const m=xt;this.highPassUniforms=q.clone(m.uniforms),this.highPassUniforms.luminosityThreshold.value=l,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new D({uniforms:this.highPassUniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader}),this.separableBlurMaterials=[];const x=[3,5,7,9,11];s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let b=0;b<this.nMips;b++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(x[b])),this.separableBlurMaterials[b].uniforms.invSize.value=new w(1/s,1/r),s=Math.round(s/2),r=Math.round(r/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;const se=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=se,this.bloomTintColors=[new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const N=Ee;this.copyUniforms=q.clone(N.uniforms),this.blendMaterial=new D({uniforms:this.copyUniforms,vertexShader:N.vertexShader,fragmentShader:N.fragmentShader,blending:Re,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new _,this.oldClearAlpha=1,this.basic=new Ke,this.fsQuad=new ie(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,i){let o=Math.round(e/2),l=Math.round(i/2);this.renderTargetBright.setSize(o,l);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(o,l),this.renderTargetsVertical[s].setSize(o,l),this.separableBlurMaterials[s].uniforms.invSize.value=new w(1/o,1/l),o=Math.round(o/2),l=Math.round(l/2)}render(e,i,o,l,s){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=o.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=o.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let m=this.renderTargetBright;for(let x=0;x<this.nMips;x++)this.fsQuad.material=this.separableBlurMaterials[x],this.separableBlurMaterials[x].uniforms.colorTexture.value=m.texture,this.separableBlurMaterials[x].uniforms.direction.value=k.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[x]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[x].uniforms.colorTexture.value=this.renderTargetsHorizontal[x].texture,this.separableBlurMaterials[x].uniforms.direction.value=k.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[x]),e.clear(),this.fsQuad.render(e),m=this.renderTargetsVertical[x];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(o),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=r}getSeperableBlurMaterial(e){const i=[];for(let o=0;o<e;o++)i.push(.39894*Math.exp(-.5*o*o/(e*e))/e);return new D({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new w(.5,.5)},direction:{value:new w(.5,.5)},gaussianCoefficients:{value:i}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new D({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}k.BlurDirectionX=new w(1,0);k.BlurDirectionY=new w(0,1);const vt={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class _e extends I{constructor(){super();const e=vt;this.uniforms=q.clone(e.uniforms),this.material=new Ye({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new ie(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,o){this.uniforms.tDiffuse.value=o.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Ze.getTransfer(this._outputColorSpace)===Je&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===et?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===tt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===it?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===st?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===at?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===rt&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const bt=`
html.next #title, html.next .title-hint, html.next body.title-mode .tap-note, html.next body.title-mode .tap-ring { display: none !important; }
html.next body.title-mode #btn-ai, html.next body.title-mode #btn-call, html.next body.title-mode #btn-mode, html.next body.title-mode .era, html.next body.title-mode #btn-buildings { display: none !important; }
html.next #tint { opacity: 0; }
#hx { position: fixed; inset: 0; z-index: 14; pointer-events: none; color: #fff; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, system-ui, sans-serif;
  opacity: 0; visibility: hidden; transition: opacity .6s ease, visibility 0s linear .6s; }
html.next body.title-mode #hx { opacity: 1; visibility: visible; transition: opacity .6s ease, visibility 0s; }
/* while the city loads, the floating tags have no place yet and pile up in the top-left corner: keep them out of sight until it's ready */
html.next:not(.city-ready) :is(#labels, #eras, #badges, .label, .li-tag, .built-year, #turnctl, #nav-hint, #btn-reset) { visibility: hidden !important; }
/* the header's final set (next-ui.js moves the rest into More) shows once, without the full row flashing first */
html.next #btn-ai, html.next #btn-call, html.next #btn-mode, html.next #btn-buildings, html.next #lookin { display: none !important; }
html.next #topbar .actions { transition: opacity .35s ease; }
html.next:not(.city-ready):not(.no-city) #topbar .actions { opacity: 0; pointer-events: none; }
#hx .sh { position: absolute; left: 0; right: 0; bottom: 0; height: 62%; background: linear-gradient(0deg, rgba(8, 30, 52, .58), rgba(8, 30, 52, 0)); }
html.night #hx .sh { background: linear-gradient(0deg, rgba(4, 8, 18, .8), rgba(4, 8, 18, 0)); }
#hx .wrap { position: absolute; left: clamp(20px, 5vw, 72px); right: clamp(20px, 5vw, 72px); bottom: calc(clamp(24px, 6vh, 64px) + env(safe-area-inset-bottom, 0px)); }
#hx .k { font-size: 13px; letter-spacing: .22em; text-transform: uppercase; opacity: .78; margin: 0 0 14px; }
#hx h1 { margin: 0; font-weight: 700; font-size: clamp(48px, 9.2vw, 150px); line-height: .9; letter-spacing: -.045em; text-shadow: 0 8px 40px rgba(0, 0, 0, .28); }
/* the headline rises with opacity and movement only: the browser runs that off the main thread, so it stays smooth
   while the city is being built and its shaders compiled (an animated blur stuttered there) */
#hx h1 span { display: inline-block; opacity: 0; translate: 0 .5em; will-change: opacity, translate;
  animation: hx-rise 1.1s cubic-bezier(.2, .8, .2, 1) forwards; animation-delay: calc(var(--i) * .14s + .25s); }
@keyframes hx-rise { to { opacity: 1; translate: 0 0; } }
/* first load: a sea-and-sky veil covers the city until its shaders are ready (main.js warmUp), then fades away.
   Only its opacity animates, off the main thread, so the reveal is smooth even if a frame is still busy. */
#nx-veil { position: fixed; inset: 0; z-index: 13; pointer-events: none; opacity: 0; transition: opacity 1s ease;
  background: linear-gradient(180deg, #b7d3e8 0%, #7fa9c6 38%, #3f7799 62%, #245a7d 100%); }
html.night #nx-veil { background: linear-gradient(180deg, #050a15 0%, #0f1d35 55%, #12304a 100%); }
html.next.warming #nx-veil { opacity: 1; transition: none; }
#hx .row { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-top: 22px; flex-wrap: wrap;
  opacity: 0; animation: hx-fade .9s ease forwards .9s; }
@keyframes hx-fade { to { opacity: 1; } }
#hx p.lede { margin: 0; font-size: clamp(15px, 1.3vw, 19px); line-height: 1.45; max-width: 520px; opacity: .9; }
#hx .go { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
#hx .cta { pointer-events: auto; cursor: pointer; display: inline-flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 26px 0 12px; border-radius: 999px;
  font: 600 17px/1 inherit; color: #fff; background: rgba(255, 255, 255, .16); border: 1px solid rgba(255, 255, 255, .38);
  -webkit-backdrop-filter: blur(18px) saturate(1.6); backdrop-filter: blur(18px) saturate(1.6);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .45), 0 18px 40px rgba(0, 0, 0, .22); transition: scale .2s, background .2s; }
#hx .cta:hover { background: rgba(255, 255, 255, .24); scale: 1.03; }
#hx .cta:active { scale: .97; }
#hx .cta:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
#hx .cta i { width: 36px; height: 36px; border-radius: 50%; background: #fff; display: grid; place-items: center; color: #0b1424; font-style: normal; font-size: 13px; }
#hx .more { pointer-events: auto; display: flex; gap: 16px; font-size: 14px; }
#hx .more button { all: unset; cursor: pointer; opacity: .82; padding: 8px 0; }
#hx .more button:hover { opacity: 1; text-decoration: underline; }
#hx .avail { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; opacity: .85; }
#hx .avail::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #5ee08f; box-shadow: 0 0 10px #5ee08f; }
@media (max-width: 700px) {
  #hx .row { flex-direction: column; align-items: stretch; gap: 16px; margin-top: 16px; }
  #hx .cta { justify-content: center; }
  #hx .go { align-items: stretch; }
  #hx .more { justify-content: center; }
  #hx p.lede { font-size: 15px; }
  #hx .k { font-size: 11px; letter-spacing: .16em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
}
/* a phone on its side: the three-line headline at 9vw ran up under the header; size it by the height instead */
@media (orientation: landscape) and (max-height: 500px) { #hx h1 { font-size: clamp(32px, 11vh, 60px); } #hx .row { margin-top: 12px; } #hx .k, #hx .avail { display: none; } #hx p.lede { font-size: 14px; } }
@media (prefers-reduced-motion: reduce) { #hx h1 span, #hx .row { animation: none; opacity: 1; translate: none; filter: none; } }
html.night { background: #08101e; }
html.night body { background: linear-gradient(#050a15, #0f1d35 62%, #1a2e4f) fixed !important; }
html.night #topbar .ghost:not(#btn-rock), html.night .brand { background: rgba(255, 255, 255, .12) !important; color: #fff !important; border-color: rgba(255, 255, 255, .22) !important; }
html.night .brand small, html.night .brand span { color: rgba(255, 255, 255, .75) !important; }
html.cv-morph #labels, html.cv-morph #badges, html.cv-morph .era, html.cv-morph .label { opacity: 0 !important; transition: opacity .3s; }
#cvmorph { position: fixed; inset: 0; z-index: 60; pointer-events: none; background: #f8f4ee; opacity: 0; transition: opacity .45s ease; }
#cvmorph.on { opacity: 1; }
@view-transition { navigation: auto; }
/* 9 Dec (round 9b): #app is position: fixed, so everything inside it shares one stacking layer below the hero (#hx, 14)
   and the towers/clouds layers (16). The contact card and the quick view are moved to <body> (mountHero) and sit
   above all of it, with a dimmed backdrop and a near-opaque card so nothing shows through. */
html.next body > #claim { position: fixed; z-index: 65; background: rgba(6, 14, 28, .55); }
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { html.next body > #claim { backdrop-filter: blur(10px) saturate(.9); -webkit-backdrop-filter: blur(10px) saturate(.9); } }
html.next:not(.rock) body > #claim .modal-card { background: rgba(255, 255, 255, .97); }
html.next body > #quick { position: fixed; z-index: 64; }
html.next body:has(> #claim:not([hidden])) :is(#air-cut, #air-top) { visibility: hidden; }
`;let S=null;const H={};function wt(f){document.documentElement.classList.add("next"),document.head.append(Object.assign(document.createElement("style"),{textContent:bt})),document.body.classList.add("title-mode");for(const r of["claim","quick"]){const m=document.getElementById(r);m&&document.body.append(m)}{const r=new URLSearchParams(location.search),m=new Date().getHours(),x=Object.assign(document.createElement("div"),{id:"nx-veil"});(r.has("night")?r.get("night")!=="0":m>=19||m<6)&&(x.style.background="linear-gradient(180deg, #050a15 0%, #0f1d35 55%, #12304a 100%)"),document.body.append(x)}S=document.createElement("section"),S.id="hx",S.setAttribute("aria-label","Introduction");const i=f?.headline||["Ten years.","Five islands.","One climb."],o={almedia:"Almedia"}[(new URLSearchParams(location.search).get("for")||"").toLowerCase()],l=r=>String(r).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);S.innerHTML=`<div class="sh"></div><div class="wrap">
    <p class="k">${l(f?.name||"Manu Pratap Singh")} · Product, AI strategy</p>
    <h1>${i.map((r,m)=>`<span style="--i:${m}">${l(r)}</span>`).join("<br>")}</h1>
    <div class="row">
      <p class="lede">From an engineering degree in India to leading AI strategy at an Indian CRM company, while finishing an MBA in Lisbon.</p>
      <div class="go">
        <button class="cta" type="button" data-hx="play"><i aria-hidden="true">▶</i>${o?`See my next stop: ${l(o)}`:"Play my story"}</button>
        <div class="more"><button type="button" data-hx="start">Walk it island by island</button><button type="button" data-hx="explore">Explore freely</button></div>
        <span class="avail">${l(f?.available||"Available now")}</span>
      </div>
    </div></div>${window.__look&&!window.__pitch?'<button class="dive" type="button" data-hx="night">Scroll to light it up<i aria-hidden="true"></i></button>':""}`,document.body.append(S);const s=S.querySelector("[data-hx=play]");s.addEventListener("click",()=>H.onPlay?.()),s.addEventListener("pointerenter",()=>document.querySelector(".pi-btn")?.dispatchEvent(new PointerEvent("pointerenter")),{once:!0}),S.querySelector("[data-hx=start]").addEventListener("click",()=>H.onStart?.()),S.querySelector("[data-hx=explore]").addEventListener("click",()=>H.onExplore?.()),S.querySelector("[data-hx=night]")?.addEventListener("click",()=>H.onNight?.())}function Mt({scene:f,renderer:e,camera:i,hemi:o,sun:l,isPhone:s,look:r,onPlay:m,onStart:x,onExplore:se,onNight:N}){const b=document.documentElement;Object.assign(H,{onPlay:m,onStart:x,onExplore:se,onNight:N});const P=new URLSearchParams(location.search),B=new Date().getHours(),y=P.has("night")?P.get("night")!=="0":B>=19||B<6;let h=null,E=null,U=y;const T={fog:new _("#0c1628"),hemiSky:new _("#7d93d8"),hemiGround:new _("#1a2440"),hemiI:1.7,sun:new _("#b8c8ff"),sunI:1.4,exposure:1.1};if(r&&Object.assign(T,r.nightLights),y){b.classList.add("night");const a=s()?18:14;if(f.traverse(t=>{if(!(!t.isMesh||!t.material))for(const u of[].concat(t.material))u.emissive&&u.emissive.getHex()!==0&&!u.userData.nightLit&&(u.userData.nightLit=!0,u.emissiveIntensity=Math.min(2.6,(u.emissiveIntensity||1)*a))}),r||f.traverse(t=>{t.isMesh&&t.geometry?.parameters?.width===6e3&&(t.material.color.set("#12304a"),t.material.roughness=.16,t.material.metalness=.45)}),!s()&&!P.has("nobloom")&&(le(),!r)){const t=document.createElement("canvas");t.width=2,t.height=256;const u=t.getContext("2d"),n=u.createLinearGradient(0,0,0,256);n.addColorStop(0,"#050a15"),n.addColorStop(.62,"#0f1d35"),n.addColorStop(1,"#1a2e4f"),u.fillStyle=n,u.fillRect(0,0,2,256);const p=new we(t);p.colorSpace=ot,f.background=p}}function le(){const a=e.getSize(new w);h=new Se(e),h.setPixelRatio(Math.min(e.getPixelRatio(),1.5)),r&&(h.renderTarget1.samples=h.renderTarget2.samples=4);const t=new Ce(f,i);E=r?new k(a,r.preset.bloom,.6,.72):new k(a,.85,.5,.72);const u=E.materialHighPassFilter;u.fragmentShader=u.fragmentShader.replace("float v = luminance",`uvec4 bits = floatBitsToUint(texel) & 0x7f800000u;
			if (any(equal(bits, uvec4(0x7f800000u)))) texel = vec4(0.); texel = max(texel, 0.);
			float v = luminance`),h.addPass(t),h.addPass(E),h.addPass(new _e)}const ze=()=>b.classList.contains("rock");function he(a){if(!y||ze())return;const t=Math.min(1,a*3);f.fog.color.lerp(T.fog,t),o.color.lerp(T.hemiSky,t),o.groundColor.lerp(T.hemiGround,t),o.intensity+=(T.hemiI-o.intensity)*t,l.color.lerp(T.sun,t),l.intensity+=(T.sunI-l.intensity)*t,e.toneMappingExposure+=(T.exposure-e.toneMappingExposure)*t}y&&s()&&!r&&(T.hemiI=2.3,T.sunI=1.8,T.exposure=1.28),y&&he(1);let X=null;function Fe(){const a=[],t=[],u=new M,n=s()?18:34;return f.traverse(p=>{if(!p.isMesh||!p.visible||!p.geometry?.attributes?.position||p.geometry.parameters?.width===6e3)return;const c=[].concat(p.material)[0];if(!c||c.transparent||!c.color)return;const C=p.geometry.attributes.position,A=r&&p.geometry.attributes.color,V=Math.max(1,Math.floor(C.count/(A?Math.max(n,C.count/24):n)));p.updateWorldMatrix(!0,!1);for(let R=0;R<C.count;R+=V)u.fromBufferAttribute(C,R).applyMatrix4(p.matrixWorld),!(u.y<-.5)&&(a.push(u.x,u.y,u.z),A?t.push(A.getX(R),A.getY(R),A.getZ(R)):t.push(c.color.r,c.color.g,c.color.b))}),{pts:new Float32Array(a),cols:new Float32Array(t)}}function De(a){if(X)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return a();const{pts:t,cols:u}=Fe(),n=t.length/3;i.updateMatrixWorld();const p=i.getWorldDirection(new M),c=new M().crossVectors(p,i.up).normalize(),C=new M().crossVectors(c,p).normalize(),A=90,V=Math.tan(nt.degToRad(i.fov/2))*A,R=Math.min(V*i.aspect*1.5,V*1.25),pe=V*1.6,Ne=i.position.clone().addScaledVector(p,A),G=[];G.push([.88,.5,2.2]);let Q=.7;for(let g=0;g<3;g++){G.push([Q,.28,1.4]),Q-=.09;for(let F=0;F<4;F++)G.push([Q,.6+(F*37+g*11)%40/100,.9]),Q-=.065;Q-=.05}const me=new Float32Array(n*3),ge=new Float32Array(n);let L=1/0,K=-1/0;for(let g=0;g<n;g++)L=Math.min(L,t[g*3]),K=Math.max(K,t[g*3]);const Y=new M;for(let g=0;g<n;g++){const[F,Qe,He]=G[g%G.length],je=(Math.random()*Qe-.5)*R,We=F*pe-pe*.4+(Math.random()-.5)*He;Y.copy(Ne).addScaledVector(c,je).addScaledVector(C,We),me.set([Y.x,Y.y,Y.z],g*3),ge[g]=(t[g*3]-L)/Math.max(1,K-L)*.45+Math.random()*.12}const Z=new Pe,xe=new Float32Array(t);Z.setAttribute("position",new Me(xe,3));const ve=new Float32Array(u.length);Z.setAttribute("color",new Me(ve,3));const J=document.createElement("canvas");J.width=J.height=32;const re=J.getContext("2d"),ee=re.createRadialGradient(16,16,0,16,16,16);ee.addColorStop(0,"rgba(255,255,255,1)"),ee.addColorStop(.4,"rgba(255,255,255,.5)"),ee.addColorStop(1,"rgba(255,255,255,0)"),re.fillStyle=ee,re.fillRect(0,0,32,32);const Oe=new lt({size:s()?1.3:1.1,vertexColors:!0,map:new we(J),transparent:!0,depthWrite:!1,depthTest:!1,blending:y?Re:ht,sizeAttenuation:!0,fog:!1}),oe=new ut(Z,Oe);oe.frustumCulled=!1,oe.renderOrder=50,f.add(oe);const be=[];f.traverse(g=>{if(g.isMesh&&g.visible&&g.geometry?.parameters?.width!==6e3&&g.name!=="look-sky"){const F=g.getWorldPosition(new M);be.push([g,(F.x-L)/Math.max(1,K-L)*.45+.12])}});const ne=document.createElement("div");ne.id="cvmorph",document.body.append(ne),S&&(S.style.opacity="0"),b.classList.add("cv-morph");const Ve=new _(y?"#ffffff":"#1d1d1f"),Ge={near:f.fog.near,far:f.fog.far};y||(f.background=f.fog.color),X={fog0:Ge,paper:new _("#f8f4ee"),t0:performance.now(),dur:1.9,pts:t,tgt:me,delay:ge,pos:xe,cols:u,colours:ve,geo:Z,n,solids:be,veil:ne,ink:Ve,done:a,fired:!1}}const ke=a=>a<.5?4*a*a*a:1-Math.pow(-2*a+2,3)/2;function Be(a){const t=X;if(!t)return;const u=(performance.now()-t.t0)/1e3/t.dur;for(let n=0;n<t.n;n++){const p=ke(Math.min(1,Math.max(0,(u-t.delay[n])/.5))),c=n*3;t.pos[c]=t.pts[c]+(t.tgt[c]-t.pts[c])*p,t.pos[c+1]=t.pts[c+1]+(t.tgt[c+1]-t.pts[c+1])*p+Math.sin(p*Math.PI)*18,t.pos[c+2]=t.pts[c+2]+(t.tgt[c+2]-t.pts[c+2])*p;const C=Math.min(1,p*1.2);t.colours[c]=t.cols[c]+(t.ink.r-t.cols[c])*C,t.colours[c+1]=t.cols[c+1]+(t.ink.g-t.cols[c+1])*C,t.colours[c+2]=t.cols[c+2]+(t.ink.b-t.cols[c+2])*C}t.geo.attributes.position.needsUpdate=!0,t.geo.attributes.color.needsUpdate=!0;for(const[n,p]of t.solids)u>p+.05&&(n.visible=!1);if(!y){const n=Math.min(1,u/.6);f.fog.color.lerp(t.paper,n*.25),f.fog.near=t.fog0.near*(1-n)+1,f.fog.far=t.fog0.far*(1-n)+2}u>.86&&t.veil.classList.add("on"),u>1.08&&!t.fired&&(t.fired=!0,t.done())}addEventListener("pageshow",a=>{a.persisted&&X&&location.reload()});const O={uniforms:{tDiffuse:{value:null},uT:{value:0},uAsp:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float uT, uAsp; varying vec2 vUv;
      void main(){ vec2 p = vUv - .5; p.x *= uAsp; float d = length(p); float r = uT * 1.25; float w = exp(-pow((d - r) * 9., 2.)) * (1. - uT);
        vec2 off = normalize(p + 1e-5) * w * .028; off.x /= uAsp; gl_FragColor = texture2D(tDiffuse, vUv - off); }`};let $=null,d=null,v=-1;const ue=matchMedia("(prefers-reduced-motion: reduce)").matches,fe=ue||r&&s();function Ue(){const a=new D({...O,uniforms:q.clone(O.uniforms),depthTest:!1,depthWrite:!1,blending:Ae,toneMapped:!1}),t=new ie(a),u=new w;let n=null;return{render(){e.getDrawingBufferSize(u),(!n||n.image.width!==u.x||n.image.height!==u.y)&&(n?.dispose(),n=new ft(u.x,u.y),n.minFilter=n.magFilter=ct,a.uniforms.tDiffuse.value=n),e.setRenderTarget(null),e.render(f,i),e.copyFramebufferToTexture(n),a.uniforms.uT.value=v,a.uniforms.uAsp.value=i.aspect,t.render(e)},setSize(){}}}function ce(){if(!fe){if(!d&&r&&!(U&&h)&&(d=Ue()),!d&&!r){const a=new j(1,1,{type:W,samples:4});d=new Se(e,a),d.setPixelRatio(Math.min(e.getPixelRatio(),1.5));const t=e.getSize(new w);d.setSize(t.x,t.y),d.addPass(new Ce(f,i)),d.pass=new te(O),d.addPass(d.pass),d.addPass(new _e)}v=0}}const ae=new M().copy(i.position);let z=0,de=!1;function Le(a){if(de){z=0,ae.copy(i.position);return}if(ue||a<=0)return;const t=i.position.distanceTo(ae)/a;ae.copy(i.position);const u=Math.min(3.5,Math.max(0,(t-60)*.012)),n=i.fov-z;z+=(u-z)*Math.min(1,a*3),Math.abs(i.fov-(n+z))>1e-4&&(i.fov=n+z,i.updateProjectionMatrix())}function Ie(){if(fe||d)return;ce(),v=.999;const a=U&&h;try{!a&&!d.passes?d.render():a?(h.ripPass||(h.ripPass=new te(O),h.insertPass(h.ripPass,2)),h.ripPass.enabled=!0,h.ripPass.uniforms.uT.value=v,h.render(),h.ripPass.enabled=!1):(d.passes[0].camera=i,d.pass.uniforms.uT.value=v,d.pass.uniforms.uAsp.value=i.aspect,d.render())}finally{v=-1}}return{night:y,morphTo:De,ripple:ce,warmRipple:Ie,get target(){return r&&U&&h?h.renderTarget1:null},get rippling(){return v>=0},soften(a){if(!h)return;const t=U?a:1,u=h._pixelRatio*t;for(const n of[h.renderTarget1,h.renderTarget2])n.setSize(Math.floor(h._width*u),Math.floor(h._height*u));$||($=new Map,f.traverse(n=>{n.material?.isPointsMaterial&&$.set(n.material,n.material.size)}));for(const[n,p]of $)n.size=p*t},story:{get base(){return i.fov-z},hold(a){de=a},glow(a){return s()||P.has("nobloom")?!1:(a&&!h&&le(),U=a||y,E&&!a&&this.tune(y&&r?r.preset.bloom:0,.72),!!h)},tune(a,t){E&&(E.strength=a,E.threshold=t)},rest:y&&r?r.preset.bloom:0},update(a){he(a),Be(),Le(a),v>=0&&(v+=a/.9,v>1&&(v=-1))},render(){const a=U&&h;return v>=0&&d&&!a&&!d.passes?(d.render(),!0):v>=0&&d&&!a?(d.passes[0].camera=i,d.pass.uniforms.uT.value=v,d.pass.uniforms.uAsp.value=i.aspect,d.render(),!0):a?(h.passes[0].camera=i,v>=0&&(h.ripPass||(h.ripPass=new te(O),h.insertPass(h.ripPass,2))),h.ripPass&&(h.ripPass.enabled=v>=0,h.ripPass.uniforms.uT.value=Math.max(0,v),h.ripPass.uniforms.uAsp.value=i.aspect),h.render(),!0):!1},resize(a,t){h?.setSize(a,t),d?.setSize(a,t)}}}export{Mt as createNext,wt as mountHero};
