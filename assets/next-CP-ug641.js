import{M as Ae,aM as Ye,al as Re,b5 as we,ag as D,aJ as $,Y as M,aj as q,bw as X,bx as Ee,aa as Je,af as P,V as T,bg as ze,L as Ze,by as et,bz as tt,bA as it,bB as st,bC as at,bD as rt,A as ot,bE as nt,bF as lt,aG as Me,S as ht,av as ut,ax as ft,am as Te,bv as ct,bG as pt,bu as dt,bH as mt,aD as gt}from"./city-Df7lGJg2.js";const Fe={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class O{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const xt=new Ye(-1,1,1,-1,0,1);class vt extends Re{constructor(){super(),this.setAttribute("position",new we([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new we([0,2,0,0,2,0],2))}}const bt=new vt;class K{constructor(e){this._mesh=new Ae(bt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,xt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class j extends O{constructor(e,i){super(),this.textureID=i!==void 0?i:"tDiffuse",e instanceof D?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=$.clone(e.uniforms),this.material=new D({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new K(this.material)}render(e,i,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class Se extends O{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,n){const u=e.getContext(),a=e.state;a.buffers.color.setMask(!1),a.buffers.depth.setMask(!1),a.buffers.color.setLocked(!0),a.buffers.depth.setLocked(!0);let r,m;this.inverse?(r=0,m=1):(r=1,m=0),a.buffers.stencil.setTest(!0),a.buffers.stencil.setOp(u.REPLACE,u.REPLACE,u.REPLACE),a.buffers.stencil.setFunc(u.ALWAYS,r,4294967295),a.buffers.stencil.setClear(m),a.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),a.buffers.color.setLocked(!1),a.buffers.depth.setLocked(!1),a.buffers.color.setMask(!0),a.buffers.depth.setMask(!0),a.buffers.stencil.setLocked(!1),a.buffers.stencil.setFunc(u.EQUAL,1,4294967295),a.buffers.stencil.setOp(u.KEEP,u.KEEP,u.KEEP),a.buffers.stencil.setLocked(!0)}}class yt extends O{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Ce{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const n=e.getSize(new M);this._width=n.width,this._height=n.height,i=new q(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:X}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new j(Fe),this.copyPass.material.blending=Ee,this.clock=new Je}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const i=this.renderer.getRenderTarget();let n=!1;for(let u=0,a=this.passes.length;u<a;u++){const r=this.passes[u];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(u),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){const m=this.renderer.getContext(),x=this.renderer.state.buffers.stencil;x.setFunc(m.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),x.setFunc(m.EQUAL,1,4294967295)}this.swapBuffers()}Se!==void 0&&(r instanceof Se?n=!0:r instanceof yt&&(n=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new M);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const n=this._width*this._pixelRatio,u=this._height*this._pixelRatio;this.renderTarget1.setSize(n,u),this.renderTarget2.setSize(n,u);for(let a=0;a<this.passes.length;a++)this.passes[a].setSize(n,u)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class _e extends O{constructor(e,i,n=null,u=null,a=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=n,this.clearColor=u,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new P}render(e,i,n){const u=e.autoClear;e.autoClear=!1;let a,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(a=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(a),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=u}}const wt={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new P(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class B extends O{constructor(e,i,n,u){super(),this.strength=i!==void 0?i:1,this.radius=n,this.threshold=u,this.resolution=e!==void 0?new M(e.x,e.y):new M(256,256),this.clearColor=new P(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new q(a,r,{type:X}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let b=0;b<this.nMips;b++){const A=new q(a,r,{type:X});A.texture.name="UnrealBloomPass.h"+b,A.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(A);const U=new q(a,r,{type:X});U.texture.name="UnrealBloomPass.v"+b,U.texture.generateMipmaps=!1,this.renderTargetsVertical.push(U),a=Math.round(a/2),r=Math.round(r/2)}const m=wt;this.highPassUniforms=$.clone(m.uniforms),this.highPassUniforms.luminosityThreshold.value=u,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new D({uniforms:this.highPassUniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader}),this.separableBlurMaterials=[];const x=[3,5,7,9,11];a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let b=0;b<this.nMips;b++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(x[b])),this.separableBlurMaterials[b].uniforms.invSize.value=new M(1/a,1/r),a=Math.round(a/2),r=Math.round(r/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;const ae=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=ae,this.bloomTintColors=[new T(1,1,1),new T(1,1,1),new T(1,1,1),new T(1,1,1),new T(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const G=Fe;this.copyUniforms=$.clone(G.uniforms),this.blendMaterial=new D({uniforms:this.copyUniforms,vertexShader:G.vertexShader,fragmentShader:G.fragmentShader,blending:ze,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new P,this.oldClearAlpha=1,this.basic=new Ze,this.fsQuad=new K(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,i){let n=Math.round(e/2),u=Math.round(i/2);this.renderTargetBright.setSize(n,u);for(let a=0;a<this.nMips;a++)this.renderTargetsHorizontal[a].setSize(n,u),this.renderTargetsVertical[a].setSize(n,u),this.separableBlurMaterials[a].uniforms.invSize.value=new M(1/n,1/u),n=Math.round(n/2),u=Math.round(u/2)}render(e,i,n,u,a){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),a&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let m=this.renderTargetBright;for(let x=0;x<this.nMips;x++)this.fsQuad.material=this.separableBlurMaterials[x],this.separableBlurMaterials[x].uniforms.colorTexture.value=m.texture,this.separableBlurMaterials[x].uniforms.direction.value=B.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[x]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[x].uniforms.colorTexture.value=this.renderTargetsHorizontal[x].texture,this.separableBlurMaterials[x].uniforms.direction.value=B.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[x]),e.clear(),this.fsQuad.render(e),m=this.renderTargetsVertical[x];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(n),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=r}getSeperableBlurMaterial(e){const i=[];for(let n=0;n<e;n++)i.push(.39894*Math.exp(-.5*n*n/(e*e))/e);return new D({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new M(.5,.5)},direction:{value:new M(.5,.5)},gaussianCoefficients:{value:i}},vertexShader:`varying vec2 vUv;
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
				}`})}}B.BlurDirectionX=new M(1,0);B.BlurDirectionY=new M(0,1);const Mt={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class Pe extends O{constructor(){super();const e=Mt;this.uniforms=$.clone(e.uniforms),this.material=new et({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new K(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},tt.getTransfer(this._outputColorSpace)===it&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===st?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===at?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===rt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ot?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===nt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===lt&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const Tt=`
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
`;let w=null;const W={};function Ct(f){document.documentElement.classList.add("next"),document.head.append(Object.assign(document.createElement("style"),{textContent:Tt})),document.body.classList.add("title-mode");for(const r of["claim","quick"]){const m=document.getElementById(r);m&&document.body.append(m)}{const r=new URLSearchParams(location.search),m=new Date().getHours(),x=Object.assign(document.createElement("div"),{id:"nx-veil"});(r.has("night")?r.get("night")!=="0":m>=19||m<6)&&(x.style.background="linear-gradient(180deg, #050a15 0%, #0f1d35 55%, #12304a 100%)"),document.body.append(x)}w=document.createElement("section"),w.id="hx",w.setAttribute("aria-label","Introduction");const i=f?.headline||["Ten years.","Five islands.","One climb."],n={almedia:"Almedia"}[(new URLSearchParams(location.search).get("for")||"").toLowerCase()],u=r=>String(r).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);w.innerHTML=`<div class="sh"></div><div class="wrap">
    <p class="k">${u(f?.name||"Manu Pratap Singh")} · Product, AI strategy</p>
    <h1>${i.map((r,m)=>`<span style="--i:${m}">${u(r)}</span>`).join("<br>")}</h1>
    <div class="row">
      <p class="lede">From an engineering degree in India to leading AI strategy at an Indian CRM company, while finishing an MBA in Lisbon.</p>
      <div class="go">
        <button class="cta" type="button" data-hx="play"><i aria-hidden="true">▶</i>${n?`See my next stop: ${u(n)}`:"Play my story"}</button>
        <div class="more"><button type="button" data-hx="start">Walk it island by island</button><button type="button" data-hx="explore">Explore freely</button></div>
        <span class="avail">${u(f?.available||"Available now")}</span>
      </div>
    </div></div>${window.__look&&!window.__pitch?'<button class="dive" type="button" data-hx="night">Scroll to light it up<i aria-hidden="true"></i></button>':""}`,document.body.append(w);const a=w.querySelector("[data-hx=play]");a.addEventListener("click",()=>W.onPlay?.()),a.addEventListener("pointerenter",()=>document.querySelector(".pi-btn")?.dispatchEvent(new PointerEvent("pointerenter")),{once:!0}),w.querySelector("[data-hx=start]").addEventListener("click",()=>W.onStart?.()),w.querySelector("[data-hx=explore]").addEventListener("click",()=>W.onExplore?.()),w.querySelector("[data-hx=night]")?.addEventListener("click",()=>W.onNight?.())}function _t({scene:f,renderer:e,camera:i,hemi:n,sun:u,isPhone:a,look:r,onPlay:m,onStart:x,onExplore:ae,onNight:G}){const b=document.documentElement;Object.assign(W,{onPlay:m,onStart:x,onExplore:ae,onNight:G});const A=new URLSearchParams(location.search),U=new Date().getHours(),y=A.has("night")?A.get("night")!=="0":U>=19||U<6;let l=null,S=null,z=y;const C={fog:new P("#0c1628"),hemiSky:new P("#7d93d8"),hemiGround:new P("#1a2440"),hemiI:1.7,sun:new P("#b8c8ff"),sunI:1.4,exposure:1.1};if(r&&Object.assign(C,r.nightLights),y){b.classList.add("night");const s=a()?18:14;if(f.traverse(t=>{if(!(!t.isMesh||!t.material))for(const h of[].concat(t.material))h.emissive&&h.emissive.getHex()!==0&&!h.userData.nightLit&&(h.userData.nightLit=!0,h.emissiveIntensity=Math.min(2.6,(h.emissiveIntensity||1)*s))}),r||f.traverse(t=>{t.isMesh&&t.geometry?.parameters?.width===6e3&&(t.material.color.set("#12304a"),t.material.roughness=.16,t.material.metalness=.45)}),!a()&&!A.has("nobloom")&&(ue(),!r)){const t=document.createElement("canvas");t.width=2,t.height=256;const h=t.getContext("2d"),o=h.createLinearGradient(0,0,0,256);o.addColorStop(0,"#050a15"),o.addColorStop(.62,"#0f1d35"),o.addColorStop(1,"#1a2e4f"),h.fillStyle=o,h.fillRect(0,0,2,256);const d=new Me(t);d.colorSpace=ht,f.background=d}}function ue(){const s=e.getSize(new M);l=new Ce(e),l.setPixelRatio(Math.min(e.getPixelRatio(),1.5)),r&&(l.renderTarget1.samples=l.renderTarget2.samples=4);const t=new _e(f,i);S=r?new B(s,r.preset.bloom,.6,.72):new B(s,.85,.5,.72);const h=S.materialHighPassFilter;h.fragmentShader=h.fragmentShader.replace("float v = luminance",`uvec4 bits = floatBitsToUint(texel) & 0x7f800000u;
			if (any(equal(bits, uvec4(0x7f800000u)))) texel = vec4(0.); texel = max(texel, 0.);
			float v = luminance`),l.addPass(t),l.addPass(S),l.addPass(new Pe)}const ke=()=>b.classList.contains("rock");function fe(s){if(!y||ke())return;const t=Math.min(1,s*3);f.fog.color.lerp(C.fog,t),n.color.lerp(C.hemiSky,t),n.groundColor.lerp(C.hemiGround,t),n.intensity+=(C.hemiI-n.intensity)*t,u.color.lerp(C.sun,t),u.intensity+=(C.sunI-u.intensity)*t,e.toneMappingExposure+=(C.exposure-e.toneMappingExposure)*t}y&&a()&&!r&&(C.hemiI=2.3,C.sunI=1.8,C.exposure=1.28),y&&fe(1);let L=null;function De(){const s=[],t=[],h=new T,o=a()?18:34;return f.traverse(d=>{if(!d.isMesh||!d.visible||!d.geometry?.attributes?.position||d.geometry.parameters?.width===6e3)return;const c=[].concat(d.material)[0];if(!c||c.transparent||!c.color)return;const _=d.geometry.attributes.position,R=r&&d.geometry.attributes.color,V=Math.max(1,Math.floor(_.count/(R?Math.max(o,_.count/24):o)));d.updateWorldMatrix(!0,!1);for(let E=0;E<_.count;E+=V)h.fromBufferAttribute(_,E).applyMatrix4(d.matrixWorld),!(h.y<-.5)&&(s.push(h.x,h.y,h.z),R?t.push(R.getX(E),R.getY(E),R.getZ(E)):t.push(c.color.r,c.color.g,c.color.b))}),{pts:new Float32Array(s),cols:new Float32Array(t)}}function Be(s){if(L)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return s();const{pts:t,cols:h}=De(),o=t.length/3;i.updateMatrixWorld();const d=i.getWorldDirection(new T),c=new T().crossVectors(d,i.up).normalize(),_=new T().crossVectors(c,d).normalize(),R=90,V=Math.tan(ft.degToRad(i.fov/2))*R,E=Math.min(V*i.aspect*1.5,V*1.25),me=V*1.6,He=i.position.clone().addScaledVector(d,R),H=[];H.push([.88,.5,2.2]);let Q=.7;for(let g=0;g<3;g++){H.push([Q,.28,1.4]),Q-=.09;for(let k=0;k<4;k++)H.push([Q,.6+(k*37+g*11)%40/100,.9]),Q-=.065;Q-=.05}const ge=new Float32Array(o*3),xe=new Float32Array(o);let I=1/0,J=-1/0;for(let g=0;g<o;g++)I=Math.min(I,t[g*3]),J=Math.max(J,t[g*3]);const Z=new T;for(let g=0;g<o;g++){const[k,qe,Xe]=H[g%H.length],$e=(Math.random()*qe-.5)*E,Ke=k*me-me*.4+(Math.random()-.5)*Xe;Z.copy(He).addScaledVector(c,$e).addScaledVector(_,Ke),ge.set([Z.x,Z.y,Z.z],g*3),xe[g]=(t[g*3]-I)/Math.max(1,J-I)*.45+Math.random()*.12}const ee=new Re,ve=new Float32Array(t);ee.setAttribute("position",new Te(ve,3));const be=new Float32Array(h.length);ee.setAttribute("color",new Te(be,3));const te=document.createElement("canvas");te.width=te.height=32;const le=te.getContext("2d"),ie=le.createRadialGradient(16,16,0,16,16,16);ie.addColorStop(0,"rgba(255,255,255,1)"),ie.addColorStop(.4,"rgba(255,255,255,.5)"),ie.addColorStop(1,"rgba(255,255,255,0)"),le.fillStyle=ie,le.fillRect(0,0,32,32);const Qe=new ct({size:a()?1.3:1.1,vertexColors:!0,map:new Me(te),transparent:!0,depthWrite:!1,depthTest:!1,blending:y?ze:pt,sizeAttenuation:!0,fog:!1}),se=new dt(ee,Qe);se.frustumCulled=!1,se.renderOrder=50,f.add(se);const ye=[];f.traverse(g=>{if(g.isMesh&&g.visible&&g.geometry?.parameters?.width!==6e3&&g.name!=="look-sky"){const k=g.getWorldPosition(new T);ye.push([g,(k.x-I)/Math.max(1,J-I)*.45+.12])}});const he=document.createElement("div");he.id="cvmorph",document.body.append(he),w&&(w.style.opacity="0"),b.classList.add("cv-morph");const je=new P(y?"#ffffff":"#1d1d1f"),We={near:f.fog.near,far:f.fog.far,color:f.fog.color.clone(),background:f.background};y||(f.background=f.fog.color),L={fog0:We,paper:new P("#f8f4ee"),t0:performance.now(),dur:1.9,pts:t,tgt:ge,delay:xe,pos:ve,cols:h,colours:be,geo:ee,points:se,n:o,solids:ye,veil:he,ink:je,done:s,fired:!1}}const Ue=s=>s<.5?4*s*s*s:1-Math.pow(-2*s+2,3)/2;function Le(s){const t=L;if(!t)return;const h=(performance.now()-t.t0)/1e3/t.dur;for(let o=0;o<t.n;o++){const d=Ue(Math.min(1,Math.max(0,(h-t.delay[o])/.5))),c=o*3;t.pos[c]=t.pts[c]+(t.tgt[c]-t.pts[c])*d,t.pos[c+1]=t.pts[c+1]+(t.tgt[c+1]-t.pts[c+1])*d+Math.sin(d*Math.PI)*18,t.pos[c+2]=t.pts[c+2]+(t.tgt[c+2]-t.pts[c+2])*d;const _=Math.min(1,d*1.2);t.colours[c]=t.cols[c]+(t.ink.r-t.cols[c])*_,t.colours[c+1]=t.cols[c+1]+(t.ink.g-t.cols[c+1])*_,t.colours[c+2]=t.cols[c+2]+(t.ink.b-t.cols[c+2])*_}t.geo.attributes.position.needsUpdate=!0,t.geo.attributes.color.needsUpdate=!0;for(const[o,d]of t.solids)h>d+.05&&(o.visible=!1);if(!y){const o=Math.min(1,h/.6);f.fog.color.lerp(t.paper,o*.25),f.fog.near=t.fog0.near*(1-o)+1,f.fog.far=t.fog0.far*(1-o)+2}h>.86&&t.veil.classList.add("on"),h>1.08&&!t.fired&&(t.fired=!0,t.done())}function Ne(){const s=L;L=null;for(const[t]of s.solids)t.visible=!0;f.remove(s.points),s.geo.dispose(),s.points.material.map.dispose(),s.points.material.dispose(),f.fog.color.copy(s.fog0.color),f.fog.near=s.fog0.near,f.fog.far=s.fog0.far,f.background=s.fog0.background,s.veil.remove(),w&&(w.style.opacity=""),b.classList.remove("cv-morph")}addEventListener("pageshow",s=>{!s.persisted||!L||(e.getContext().isContextLost()?location.reload():Ne())});const N={uniforms:{tDiffuse:{value:null},uT:{value:0},uAsp:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float uT, uAsp; varying vec2 vUv;
      void main(){ vec2 p = vUv - .5; p.x *= uAsp; float d = length(p); float r = uT * 1.25; float w = exp(-pow((d - r) * 9., 2.)) * (1. - uT);
        vec2 off = normalize(p + 1e-5) * w * .028; off.x /= uAsp; gl_FragColor = texture2D(tDiffuse, vUv - off); }`};let Y=null,p=null,v=-1,ce=!1;const pe=matchMedia("(prefers-reduced-motion: reduce)").matches,re=pe||r&&a();function Ie(){const s=new D({...N,uniforms:$.clone(N.uniforms),depthTest:!1,depthWrite:!1,blending:Ee,toneMapped:!1}),t=new K(s),h=new M;let o=null;return{quad:t._mesh,render(){e.getDrawingBufferSize(h),(!o||o.image.width!==h.x||o.image.height!==h.y)&&(o?.dispose(),o=new mt(h.x,h.y),o.minFilter=o.magFilter=gt,s.uniforms.tDiffuse.value=o),e.setRenderTarget(null),e.render(f,i),e.copyFramebufferToTexture(o),s.uniforms.uT.value=v,s.uniforms.uAsp.value=i.aspect,t.render(e)},setSize(){}}}function oe(){if(!re){if(!p&&r&&!(z&&l)&&(p=Ie()),!p&&!r){const s=new q(1,1,{type:X,samples:4});p=new Ce(e,s),p.setPixelRatio(Math.min(e.getPixelRatio(),1.5));const t=e.getSize(new M);p.setSize(t.x,t.y),p.addPass(new _e(f,i)),p.pass=new j(N),p.addPass(p.pass),p.addPass(new Pe)}v=0}}const ne=new T().copy(i.position);let F=0,de=!1;function Oe(s){if(de){F=0,ne.copy(i.position);return}if(pe||s<=0)return;const t=i.position.distanceTo(ne)/s;ne.copy(i.position);const h=Math.min(3.5,Math.max(0,(t-60)*.012)),o=i.fov-F;F+=(h-F)*Math.min(1,s*3),Math.abs(i.fov-(o+F))>1e-4&&(i.fov=o+F,i.updateProjectionMatrix())}function Ge(s){if(re||p)return null;if(!(z&&l))return r?(oe(),v=-1,s(p.quad,null)):null;const t=new K(null),h=new ut;l.ripPass||=(()=>{const o=new j(N);return l.insertPass(o,2),o.enabled=!1,o})();for(const o of[S.materialHighPassFilter,...S.separableBlurMaterials,S.compositeMaterial,S.blendMaterial,l.ripPass.material])o&&h.add(new Ae(t._mesh.geometry,o));return s(h,l.renderTarget1)}function Ve(){if(re||ce||v>=0)return;ce=!0,oe(),v=.999;const s=z&&l;try{!s&&!p.passes?p.render():s?(l.ripPass||(l.ripPass=new j(N),l.insertPass(l.ripPass,2)),l.ripPass.enabled=!0,l.ripPass.uniforms.uT.value=v,l.render(),l.ripPass.enabled=!1):(p.passes[0].camera=i,p.pass.uniforms.uT.value=v,p.pass.uniforms.uAsp.value=i.aspect,p.render())}finally{v=-1}}return{night:y,morphTo:Be,ripple:oe,warmRipple:Ve,askRipple:Ge,get target(){return r&&z&&l?l.renderTarget1:null},get rippling(){return v>=0},soften(s){if(!l)return;const t=z?s:1,h=l._pixelRatio*t;for(const o of[l.renderTarget1,l.renderTarget2])o.setSize(Math.floor(l._width*h),Math.floor(l._height*h));Y||(Y=new Map,f.traverse(o=>{o.material?.isPointsMaterial&&Y.set(o.material,o.material.size)}));for(const[o,d]of Y)o.size=d*t},story:{get base(){return i.fov-F},hold(s){de=s},glow(s){return a()||A.has("nobloom")?!1:(s&&!l&&ue(),z=s||y,S&&!s&&this.tune(y&&r?r.preset.bloom:0,.72),!!l)},tune(s,t){S&&(S.strength=s,S.threshold=t)},rest:y&&r?r.preset.bloom:0},update(s){fe(s),Le(),Oe(s),v>=0&&(v+=s/.9,v>1&&(v=-1))},render(){const s=z&&l;return v>=0&&p&&!s&&!p.passes?(p.render(),!0):v>=0&&p&&!s?(p.passes[0].camera=i,p.pass.uniforms.uT.value=v,p.pass.uniforms.uAsp.value=i.aspect,p.render(),!0):s?(l.passes[0].camera=i,v>=0&&(l.ripPass||(l.ripPass=new j(N),l.insertPass(l.ripPass,2))),l.ripPass&&(l.ripPass.enabled=v>=0,l.ripPass.uniforms.uT.value=Math.max(0,v),l.ripPass.uniforms.uAsp.value=i.aspect),l.render(),!0):!1},resize(s,t){l?.setSize(s,t),p?.setSize(s,t)}}}export{_t as createNext,Ct as mountHero};
