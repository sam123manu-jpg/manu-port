import{M as Ce,ab as Se,ac as ne,ad as ae,ae as E,af as W,T as b,ag as Q,ah as G,ai as _e,a5 as Pe,aj as T,V as M,ak as le,E as Ae,al as Ee,am as Re,an as Fe,ao as Be,ap as De,aq as ze,A as Ue,ar as ke,as as Ne,at as Ie,au as re,av as Le,aw as Oe,ax as Ve,ay as Qe}from"./city-DtfFHhDX.js";const he={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class F{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Ge=new Se(-1,1,1,-1,0,1);class He extends ne{constructor(){super(),this.setAttribute("position",new ae([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ae([0,2,0,0,2,0],2))}}const We=new He;class K{constructor(e){this._mesh=new Ce(We,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ge)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class je extends F{constructor(e,i){super(),this.textureID=i!==void 0?i:"tDiffuse",e instanceof E?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=W.clone(e.uniforms),this.material=new E({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new K(this.material)}render(e,i,a){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=a.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class oe extends F{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,a){const r=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let o,m;this.inverse?(o=0,m=1):(o=1,m=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),s.buffers.stencil.setFunc(r.ALWAYS,o,4294967295),s.buffers.stencil.setClear(m),s.buffers.stencil.setLocked(!0),e.setRenderTarget(a),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(r.EQUAL,1,4294967295),s.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),s.buffers.stencil.setLocked(!0)}}class Xe extends F{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class qe{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const a=e.getSize(new b);this._width=a.width,this._height=a.height,i=new Q(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:G}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new je(he),this.copyPass.material.blending=_e,this.clock=new Pe}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const i=this.renderer.getRenderTarget();let a=!1;for(let r=0,s=this.passes.length;r<s;r++){const o=this.passes[r];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,a),o.needsSwap){if(a){const m=this.renderer.getContext(),p=this.renderer.state.buffers.stencil;p.setFunc(m.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),p.setFunc(m.EQUAL,1,4294967295)}this.swapBuffers()}oe!==void 0&&(o instanceof oe?a=!0:o instanceof Xe&&(a=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new b);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const a=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(a,r),this.renderTarget2.setSize(a,r);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(a,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Ke extends F{constructor(e,i,a=null,r=null,s=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=a,this.clearColor=r,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new T}render(e,i,a){const r=e.autoClear;e.autoClear=!1;let s,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:a),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=r}}const $e={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new T(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class R extends F{constructor(e,i,a,r){super(),this.strength=i!==void 0?i:1,this.radius=a,this.threshold=r,this.resolution=e!==void 0?new b(e.x,e.y):new b(256,256),this.clearColor=new T(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Q(s,o,{type:G}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let v=0;v<this.nMips;v++){const g=new Q(s,o,{type:G});g.texture.name="UnrealBloomPass.h"+v,g.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(g);const x=new Q(s,o,{type:G});x.texture.name="UnrealBloomPass.v"+v,x.texture.generateMipmaps=!1,this.renderTargetsVertical.push(x),s=Math.round(s/2),o=Math.round(o/2)}const m=$e;this.highPassUniforms=W.clone(m.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new E({uniforms:this.highPassUniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader}),this.separableBlurMaterials=[];const p=[3,5,7,9,11];s=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let v=0;v<this.nMips;v++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(p[v])),this.separableBlurMaterials[v].uniforms.invSize.value=new b(1/s,1/o),s=Math.round(s/2),o=Math.round(o/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;const B=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=B,this.bloomTintColors=[new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const S=he;this.copyUniforms=W.clone(S.uniforms),this.blendMaterial=new E({uniforms:this.copyUniforms,vertexShader:S.vertexShader,fragmentShader:S.fragmentShader,blending:le,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new T,this.oldClearAlpha=1,this.basic=new Ae,this.fsQuad=new K(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,i){let a=Math.round(e/2),r=Math.round(i/2);this.renderTargetBright.setSize(a,r);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(a,r),this.renderTargetsVertical[s].setSize(a,r),this.separableBlurMaterials[s].uniforms.invSize.value=new b(1/a,1/r),a=Math.round(a/2),r=Math.round(r/2)}render(e,i,a,r,s){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=a.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=a.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let m=this.renderTargetBright;for(let p=0;p<this.nMips;p++)this.fsQuad.material=this.separableBlurMaterials[p],this.separableBlurMaterials[p].uniforms.colorTexture.value=m.texture,this.separableBlurMaterials[p].uniforms.direction.value=R.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[p]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[p].uniforms.colorTexture.value=this.renderTargetsHorizontal[p].texture,this.separableBlurMaterials[p].uniforms.direction.value=R.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[p]),e.clear(),this.fsQuad.render(e),m=this.renderTargetsVertical[p];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(a),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=o}getSeperableBlurMaterial(e){const i=[];for(let a=0;a<e;a++)i.push(.39894*Math.exp(-.5*a*a/(e*e))/e);return new E({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new b(.5,.5)},direction:{value:new b(.5,.5)},gaussianCoefficients:{value:i}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(e){return new E({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}R.BlurDirectionX=new b(1,0);R.BlurDirectionY=new b(0,1);const Ye={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class Je extends F{constructor(){super();const e=Ye;this.uniforms=W.clone(e.uniforms),this.material=new Ee({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new K(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,a){this.uniforms.tDiffuse.value=a.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Re.getTransfer(this._outputColorSpace)===Fe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Be?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===De?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ze?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Ue?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ke?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Ne&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const Ze=`
html.next #title, html.next .title-hint, html.next body.title-mode .tap-note, html.next body.title-mode .tap-ring { display: none !important; }
html.next body.title-mode #btn-ai, html.next body.title-mode #btn-call, html.next body.title-mode #btn-mode, html.next body.title-mode .era, html.next body.title-mode #btn-buildings { display: none !important; }
html.next #tint { opacity: 0; }
#hx { position: fixed; inset: 0; z-index: 14; pointer-events: none; color: #fff; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, system-ui, sans-serif;
  opacity: 0; transition: opacity .6s ease; }
html.next body.title-mode #hx { opacity: 1; }
#hx .sh { position: absolute; left: 0; right: 0; bottom: 0; height: 62%; background: linear-gradient(0deg, rgba(8, 30, 52, .58), rgba(8, 30, 52, 0)); }
html.night #hx .sh { background: linear-gradient(0deg, rgba(4, 8, 18, .8), rgba(4, 8, 18, 0)); }
#hx .wrap { position: absolute; left: clamp(20px, 5vw, 72px); right: clamp(20px, 5vw, 72px); bottom: calc(clamp(24px, 6vh, 64px) + env(safe-area-inset-bottom, 0px)); }
#hx .k { font-size: 13px; letter-spacing: .22em; text-transform: uppercase; opacity: .78; margin: 0 0 14px; }
#hx h1 { margin: 0; font-weight: 700; font-size: clamp(48px, 9.2vw, 150px); line-height: .9; letter-spacing: -.045em; text-shadow: 0 8px 40px rgba(0, 0, 0, .28); }
#hx h1 span { display: inline-block; opacity: 0; translate: 0 .5em; filter: blur(10px);
  animation: hx-rise 1.1s cubic-bezier(.2, .8, .2, 1) forwards; animation-delay: calc(var(--i) * .14s + .25s); }
@keyframes hx-rise { to { opacity: 1; translate: 0 0; filter: blur(0); } }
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
@media (prefers-reduced-motion: reduce) { #hx h1 span, #hx .row { animation: none; opacity: 1; translate: none; filter: none; } }
html.night { background: #08101e; }
html.night body { background: linear-gradient(#050a15, #0f1d35 62%, #1a2e4f) fixed !important; }
html.night #topbar .ghost:not(#btn-rock), html.night .brand { background: rgba(255, 255, 255, .12) !important; color: #fff !important; border-color: rgba(255, 255, 255, .22) !important; }
html.night .brand small, html.night .brand span { color: rgba(255, 255, 255, .75) !important; }
html.cv-morph #labels, html.cv-morph #badges, html.cv-morph .era, html.cv-morph .label { opacity: 0 !important; transition: opacity .3s; }
#cvmorph { position: fixed; inset: 0; z-index: 60; pointer-events: none; background: #f8f4ee; opacity: 0; transition: opacity .45s ease; }
#cvmorph.on { opacity: 1; }
@view-transition { navigation: auto; }
`;let y=null;const H={};function tt(l){document.documentElement.classList.add("next"),document.head.append(Object.assign(document.createElement("style"),{textContent:Ze})),document.body.classList.add("title-mode"),y=document.createElement("section"),y.id="hx",y.setAttribute("aria-label","Introduction");const i=l?.headline||["Ten years.","Five islands.","One climb."],a=s=>String(s).replace(/[&<>"]/g,o=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[o]);y.innerHTML=`<div class="sh"></div><div class="wrap">
    <p class="k">${a(l?.name||"Manu Pratap Singh")} · Product, AI strategy</p>
    <h1>${i.map((s,o)=>`<span style="--i:${o}">${a(s)}</span>`).join("<br>")}</h1>
    <div class="row">
      <p class="lede">From an engineering degree in India to leading AI strategy at an Indian CRM company, while finishing an MBA in Lisbon.</p>
      <div class="go">
        <button class="cta" type="button" data-hx="play"><i aria-hidden="true">▶</i>Play my story</button>
        <div class="more"><button type="button" data-hx="start">Walk it island by island</button><button type="button" data-hx="explore">Explore freely</button></div>
        <span class="avail">${a(l?.available||"Available full-time from mid-December 2026")}</span>
      </div>
    </div></div>`,document.body.append(y);const r=y.querySelector("[data-hx=play]");r.addEventListener("click",()=>H.onPlay?.()),r.addEventListener("pointerenter",()=>document.querySelector(".pi-btn")?.dispatchEvent(new PointerEvent("pointerenter")),{once:!0}),y.querySelector("[data-hx=start]").addEventListener("click",()=>H.onStart?.()),y.querySelector("[data-hx=explore]").addEventListener("click",()=>H.onExplore?.())}function it({scene:l,renderer:e,camera:i,hemi:a,sun:r,isPhone:s,onPlay:o,onStart:m,onExplore:p}){const B=document.documentElement;Object.assign(H,{onPlay:o,onStart:m,onExplore:p});const S=new URLSearchParams(location.search),v=new Date().getHours(),g=S.has("night")?S.get("night")!=="0":v>=19||v<6;let x=null,$=null;const w={fog:new T("#0c1628"),hemiSky:new T("#7d93d8"),hemiGround:new T("#1a2440"),hemiI:1.7,sun:new T("#b8c8ff"),sunI:1.4,exposure:1.1};if(g){B.classList.add("night");const u=s()?18:14;if(l.traverse(t=>{if(!(!t.isMesh||!t.material))for(const h of[].concat(t.material))h.emissive&&h.emissive.getHex()!==0&&!h.userData.nightLit&&(h.userData.nightLit=!0,h.emissiveIntensity=Math.min(2.6,(h.emissiveIntensity||1)*u))}),l.traverse(t=>{t.isMesh&&t.geometry?.parameters?.width===6e3&&(t.material.color.set("#12304a"),t.material.roughness=.16,t.material.metalness=.45)}),!s()&&!S.has("nobloom")){const t=e.getSize(new b);x=new qe(e),x.setPixelRatio(Math.min(e.getPixelRatio(),1.5));const h=new Ke(l,i);$=new R(t,.85,.5,.72),x.addPass(h),x.addPass($),x.addPass(new Je)}}const ue=()=>B.classList.contains("rock");function Y(u){if(!g||ue())return;const t=Math.min(1,u*3);l.fog.color.lerp(w.fog,t),a.color.lerp(w.hemiSky,t),a.groundColor.lerp(w.hemiGround,t),a.intensity+=(w.hemiI-a.intensity)*t,r.color.lerp(w.sun,t),r.intensity+=(w.sunI-r.intensity)*t,e.toneMappingExposure+=(w.exposure-e.toneMappingExposure)*t}g&&s()&&(w.hemiI=2.3,w.sunI=1.8,w.exposure=1.28),g&&Y(1);let U=null;function fe(){const u=[],t=[],h=new M,d=s()?18:34;return l.traverse(c=>{if(!c.isMesh||!c.visible||!c.geometry?.attributes?.position||c.geometry.parameters?.width===6e3)return;const n=[].concat(c.material)[0];if(!n||n.transparent||!n.color)return;const C=c.geometry.attributes.position,k=Math.max(1,Math.floor(C.count/d));c.updateWorldMatrix(!0,!1);for(let _=0;_<C.count;_+=k)h.fromBufferAttribute(C,_).applyMatrix4(c.matrixWorld),!(h.y<-.5)&&(u.push(h.x,h.y,h.z),t.push(n.color.r,n.color.g,n.color.b))}),{pts:new Float32Array(u),cols:new Float32Array(t)}}function ce(u){if(U)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return u();const{pts:t,cols:h}=fe(),d=t.length/3;i.updateMatrixWorld();const c=i.getWorldDirection(new M),n=new M().crossVectors(c,i.up).normalize(),C=new M().crossVectors(n,c).normalize(),k=90,_=Math.tan(Ie.degToRad(i.fov/2))*k,me=Math.min(_*i.aspect*1.5,_*1.25),J=_*1.6,ge=i.position.clone().addScaledVector(c,k),D=[];D.push([.88,.5,2.2]);let z=.7;for(let f=0;f<3;f++){D.push([z,.28,1.4]),z-=.09;for(let P=0;P<4;P++)D.push([z,.6+(P*37+f*11)%40/100,.9]),z-=.065;z-=.05}const Z=new Float32Array(d*3),ee=new Float32Array(d);let A=1/0,N=-1/0;for(let f=0;f<d;f++)A=Math.min(A,t[f*3]),N=Math.max(N,t[f*3]);const I=new M;for(let f=0;f<d;f++){const[P,Me,we]=D[f%D.length],ye=(Math.random()*Me-.5)*me,Te=P*J-J*.4+(Math.random()-.5)*we;I.copy(ge).addScaledVector(n,ye).addScaledVector(C,Te),Z.set([I.x,I.y,I.z],f*3),ee[f]=(t[f*3]-A)/Math.max(1,N-A)*.45+Math.random()*.12}const L=new ne,te=new Float32Array(t);L.setAttribute("position",new re(te,3));const ie=new Float32Array(h.length);L.setAttribute("color",new re(ie,3));const O=document.createElement("canvas");O.width=O.height=32;const j=O.getContext("2d"),V=j.createRadialGradient(16,16,0,16,16,16);V.addColorStop(0,"rgba(255,255,255,1)"),V.addColorStop(.4,"rgba(255,255,255,.5)"),V.addColorStop(1,"rgba(255,255,255,0)"),j.fillStyle=V,j.fillRect(0,0,32,32);const xe=new Le({size:s()?1.3:1.1,vertexColors:!0,map:new Ve(O),transparent:!0,depthWrite:!1,depthTest:!1,blending:g?le:Oe,sizeAttenuation:!0,fog:!1}),X=new Qe(L,xe);X.frustumCulled=!1,X.renderOrder=50,l.add(X);const se=[];l.traverse(f=>{if(f.isMesh&&f.visible&&f.geometry?.parameters?.width!==6e3){const P=f.getWorldPosition(new M);se.push([f,(P.x-A)/Math.max(1,N-A)*.45+.12])}});const q=document.createElement("div");q.id="cvmorph",document.body.append(q),y&&(y.style.opacity="0"),B.classList.add("cv-morph");const ve=new T(g?"#ffffff":"#1d1d1f"),be={near:l.fog.near,far:l.fog.far};g||(l.background=l.fog.color),U={fog0:be,paper:new T("#f8f4ee"),t0:performance.now(),dur:1.9,pts:t,tgt:Z,delay:ee,pos:te,cols:h,colours:ie,geo:L,n:d,solids:se,veil:q,ink:ve,done:u,fired:!1}}const pe=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;function de(u){const t=U;if(!t)return;const h=(performance.now()-t.t0)/1e3/t.dur;for(let d=0;d<t.n;d++){const c=pe(Math.min(1,Math.max(0,(h-t.delay[d])/.5))),n=d*3;t.pos[n]=t.pts[n]+(t.tgt[n]-t.pts[n])*c,t.pos[n+1]=t.pts[n+1]+(t.tgt[n+1]-t.pts[n+1])*c+Math.sin(c*Math.PI)*18,t.pos[n+2]=t.pts[n+2]+(t.tgt[n+2]-t.pts[n+2])*c;const C=Math.min(1,c*1.2);t.colours[n]=t.cols[n]+(t.ink.r-t.cols[n])*C,t.colours[n+1]=t.cols[n+1]+(t.ink.g-t.cols[n+1])*C,t.colours[n+2]=t.cols[n+2]+(t.ink.b-t.cols[n+2])*C}t.geo.attributes.position.needsUpdate=!0,t.geo.attributes.color.needsUpdate=!0;for(const[d,c]of t.solids)h>c+.05&&(d.visible=!1);if(!g){const d=Math.min(1,h/.6);l.fog.color.lerp(t.paper,d*.25),l.fog.near=t.fog0.near*(1-d)+1,l.fog.far=t.fog0.far*(1-d)+2}h>.86&&t.veil.classList.add("on"),h>1.08&&!t.fired&&(t.fired=!0,t.done())}return addEventListener("pageshow",u=>{u.persisted&&U&&location.reload()}),{night:g,morphTo:ce,update(u){Y(u),de()},render(){return x?(x.passes[0].camera=i,x.render(),!0):!1},resize(u,t){x?.setSize(u,t)}}}export{it as createNext,tt as mountHero};
