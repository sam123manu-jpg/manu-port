import{M as Ie,am as Ne,ai as be,an as fe,ae as k,ao as K,X as T,al as I,ap as N,aq as Oe,Y as Ve,ad as _,V as M,ar as ye,J as Qe,as as Ge,at as He,au as je,av as We,aw as qe,ax as Xe,A as Ke,ay as $e,az as Ye,aA as de,S as Je,aB as Ze,aj as pe,aC as et,aD as tt,aE as it}from"./city-DFSPcqTa.js";const we={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class D{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const st=new Ne(-1,1,1,-1,0,1);class at extends be{constructor(){super(),this.setAttribute("position",new fe([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new fe([0,2,0,0,2,0],2))}}const ot=new at;class te{constructor(e){this._mesh=new Ie(ot,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,st)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class q extends D{constructor(e,i){super(),this.textureID=i!==void 0?i:"tDiffuse",e instanceof k?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=K.clone(e.uniforms),this.material=new k({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new te(this.material)}render(e,i,a){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=a.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class me extends D{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,a){const o=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let r,f;this.inverse?(r=0,f=1):(r=1,f=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),s.buffers.stencil.setFunc(o.ALWAYS,r,4294967295),s.buffers.stencil.setClear(f),s.buffers.stencil.setLocked(!0),e.setRenderTarget(a),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(o.EQUAL,1,4294967295),s.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),s.buffers.stencil.setLocked(!0)}}class rt extends D{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class ge{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const a=e.getSize(new T);this._width=a.width,this._height=a.height,i=new I(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:N}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new q(we),this.copyPass.material.blending=Oe,this.clock=new Ve}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const i=this.renderer.getRenderTarget();let a=!1;for(let o=0,s=this.passes.length;o<s;o++){const r=this.passes[o];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,a),r.needsSwap){if(a){const f=this.renderer.getContext(),m=this.renderer.state.buffers.stencil;m.setFunc(f.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),m.setFunc(f.EQUAL,1,4294967295)}this.swapBuffers()}me!==void 0&&(r instanceof me?a=!0:r instanceof rt&&(a=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new T);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const a=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(a,o),this.renderTarget2.setSize(a,o);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(a,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class xe extends D{constructor(e,i,a=null,o=null,s=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=a,this.clearColor=o,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new _}render(e,i,a){const o=e.autoClear;e.autoClear=!1;let s,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:a),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=o}}const nt={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new _(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class z extends D{constructor(e,i,a,o){super(),this.strength=i!==void 0?i:1,this.radius=a,this.threshold=o,this.resolution=e!==void 0?new T(e.x,e.y):new T(256,256),this.clearColor=new _(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new I(s,r,{type:N}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let y=0;y<this.nMips;y++){const b=new I(s,r,{type:N});b.texture.name="UnrealBloomPass.h"+y,b.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(b);const l=new I(s,r,{type:N});l.texture.name="UnrealBloomPass.v"+y,l.texture.generateMipmaps=!1,this.renderTargetsVertical.push(l),s=Math.round(s/2),r=Math.round(r/2)}const f=nt;this.highPassUniforms=K.clone(f.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new k({uniforms:this.highPassUniforms,vertexShader:f.vertexShader,fragmentShader:f.fragmentShader}),this.separableBlurMaterials=[];const m=[3,5,7,9,11];s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let y=0;y<this.nMips;y++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(m[y])),this.separableBlurMaterials[y].uniforms.invSize.value=new T(1/s,1/r),s=Math.round(s/2),r=Math.round(r/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;const F=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=F,this.bloomTintColors=[new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const P=we;this.copyUniforms=K.clone(P.uniforms),this.blendMaterial=new k({uniforms:this.copyUniforms,vertexShader:P.vertexShader,fragmentShader:P.fragmentShader,blending:ye,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new _,this.oldClearAlpha=1,this.basic=new Qe,this.fsQuad=new te(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,i){let a=Math.round(e/2),o=Math.round(i/2);this.renderTargetBright.setSize(a,o);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(a,o),this.renderTargetsVertical[s].setSize(a,o),this.separableBlurMaterials[s].uniforms.invSize.value=new T(1/a,1/o),a=Math.round(a/2),o=Math.round(o/2)}render(e,i,a,o,s){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=a.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=a.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let f=this.renderTargetBright;for(let m=0;m<this.nMips;m++)this.fsQuad.material=this.separableBlurMaterials[m],this.separableBlurMaterials[m].uniforms.colorTexture.value=f.texture,this.separableBlurMaterials[m].uniforms.direction.value=z.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[m]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[m].uniforms.colorTexture.value=this.renderTargetsHorizontal[m].texture,this.separableBlurMaterials[m].uniforms.direction.value=z.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[m]),e.clear(),this.fsQuad.render(e),f=this.renderTargetsVertical[m];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(a),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=r}getSeperableBlurMaterial(e){const i=[];for(let a=0;a<e;a++)i.push(.39894*Math.exp(-.5*a*a/(e*e))/e);return new k({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new T(.5,.5)},direction:{value:new T(.5,.5)},gaussianCoefficients:{value:i}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(e){return new k({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}z.BlurDirectionX=new T(1,0);z.BlurDirectionY=new T(0,1);const lt={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class ve extends D{constructor(){super();const e=lt;this.uniforms=K.clone(e.uniforms),this.material=new Ge({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new te(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,a){this.uniforms.tDiffuse.value=a.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},He.getTransfer(this._outputColorSpace)===je&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===We?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===qe?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Xe?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Ke?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===$e?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Ye&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const ht=`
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
`;let S=null;const X={};function ct(u){document.documentElement.classList.add("next"),document.head.append(Object.assign(document.createElement("style"),{textContent:ht})),document.body.classList.add("title-mode");for(const r of["claim","quick"]){const f=document.getElementById(r);f&&document.body.append(f)}{const r=new URLSearchParams(location.search),f=new Date().getHours(),m=Object.assign(document.createElement("div"),{id:"nx-veil"});(r.has("night")?r.get("night")!=="0":f>=19||f<6)&&(m.style.background="linear-gradient(180deg, #050a15 0%, #0f1d35 55%, #12304a 100%)"),document.body.append(m)}S=document.createElement("section"),S.id="hx",S.setAttribute("aria-label","Introduction");const i=u?.headline||["Ten years.","Five islands.","One climb."],a={almedia:"Almedia"}[(new URLSearchParams(location.search).get("for")||"").toLowerCase()],o=r=>String(r).replace(/[&<>"]/g,f=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[f]);S.innerHTML=`<div class="sh"></div><div class="wrap">
    <p class="k">${o(u?.name||"Manu Pratap Singh")} · Product, AI strategy</p>
    <h1>${i.map((r,f)=>`<span style="--i:${f}">${o(r)}</span>`).join("<br>")}</h1>
    <div class="row">
      <p class="lede">From an engineering degree in India to leading AI strategy at an Indian CRM company, while finishing an MBA in Lisbon.</p>
      <div class="go">
        <button class="cta" type="button" data-hx="play"><i aria-hidden="true">▶</i>${a?`See my next stop: ${o(a)}`:"Play my story"}</button>
        <div class="more"><button type="button" data-hx="start">Walk it island by island</button><button type="button" data-hx="explore">Explore freely</button></div>
        <span class="avail">${o(u?.available||"Available full-time from mid-December 2026")}</span>
      </div>
    </div></div>`,document.body.append(S);const s=S.querySelector("[data-hx=play]");s.addEventListener("click",()=>X.onPlay?.()),s.addEventListener("pointerenter",()=>document.querySelector(".pi-btn")?.dispatchEvent(new PointerEvent("pointerenter")),{once:!0}),S.querySelector("[data-hx=start]").addEventListener("click",()=>X.onStart?.()),S.querySelector("[data-hx=explore]").addEventListener("click",()=>X.onExplore?.())}function ft({scene:u,renderer:e,camera:i,hemi:a,sun:o,isPhone:s,onPlay:r,onStart:f,onExplore:m}){const F=document.documentElement;Object.assign(X,{onPlay:r,onStart:f,onExplore:m});const P=new URLSearchParams(location.search),y=new Date().getHours(),b=P.has("night")?P.get("night")!=="0":y>=19||y<6;let l=null,ie=null;const C={fog:new _("#0c1628"),hemiSky:new _("#7d93d8"),hemiGround:new _("#1a2440"),hemiI:1.7,sun:new _("#b8c8ff"),sunI:1.4,exposure:1.1};if(b){F.classList.add("night");const h=s()?18:14;if(u.traverse(t=>{if(!(!t.isMesh||!t.material))for(const d of[].concat(t.material))d.emissive&&d.emissive.getHex()!==0&&!d.userData.nightLit&&(d.userData.nightLit=!0,d.emissiveIntensity=Math.min(2.6,(d.emissiveIntensity||1)*h))}),u.traverse(t=>{t.isMesh&&t.geometry?.parameters?.width===6e3&&(t.material.color.set("#12304a"),t.material.roughness=.16,t.material.metalness=.45)}),!s()&&!P.has("nobloom")){const t=e.getSize(new T);l=new ge(e),l.setPixelRatio(Math.min(e.getPixelRatio(),1.5));const d=new xe(u,i);ie=new z(t,.85,.5,.72),l.addPass(d),l.addPass(ie),l.addPass(new ve);const c=document.createElement("canvas");c.width=2,c.height=256;const p=c.getContext("2d"),n=p.createLinearGradient(0,0,0,256);n.addColorStop(0,"#050a15"),n.addColorStop(.62,"#0f1d35"),n.addColorStop(1,"#1a2e4f"),p.fillStyle=n,p.fillRect(0,0,2,256);const w=new de(c);w.colorSpace=Je,u.background=w}}const Me=()=>F.classList.contains("rock");function se(h){if(!b||Me())return;const t=Math.min(1,h*3);u.fog.color.lerp(C.fog,t),a.color.lerp(C.hemiSky,t),a.groundColor.lerp(C.hemiGround,t),a.intensity+=(C.hemiI-a.intensity)*t,o.color.lerp(C.sun,t),o.intensity+=(C.sunI-o.intensity)*t,e.toneMappingExposure+=(C.exposure-e.toneMappingExposure)*t}b&&s()&&(C.hemiI=2.3,C.sunI=1.8,C.exposure=1.28),b&&se(1);let O=null;function Te(){const h=[],t=[],d=new M,c=s()?18:34;return u.traverse(p=>{if(!p.isMesh||!p.visible||!p.geometry?.attributes?.position||p.geometry.parameters?.width===6e3)return;const n=[].concat(p.material)[0];if(!n||n.transparent||!n.color)return;const w=p.geometry.attributes.position,V=Math.max(1,Math.floor(w.count/c));p.updateWorldMatrix(!0,!1);for(let A=0;A<w.count;A+=V)d.fromBufferAttribute(w,A).applyMatrix4(p.matrixWorld),!(d.y<-.5)&&(h.push(d.x,d.y,d.z),t.push(n.color.r,n.color.g,n.color.b))}),{pts:new Float32Array(h),cols:new Float32Array(t)}}function Ce(h){if(O)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return h();const{pts:t,cols:d}=Te(),c=t.length/3;i.updateMatrixWorld();const p=i.getWorldDirection(new M),n=new M().crossVectors(p,i.up).normalize(),w=new M().crossVectors(n,p).normalize(),V=90,A=Math.tan(Ze.degToRad(i.fov/2))*V,Re=Math.min(A*i.aspect*1.5,A*1.25),re=A*1.6,Ee=i.position.clone().addScaledVector(p,V),U=[];U.push([.88,.5,2.2]);let L=.7;for(let g=0;g<3;g++){U.push([L,.28,1.4]),L-=.09;for(let R=0;R<4;R++)U.push([L,.6+(R*37+g*11)%40/100,.9]),L-=.065;L-=.05}const ne=new Float32Array(c*3),le=new Float32Array(c);let E=1/0,Q=-1/0;for(let g=0;g<c;g++)E=Math.min(E,t[g*3]),Q=Math.max(Q,t[g*3]);const G=new M;for(let g=0;g<c;g++){const[R,Fe,Be]=U[g%U.length],Ue=(Math.random()*Fe-.5)*Re,Le=R*re-re*.4+(Math.random()-.5)*Be;G.copy(Ee).addScaledVector(n,Ue).addScaledVector(w,Le),ne.set([G.x,G.y,G.z],g*3),le[g]=(t[g*3]-E)/Math.max(1,Q-E)*.45+Math.random()*.12}const H=new be,he=new Float32Array(t);H.setAttribute("position",new pe(he,3));const ue=new Float32Array(d.length);H.setAttribute("color",new pe(ue,3));const j=document.createElement("canvas");j.width=j.height=32;const J=j.getContext("2d"),W=J.createRadialGradient(16,16,0,16,16,16);W.addColorStop(0,"rgba(255,255,255,1)"),W.addColorStop(.4,"rgba(255,255,255,.5)"),W.addColorStop(1,"rgba(255,255,255,0)"),J.fillStyle=W,J.fillRect(0,0,32,32);const ke=new et({size:s()?1.3:1.1,vertexColors:!0,map:new de(j),transparent:!0,depthWrite:!1,depthTest:!1,blending:b?ye:tt,sizeAttenuation:!0,fog:!1}),Z=new it(H,ke);Z.frustumCulled=!1,Z.renderOrder=50,u.add(Z);const ce=[];u.traverse(g=>{if(g.isMesh&&g.visible&&g.geometry?.parameters?.width!==6e3){const R=g.getWorldPosition(new M);ce.push([g,(R.x-E)/Math.max(1,Q-E)*.45+.12])}});const ee=document.createElement("div");ee.id="cvmorph",document.body.append(ee),S&&(S.style.opacity="0"),F.classList.add("cv-morph");const ze=new _(b?"#ffffff":"#1d1d1f"),De={near:u.fog.near,far:u.fog.far};b||(u.background=u.fog.color),O={fog0:De,paper:new _("#f8f4ee"),t0:performance.now(),dur:1.9,pts:t,tgt:ne,delay:le,pos:he,cols:d,colours:ue,geo:H,n:c,solids:ce,veil:ee,ink:ze,done:h,fired:!1}}const Se=h=>h<.5?4*h*h*h:1-Math.pow(-2*h+2,3)/2;function _e(h){const t=O;if(!t)return;const d=(performance.now()-t.t0)/1e3/t.dur;for(let c=0;c<t.n;c++){const p=Se(Math.min(1,Math.max(0,(d-t.delay[c])/.5))),n=c*3;t.pos[n]=t.pts[n]+(t.tgt[n]-t.pts[n])*p,t.pos[n+1]=t.pts[n+1]+(t.tgt[n+1]-t.pts[n+1])*p+Math.sin(p*Math.PI)*18,t.pos[n+2]=t.pts[n+2]+(t.tgt[n+2]-t.pts[n+2])*p;const w=Math.min(1,p*1.2);t.colours[n]=t.cols[n]+(t.ink.r-t.cols[n])*w,t.colours[n+1]=t.cols[n+1]+(t.ink.g-t.cols[n+1])*w,t.colours[n+2]=t.cols[n+2]+(t.ink.b-t.cols[n+2])*w}t.geo.attributes.position.needsUpdate=!0,t.geo.attributes.color.needsUpdate=!0;for(const[c,p]of t.solids)d>p+.05&&(c.visible=!1);if(!b){const c=Math.min(1,d/.6);u.fog.color.lerp(t.paper,c*.25),u.fog.near=t.fog0.near*(1-c)+1,u.fog.far=t.fog0.far*(1-c)+2}d>.86&&t.veil.classList.add("on"),d>1.08&&!t.fired&&(t.fired=!0,t.done())}addEventListener("pageshow",h=>{h.persisted&&O&&location.reload()});const $={uniforms:{tDiffuse:{value:null},uT:{value:0},uAsp:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float uT, uAsp; varying vec2 vUv;
      void main(){ vec2 p = vUv - .5; p.x *= uAsp; float d = length(p); float r = uT * 1.25; float w = exp(-pow((d - r) * 9., 2.)) * (1. - uT);
        vec2 off = normalize(p + 1e-5) * w * .028; off.x /= uAsp; gl_FragColor = texture2D(tDiffuse, vUv - off); }`};let x=null,v=-1;const Y=matchMedia("(prefers-reduced-motion: reduce)").matches;function ae(){if(!Y){if(!x){const h=new I(1,1,{type:N,samples:4});x=new ge(e,h),x.setPixelRatio(Math.min(e.getPixelRatio(),1.5));const t=e.getSize(new T);x.setSize(t.x,t.y),x.addPass(new xe(u,i)),x.pass=new q($),x.addPass(x.pass),x.addPass(new ve)}v=0}}const oe=new M().copy(i.position);let B=0;function Pe(h){if(Y||h<=0)return;const t=i.position.distanceTo(oe)/h;oe.copy(i.position);const d=Math.min(3.5,Math.max(0,(t-60)*.012)),c=i.fov-B;B+=(d-B)*Math.min(1,h*3),Math.abs(i.fov-(c+B))>1e-4&&(i.fov=c+B,i.updateProjectionMatrix())}function Ae(){if(!(Y||x)){ae(),v=.999;try{l?(l.ripPass||(l.ripPass=new q($),l.insertPass(l.ripPass,2)),l.ripPass.enabled=!0,l.ripPass.uniforms.uT.value=v,l.render(),l.ripPass.enabled=!1):(x.passes[0].camera=i,x.pass.uniforms.uT.value=v,x.pass.uniforms.uAsp.value=i.aspect,x.render())}finally{v=-1}}}return{night:b,morphTo:Ce,ripple:ae,warmRipple:Ae,update(h){se(h),_e(),Pe(h),v>=0&&(v+=h/.9,v>1&&(v=-1))},render(){return v>=0&&x&&!l?(x.passes[0].camera=i,x.pass.uniforms.uT.value=v,x.pass.uniforms.uAsp.value=i.aspect,x.render(),!0):l?(l.passes[0].camera=i,v>=0&&(l.ripPass||(l.ripPass=new q($),l.insertPass(l.ripPass,2))),l.ripPass&&(l.ripPass.enabled=v>=0,l.ripPass.uniforms.uT.value=Math.max(0,v),l.ripPass.uniforms.uAsp.value=i.aspect),l.render(),!0):!1},resize(h,t){l?.setSize(h,t),x?.setSize(h,t)}}}export{ft as createNext,ct as mountHero};
