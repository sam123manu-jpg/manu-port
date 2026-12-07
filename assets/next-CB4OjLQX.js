import{M as Le,ab as Ne,ac as ve,ad as fe,ae as F,af as q,T as w,ag as N,ah as I,ai as Ie,U as Oe,aj as _,V as M,ak as be,E as Ve,al as Qe,am as Ge,an as He,ao as je,ap as We,aq as Xe,A as qe,ar as Ke,as as $e,at as ce,S as Ye,au as Je,av as pe,aw as Ze,ax as et,ay as tt}from"./city-Dym56hFT.js";const ye={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class U{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const it=new Ne(-1,1,1,-1,0,1);class st extends ve{constructor(){super(),this.setAttribute("position",new fe([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new fe([0,2,0,0,2,0],2))}}const at=new st;class Z{constructor(e){this._mesh=new Le(at,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,it)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class J extends U{constructor(e,i){super(),this.textureID=i!==void 0?i:"tDiffuse",e instanceof F?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=q.clone(e.uniforms),this.material=new F({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new Z(this.material)}render(e,i,a){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=a.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class de extends U{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,a){const r=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let n,m;this.inverse?(n=0,m=1):(n=1,m=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),s.buffers.stencil.setFunc(r.ALWAYS,n,4294967295),s.buffers.stencil.setClear(m),s.buffers.stencil.setLocked(!0),e.setRenderTarget(a),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(r.EQUAL,1,4294967295),s.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),s.buffers.stencil.setLocked(!0)}}class rt extends U{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class me{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const a=e.getSize(new w);this._width=a.width,this._height=a.height,i=new N(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:I}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new J(ye),this.copyPass.material.blending=Ie,this.clock=new Oe}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const i=this.renderer.getRenderTarget();let a=!1;for(let r=0,s=this.passes.length;r<s;r++){const n=this.passes[r];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),n.render(this.renderer,this.writeBuffer,this.readBuffer,e,a),n.needsSwap){if(a){const m=this.renderer.getContext(),g=this.renderer.state.buffers.stencil;g.setFunc(m.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),g.setFunc(m.EQUAL,1,4294967295)}this.swapBuffers()}de!==void 0&&(n instanceof de?a=!0:n instanceof rt&&(a=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new w);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const a=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(a,r),this.renderTarget2.setSize(a,r);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(a,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class ge extends U{constructor(e,i,a=null,r=null,s=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=a,this.clearColor=r,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new _}render(e,i,a){const r=e.autoClear;e.autoClear=!1;let s,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:a),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),e.autoClear=r}}const ot={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new _(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class D extends U{constructor(e,i,a,r){super(),this.strength=i!==void 0?i:1,this.radius=a,this.threshold=r,this.resolution=e!==void 0?new w(e.x,e.y):new w(256,256),this.clearColor=new _(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);this.renderTargetBright=new N(s,n,{type:I}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let b=0;b<this.nMips;b++){const v=new N(s,n,{type:I});v.texture.name="UnrealBloomPass.h"+b,v.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(v);const p=new N(s,n,{type:I});p.texture.name="UnrealBloomPass.v"+b,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),s=Math.round(s/2),n=Math.round(n/2)}const m=ot;this.highPassUniforms=q.clone(m.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new F({uniforms:this.highPassUniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader}),this.separableBlurMaterials=[];const g=[3,5,7,9,11];s=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);for(let b=0;b<this.nMips;b++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(g[b])),this.separableBlurMaterials[b].uniforms.invSize.value=new w(1/s,1/n),s=Math.round(s/2),n=Math.round(n/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;const B=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=B,this.bloomTintColors=[new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const P=ye;this.copyUniforms=q.clone(P.uniforms),this.blendMaterial=new F({uniforms:this.copyUniforms,vertexShader:P.vertexShader,fragmentShader:P.fragmentShader,blending:be,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new _,this.oldClearAlpha=1,this.basic=new Ve,this.fsQuad=new Z(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,i){let a=Math.round(e/2),r=Math.round(i/2);this.renderTargetBright.setSize(a,r);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(a,r),this.renderTargetsVertical[s].setSize(a,r),this.separableBlurMaterials[s].uniforms.invSize.value=new w(1/a,1/r),a=Math.round(a/2),r=Math.round(r/2)}render(e,i,a,r,s){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const n=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=a.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=a.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let m=this.renderTargetBright;for(let g=0;g<this.nMips;g++)this.fsQuad.material=this.separableBlurMaterials[g],this.separableBlurMaterials[g].uniforms.colorTexture.value=m.texture,this.separableBlurMaterials[g].uniforms.direction.value=D.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[g]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[g].uniforms.colorTexture.value=this.renderTargetsHorizontal[g].texture,this.separableBlurMaterials[g].uniforms.direction.value=D.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[g]),e.clear(),this.fsQuad.render(e),m=this.renderTargetsVertical[g];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(a),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=n}getSeperableBlurMaterial(e){const i=[];for(let a=0;a<e;a++)i.push(.39894*Math.exp(-.5*a*a/(e*e))/e);return new F({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new w(.5,.5)},direction:{value:new w(.5,.5)},gaussianCoefficients:{value:i}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(e){return new F({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}D.BlurDirectionX=new w(1,0);D.BlurDirectionY=new w(0,1);const nt={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class xe extends U{constructor(){super();const e=nt;this.uniforms=q.clone(e.uniforms),this.material=new Qe({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new Z(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,a){this.uniforms.tDiffuse.value=a.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Ge.getTransfer(this._outputColorSpace)===He&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===je?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===We?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Xe?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===qe?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Ke?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===$e&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const lt=`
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
`;let S=null;const X={};function ut(h){document.documentElement.classList.add("next"),document.head.append(Object.assign(document.createElement("style"),{textContent:lt})),document.body.classList.add("title-mode"),S=document.createElement("section"),S.id="hx",S.setAttribute("aria-label","Introduction");const i=h?.headline||["Ten years.","Five islands.","One climb."],a={almedia:"Almedia"}[(new URLSearchParams(location.search).get("for")||"").toLowerCase()],r=n=>String(n).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]);S.innerHTML=`<div class="sh"></div><div class="wrap">
    <p class="k">${r(h?.name||"Manu Pratap Singh")} · Product, AI strategy</p>
    <h1>${i.map((n,m)=>`<span style="--i:${m}">${r(n)}</span>`).join("<br>")}</h1>
    <div class="row">
      <p class="lede">From an engineering degree in India to leading AI strategy at an Indian CRM company, while finishing an MBA in Lisbon.</p>
      <div class="go">
        <button class="cta" type="button" data-hx="play"><i aria-hidden="true">▶</i>${a?`See my next stop: ${r(a)}`:"Play my story"}</button>
        <div class="more"><button type="button" data-hx="start">Walk it island by island</button><button type="button" data-hx="explore">Explore freely</button></div>
        <span class="avail">${r(h?.available||"Available full-time from mid-December 2026")}</span>
      </div>
    </div></div>`,document.body.append(S);const s=S.querySelector("[data-hx=play]");s.addEventListener("click",()=>X.onPlay?.()),s.addEventListener("pointerenter",()=>document.querySelector(".pi-btn")?.dispatchEvent(new PointerEvent("pointerenter")),{once:!0}),S.querySelector("[data-hx=start]").addEventListener("click",()=>X.onStart?.()),S.querySelector("[data-hx=explore]").addEventListener("click",()=>X.onExplore?.())}function ft({scene:h,renderer:e,camera:i,hemi:a,sun:r,isPhone:s,onPlay:n,onStart:m,onExplore:g}){const B=document.documentElement;Object.assign(X,{onPlay:n,onStart:m,onExplore:g});const P=new URLSearchParams(location.search),b=new Date().getHours(),v=P.has("night")?P.get("night")!=="0":b>=19||b<6;let p=null,ee=null;const T={fog:new _("#0c1628"),hemiSky:new _("#7d93d8"),hemiGround:new _("#1a2440"),hemiI:1.7,sun:new _("#b8c8ff"),sunI:1.4,exposure:1.1};if(v){B.classList.add("night");const l=s()?18:14;if(h.traverse(t=>{if(!(!t.isMesh||!t.material))for(const f of[].concat(t.material))f.emissive&&f.emissive.getHex()!==0&&!f.userData.nightLit&&(f.userData.nightLit=!0,f.emissiveIntensity=Math.min(2.6,(f.emissiveIntensity||1)*l))}),h.traverse(t=>{t.isMesh&&t.geometry?.parameters?.width===6e3&&(t.material.color.set("#12304a"),t.material.roughness=.16,t.material.metalness=.45)}),!s()&&!P.has("nobloom")){const t=e.getSize(new w);p=new me(e),p.setPixelRatio(Math.min(e.getPixelRatio(),1.5));const f=new ge(h,i);ee=new D(t,.85,.5,.72),p.addPass(f),p.addPass(ee),p.addPass(new xe);const u=document.createElement("canvas");u.width=2,u.height=256;const c=u.getContext("2d"),o=c.createLinearGradient(0,0,0,256);o.addColorStop(0,"#050a15"),o.addColorStop(.62,"#0f1d35"),o.addColorStop(1,"#1a2e4f"),c.fillStyle=o,c.fillRect(0,0,2,256);const y=new ce(u);y.colorSpace=Ye,h.background=y}}const Me=()=>B.classList.contains("rock");function te(l){if(!v||Me())return;const t=Math.min(1,l*3);h.fog.color.lerp(T.fog,t),a.color.lerp(T.hemiSky,t),a.groundColor.lerp(T.hemiGround,t),a.intensity+=(T.hemiI-a.intensity)*t,r.color.lerp(T.sun,t),r.intensity+=(T.sunI-r.intensity)*t,e.toneMappingExposure+=(T.exposure-e.toneMappingExposure)*t}v&&s()&&(T.hemiI=2.3,T.sunI=1.8,T.exposure=1.28),v&&te(1);let O=null;function we(){const l=[],t=[],f=new M,u=s()?18:34;return h.traverse(c=>{if(!c.isMesh||!c.visible||!c.geometry?.attributes?.position||c.geometry.parameters?.width===6e3)return;const o=[].concat(c.material)[0];if(!o||o.transparent||!o.color)return;const y=c.geometry.attributes.position,V=Math.max(1,Math.floor(y.count/u));c.updateWorldMatrix(!0,!1);for(let A=0;A<y.count;A+=V)f.fromBufferAttribute(y,A).applyMatrix4(c.matrixWorld),!(f.y<-.5)&&(l.push(f.x,f.y,f.z),t.push(o.color.r,o.color.g,o.color.b))}),{pts:new Float32Array(l),cols:new Float32Array(t)}}function Te(l){if(O)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return l();const{pts:t,cols:f}=we(),u=t.length/3;i.updateMatrixWorld();const c=i.getWorldDirection(new M),o=new M().crossVectors(c,i.up).normalize(),y=new M().crossVectors(o,c).normalize(),V=90,A=Math.tan(Je.degToRad(i.fov/2))*V,Ae=Math.min(A*i.aspect*1.5,A*1.25),re=A*1.6,Re=i.position.clone().addScaledVector(c,V),k=[];k.push([.88,.5,2.2]);let L=.7;for(let d=0;d<3;d++){k.push([L,.28,1.4]),L-=.09;for(let R=0;R<4;R++)k.push([L,.6+(R*37+d*11)%40/100,.9]),L-=.065;L-=.05}const oe=new Float32Array(u*3),ne=new Float32Array(u);let E=1/0,Q=-1/0;for(let d=0;d<u;d++)E=Math.min(E,t[d*3]),Q=Math.max(Q,t[d*3]);const G=new M;for(let d=0;d<u;d++){const[R,Ue,Be]=k[d%k.length],ze=(Math.random()*Ue-.5)*Ae,ke=R*re-re*.4+(Math.random()-.5)*Be;G.copy(Re).addScaledVector(o,ze).addScaledVector(y,ke),oe.set([G.x,G.y,G.z],d*3),ne[d]=(t[d*3]-E)/Math.max(1,Q-E)*.45+Math.random()*.12}const H=new ve,le=new Float32Array(t);H.setAttribute("position",new pe(le,3));const he=new Float32Array(f.length);H.setAttribute("color",new pe(he,3));const j=document.createElement("canvas");j.width=j.height=32;const K=j.getContext("2d"),W=K.createRadialGradient(16,16,0,16,16,16);W.addColorStop(0,"rgba(255,255,255,1)"),W.addColorStop(.4,"rgba(255,255,255,.5)"),W.addColorStop(1,"rgba(255,255,255,0)"),K.fillStyle=W,K.fillRect(0,0,32,32);const Ee=new Ze({size:s()?1.3:1.1,vertexColors:!0,map:new ce(j),transparent:!0,depthWrite:!1,depthTest:!1,blending:v?be:et,sizeAttenuation:!0,fog:!1}),$=new tt(H,Ee);$.frustumCulled=!1,$.renderOrder=50,h.add($);const ue=[];h.traverse(d=>{if(d.isMesh&&d.visible&&d.geometry?.parameters?.width!==6e3){const R=d.getWorldPosition(new M);ue.push([d,(R.x-E)/Math.max(1,Q-E)*.45+.12])}});const Y=document.createElement("div");Y.id="cvmorph",document.body.append(Y),S&&(S.style.opacity="0"),B.classList.add("cv-morph");const Fe=new _(v?"#ffffff":"#1d1d1f"),De={near:h.fog.near,far:h.fog.far};v||(h.background=h.fog.color),O={fog0:De,paper:new _("#f8f4ee"),t0:performance.now(),dur:1.9,pts:t,tgt:oe,delay:ne,pos:le,cols:f,colours:he,geo:H,n:u,solids:ue,veil:Y,ink:Fe,done:l,fired:!1}}const Ce=l=>l<.5?4*l*l*l:1-Math.pow(-2*l+2,3)/2;function Se(l){const t=O;if(!t)return;const f=(performance.now()-t.t0)/1e3/t.dur;for(let u=0;u<t.n;u++){const c=Ce(Math.min(1,Math.max(0,(f-t.delay[u])/.5))),o=u*3;t.pos[o]=t.pts[o]+(t.tgt[o]-t.pts[o])*c,t.pos[o+1]=t.pts[o+1]+(t.tgt[o+1]-t.pts[o+1])*c+Math.sin(c*Math.PI)*18,t.pos[o+2]=t.pts[o+2]+(t.tgt[o+2]-t.pts[o+2])*c;const y=Math.min(1,c*1.2);t.colours[o]=t.cols[o]+(t.ink.r-t.cols[o])*y,t.colours[o+1]=t.cols[o+1]+(t.ink.g-t.cols[o+1])*y,t.colours[o+2]=t.cols[o+2]+(t.ink.b-t.cols[o+2])*y}t.geo.attributes.position.needsUpdate=!0,t.geo.attributes.color.needsUpdate=!0;for(const[u,c]of t.solids)f>c+.05&&(u.visible=!1);if(!v){const u=Math.min(1,f/.6);h.fog.color.lerp(t.paper,u*.25),h.fog.near=t.fog0.near*(1-u)+1,h.fog.far=t.fog0.far*(1-u)+2}f>.86&&t.veil.classList.add("on"),f>1.08&&!t.fired&&(t.fired=!0,t.done())}addEventListener("pageshow",l=>{l.persisted&&O&&location.reload()});const ie={uniforms:{tDiffuse:{value:null},uT:{value:0},uAsp:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float uT, uAsp; varying vec2 vUv;
      void main(){ vec2 p = vUv - .5; p.x *= uAsp; float d = length(p); float r = uT * 1.25; float w = exp(-pow((d - r) * 9., 2.)) * (1. - uT);
        vec2 off = normalize(p + 1e-5) * w * .028; off.x /= uAsp; gl_FragColor = texture2D(tDiffuse, vUv - off); }`};let x=null,C=-1;const se=matchMedia("(prefers-reduced-motion: reduce)").matches;function _e(){if(!se){if(!x){const l=new N(1,1,{type:I,samples:4});x=new me(e,l),x.setPixelRatio(Math.min(e.getPixelRatio(),1.5));const t=e.getSize(new w);x.setSize(t.x,t.y),x.addPass(new ge(h,i)),x.pass=new J(ie),x.addPass(x.pass),x.addPass(new xe)}C=0}}const ae=new M().copy(i.position);let z=0;function Pe(l){if(se||l<=0)return;const t=i.position.distanceTo(ae)/l;ae.copy(i.position);const f=Math.min(3.5,Math.max(0,(t-60)*.012)),u=i.fov-z;z+=(f-z)*Math.min(1,l*3),Math.abs(i.fov-(u+z))>1e-4&&(i.fov=u+z,i.updateProjectionMatrix())}return{night:v,morphTo:Te,ripple:_e,update(l){te(l),Se(),Pe(l),C>=0&&(C+=l/.9,C>1&&(C=-1))},render(){return C>=0&&x&&!p?(x.passes[0].camera=i,x.pass.uniforms.uT.value=C,x.pass.uniforms.uAsp.value=i.aspect,x.render(),!0):p?(p.passes[0].camera=i,C>=0&&(p.ripPass||(p.ripPass=new J(ie),p.insertPass(p.ripPass,2))),p.ripPass&&(p.ripPass.enabled=C>=0,p.ripPass.uniforms.uT.value=Math.max(0,C),p.ripPass.uniforms.uAsp.value=i.aspect),p.render(),!0):!1},resize(l,t){p?.setSize(l,t),x?.setSize(l,t)}}}export{ft as createNext,ut as mountHero};
