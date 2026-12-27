import { a as Texture, c as createResourceIdentity, i as Device, l as VGPUError$1, n as bindGroupLayoutMetadata, o as Buffer, r as bindGroupMetadataFor, s as DestroySignal, t as attachBindGroupLayoutMetadata, u as validateRequiredFeatures } from "./vgpu__core+vgpu__wgsl.mjs";
import { t as reflectSource } from "./vgpu__wgsl.mjs";
// node_modules/vgpu/dist/errors.js
var VGPUError = class extends VGPUError$1 {};
function storageStageLimitError(label, stage, entryPoint, count, limit, bindings) {
	const title = stage === "vertex" ? "Vertex" : "Fragment";
	const suffix = stage === "vertex" ? "VERTEX" : "FRAGMENT";
	const limitName = `maxStorageBuffersIn${title}Stage`;
	return new VGPUError({
		code: `VGPU-LIMIT-STORAGE-${suffix}`,
		message: `${title} entry '${entryPoint}' in '${label}' uses ${count} storage buffer(s), but device limit ${limitName} is ${limit}.`,
		fix: stage === "vertex" ? `Request init({ requiredLimits: { ${limitName}: ${count} } }) if the adapter supports it, or move vertex data to geometry(gpu, ...) vertex streams.` : `Request init({ requiredLimits: { ${limitName}: ${count} } }) if the adapter supports it, or reduce fragment storage buffers.`,
		where: `${label}.pipelineLayout`,
		detail: {
			stage,
			entryPoint,
			count,
			limit,
			bindings: bindings.map(({ name, group, binding }) => ({
				name,
				group,
				binding
			}))
		}
	});
}
function textureFilterabilityError(label, binding, format, resourceName, sampler) {
	return new VGPUError({
		code: "VGPU-SET-TEXTURE-FILTERABILITY",
		message: `${resourceName} (${format}) cannot satisfy filtering texture '${binding.name}' @group(${binding.group}) @binding(${binding.binding}).`,
		fix: "Use a filterable format; request float32-filterable for rgba32float when supported; or use textureLoad without a sampler.",
		where: `${label}.set`,
		detail: {
			format,
			group: binding.group,
			binding: binding.binding,
			bindingName: binding.name,
			resourceName,
			samplerName: sampler?.name,
			samplerGroup: sampler?.group,
			samplerBinding: sampler?.binding
		}
	});
}
function neverSetError(drawLabel, binding) {
	const fix = missingBindingFix(drawLabel, binding);
	return new VGPUError({
		code: "VGPU-R1-BINDING-NEVER-SET",
		message: `Unset \`${binding.name}\` @group(${binding.group}) @binding(${binding.binding}) in '${drawLabel}'. Fix: ${fix}; or ${drawLabel}.group(${binding.group}, bindGroup).`,
		where: `${drawLabel}.draw`
	});
}
function ownershipFlipError(name, previous) {
	return new VGPUError({
		code: "VGPU-R1-OWNERSHIP-FLIP",
		message: `\`${name}\` is ${previous === "lib" ? "lib-owned by its first JS set()" : "user-owned by its first resource set()"}; ownership cannot change. ${previous === "lib" ? `Fix: pass a resource from the start: wave.set({ ${name}: new Uniform(gpu.device, { size: 4 }) }).` : `Fix: pass JS values from the first set(): wave.set({ ${name}: jsValue }).`}`,
		where: "set"
	});
}
function claimedGroupSetError(label, group) {
	return new VGPUError({
		code: "VGPU-R4-GROUP-CLAIMED",
		message: `group ${group} of '${label}' is claimed; set() cannot update it.`,
		fix: `Call set() first, or build from ${label}.layout(${group}); pass dynamic offsets to p.draw().`,
		where: `${label}.set`
	});
}
function claimedGroupIncompatibleError(label, group, reason, cause) {
	return new VGPUError({
		code: "VGPU-R4-GROUP-INCOMPATIBLE",
		message: `claimed group ${group} in '${label}' is incompatible: ${reason}.`,
		fix: `Build from ${label}.layout(${group}, { dynamicOffsets? }) then call ${label}.group(${group}, bindGroup).`,
		where: `${label}.group`,
		cause
	});
}
function claimedGroupNativeValidationError(label, group, cause) {
	return new VGPUError({
		code: "VGPU-R4-GROUP-VALIDATION",
		message: `WebGPU rejected claimed group ${group} in '${label}'.`,
		fix: `Build from ${label}.layout(${group}); pass offsets via p.draw(draw, { offsets: { ${group}: [...] } }).`,
		where: `${label}.draw`,
		cause,
		detail: {
			drawLabel: label,
			group
		}
	});
}
function blendInvalidError(label, value) {
	return new VGPUError({
		code: "VGPU-BLEND-INVALID",
		message: `Invalid blend '${String(value)}' in '${label}'.`,
		fix: `Use "alpha", "additive", "premultiplied", or { color, alpha? } components.`,
		where: "draw"
	});
}
function blendConstantInvalidError(label, reason) {
	return new VGPUError({
		code: "VGPU-BLEND-CONSTANT-INVALID",
		message: `Invalid blendConstant in '${label}': ${reason}`,
		fix: `Use [r, g, b, a] finite numbers with a blend whose color or alpha uses "constant"/"one-minus-constant"; omit it to keep the pass default (0, 0, 0, 0).`,
		where: "draw"
	});
}
function writeMaskInvalidError(label, preview) {
	return new VGPUError({
		code: "VGPU-WRITEMASK-INVALID",
		message: `Invalid writeMask ${preview} in '${label}'.`,
		fix: `Use an array of r/g/b/a; omit it for all channels.`,
		where: "draw"
	});
}
function colorsInvalidError(label, reason, where = "draw") {
	return new VGPUError({
		code: "VGPU-COLORS-INVALID",
		message: `Invalid colors in '${label}': ${reason}`,
		fix: `Use one { blend?, writeMask? } or null entry per color attachment of the target, aligned by index; omit colors to apply the top-level blend/writeMask to every attachment.`,
		where
	});
}
function cullInvalidError(label, value) {
	return new VGPUError({
		code: "VGPU-CULL-INVALID",
		message: `Invalid cull '${String(value)}' in '${label}'.`,
		fix: `Use "none", "front", or "back"; omit it for no culling.`,
		where: "draw"
	});
}
function frontFaceInvalidError(label, value) {
	return new VGPUError({
		code: "VGPU-FRONTFACE-INVALID",
		message: `Invalid frontFace '${String(value)}' in '${label}'.`,
		fix: `Use "ccw" or "cw"; omit it for counter-clockwise.`,
		where: "draw"
	});
}
function unclippedDepthInvalidError(label, reason) {
	return new VGPUError({
		code: "VGPU-UNCLIPPED-DEPTH-INVALID",
		message: `Invalid unclippedDepth in '${label}': ${reason}`,
		fix: `Use a boolean. unclippedDepth: true needs the "depth-clip-control" device feature — request it with init({ requiredFeatures: ["depth-clip-control"] }) on an adapter that supports it. Omit the option to keep depth clipping.`,
		where: "draw"
	});
}
function depthInvalidError(label, reason) {
	return new VGPUError({
		code: "VGPU-DEPTH-INVALID",
		message: `Invalid depth in '${label}': ${reason}`,
		fix: `Use false or { write?, compare?, bias?, biasSlopeScale?, biasClamp? }; omit it for { write: true, compare: "less-equal" }.`,
		where: "draw"
	});
}
function stencilInvalidError(label, reason, where = "draw") {
	return new VGPUError({
		code: "VGPU-STENCIL-INVALID",
		message: `Invalid stencil in '${label}': ${reason}`,
		fix: `Use { front?, back?, readMask?, writeMask?, ref? } with GPUCompareFunction/GPUStencilOperation faces and u32 masks, against a target whose depth format has a stencil aspect (depth: "depth24plus-stencil8"); omit it for WebGPU's pass-through defaults.`,
		where
	});
}
function multisampleInvalidError(label, reason, where = "draw") {
	return new VGPUError({
		code: "VGPU-MULTISAMPLE-INVALID",
		message: `Invalid multisample in '${label}': ${reason}`,
		fix: `Use { alphaToCoverage?, mask? }: alphaToCoverage needs a target created with msaa: true, and mask must be an integer in [0, 0xFFFFFFFF] (bits above the target's sampleCount are ignored). Omit multisample for full-coverage defaults.`,
		where
	});
}
function constantsInvalidError(label, reason, where = "draw") {
	return new VGPUError({
		code: "VGPU-CONSTANTS-INVALID",
		message: `Invalid constants in '${label}': ${reason}`,
		fix: `Key WGSL \`override\` constants by name, or by the decimal string of N when the declaration has @id(N); values are finite numbers or booleans, converted to the override's WGSL type (bool/i32/u32/f32/f16). Every override without a default value must be provided. Omit constants to keep the WGSL defaults.`,
		where
	});
}
function entryInvalidError(label, reason, where = "draw") {
	return new VGPUError({
		code: "VGPU-ENTRY-INVALID",
		message: `Invalid entry in '${label}': ${reason}`,
		fix: `Name an entry point declared in the shader with the matching stage — { vertex?, fragment? } strings for draw, one @compute name string for compute. Omit entry (or a field) to use the first entry point of that stage.`,
		where
	});
}
function indirectInvalidError(label, reason, where) {
	return new VGPUError({
		code: "VGPU-INDIRECT-INVALID",
		message: `Invalid indirect in '${label}': ${reason}`,
		fix: `Pass a storage buffer created with storage(gpu, bytes, { indirect: true }) — bare, or as { buffer, offset? } with a 4-aligned byte offset — sized so the GPU-read arguments fit: 16 bytes for drawIndirect, 20 for drawIndexedIndirect, 12 for dispatchWorkgroupsIndirect. Omit indirect to use CPU-side counts.`,
		where
	});
}
function passPreserveMsaaError() {
	return new VGPUError({
		code: "VGPU-PASS-PRESERVE-MSAA",
		message: "clear:false cannot preserve MSAA; use a non-MSAA target.",
		fix: "Use non-MSAA for accumulation.",
		where: "Frame.pass"
	});
}
function passClearDepthInvalidError(value, reason = "expected a number in [0, 1].", fix = `Use 1 (default), or 0 with depth: { compare: "greater" } for reversed-Z.`) {
	return new VGPUError({
		code: "VGPU-PASS-CLEARDEPTH-INVALID",
		message: `clearDepth received ${String(value)}; ${reason}`,
		fix,
		where: "Frame.pass"
	});
}
function passViewportInvalidError(reason) {
	return new VGPUError({
		code: "VGPU-PASS-VIEWPORT-INVALID",
		message: `Invalid viewport: ${reason}`,
		fix: `Use { x?, y?, width, height, minDepth?, maxDepth? } finite numbers within device limits; omit it for the full target.`,
		where: "Frame.pass"
	});
}
function passScissorInvalidError(reason) {
	return new VGPUError({
		code: "VGPU-PASS-SCISSOR-INVALID",
		message: `Invalid scissor: ${reason}`,
		fix: `Use [x, y, width, height] non-negative integers with x + width and y + height within the target's current pixel size; omit it for the full target.`,
		where: "Frame.pass"
	});
}
function passPreserveClearDepthError() {
	return new VGPUError({
		code: "VGPU-PASS-PRESERVE-CLEARDEPTH",
		message: "clear:false preserves depth; clearDepth cannot apply.",
		fix: "Remove clearDepth, or let the pass clear.",
		where: "Frame.pass"
	});
}
function passClearStencilInvalidError(reason) {
	return new VGPUError({
		code: "VGPU-PASS-CLEARSTENCIL-INVALID",
		message: `clearStencil ${reason}`,
		fix: `Use an integer in [0, 0xFFFFFFFF] on a target whose depth format has a stencil aspect, e.g. depth: "depth24plus-stencil8"; the value is masked to the stencil aspect's bit width.`,
		where: "Frame.pass"
	});
}
function passPreserveClearStencilError() {
	return new VGPUError({
		code: "VGPU-PASS-PRESERVE-CLEARSTENCIL",
		message: "clear:false preserves stencil; clearStencil cannot apply.",
		fix: "Remove clearStencil, or let the pass clear.",
		where: "Frame.pass"
	});
}
function passDepthReadOnlyError(reason, fix, where = "Frame.pass") {
	return new VGPUError({
		code: "VGPU-PASS-DEPTH-READONLY",
		message: `depthReadOnly ${reason}`,
		fix,
		where
	});
}
function passDepthReadOnlyMsaaError() {
	return new VGPUError({
		code: "VGPU-PASS-DEPTH-READONLY-MSAA",
		message: "depthReadOnly cannot read an MSAA target's depth: multisampled depth is stored with storeOp \"discard\", so a read-only pass tests against discarded contents.",
		fix: "Use a non-MSAA target for read-only depth, or drop depthReadOnly and let the pass own its depth.",
		where: "Frame.pass"
	});
}
function timerInvalidError(reason, fix, where = "timer") {
	return new VGPUError({
		code: "VGPU-TIMER-INVALID",
		message: `Invalid timer use: ${reason}`,
		fix,
		where
	});
}
function visibilityInvalidError(reason, fix, where = "visibility") {
	return new VGPUError({
		code: "VGPU-VIS-INVALID",
		message: `Invalid visibility use: ${reason}`,
		fix,
		where
	});
}
function queryNoVisibilityError() {
	return new VGPUError({
		code: "VGPU-QUERY-NO-VISIBILITY",
		message: "occlusion() needs the pass to be opened with a visibility instance; the render pass has no occlusionQuerySet to write into.",
		fix: "Open the pass with f.pass({ target, visibility: vis }, ...) using the visibility(gpu) instance that created the query handle.",
		where: "FramePass.occlusion"
	});
}
function queryNestedError() {
	return new VGPUError({
		code: "VGPU-QUERY-NESTED",
		message: "occlusion() cannot nest inside an active occlusion() body; WebGPU allows one active occlusion query per pass at a time.",
		fix: "Encode each occlusion scope sequentially: p.occlusion(a, ...); p.occlusion(b, ...).",
		where: "FramePass.occlusion"
	});
}
function targetRequiredError(where = "Frame.pass") {
	return new VGPUError({
		code: "VGPU-TARGET-REQUIRED",
		message: "Target required. Fix: pass surface(gpu, canvas) or target(gpu, { size }) as { target }.",
		where
	});
}
function meshError(code, where, message, fix) {
	return new VGPUError({
		code,
		message: `${code}: ${message}`,
		fix,
		where
	});
}
function meshRangeInvalidError(where, message) {
	return meshError("VGPU-MESH-RANGE-INVALID", where, message, "Use index ranges for indexed geometries, vertex ranges otherwise, within geometry counts.");
}
function pipelineLayoutGapError(group) {
	return new VGPUError({
		code: "VGPU-PIPELINE-LAYOUT-GAP",
		message: `Pipeline bind group ${group} is missing.`,
		fix: "Use consecutive @group() indices starting at 0.",
		where: "pipeline layout"
	});
}
function compileFailedError(where, cause, signature) {
	return new VGPUError({
		code: "VGPU-COMPILE-FAILED",
		message: "WebGPU pipeline compilation failed.",
		fix: "Check WGSL, vertex layouts, and target signature.",
		where,
		cause,
		detail: signature ? { signature } : void 0
	});
}
function compileDisposedError(where) {
	return new VGPUError({
		code: "VGPU-COMPILE-DISPOSED",
		message: "GPU disposed during pipeline compilation.",
		where
	});
}
function compileSignatureInvalidError(where, reason) {
	return new VGPUError({
		code: "VGPU-COMPILE-SIGNATURE-INVALID",
		message: `Invalid TargetSignature: ${reason}`,
		fix: "Pass { colors, depth?, sampleCount?:1|4 } or a Target.",
		where
	});
}
function targetStencilOnlyDepthError(format) {
	return new VGPUError({
		code: "VGPU-TARGET-DEPTH-STENCIL-ONLY",
		message: `depth received '${format}'; stencil-only depth targets are not supported yet.`,
		fix: `Use a format with a depth aspect such as "depth24plus" or "depth24plus-stencil8".`,
		where: "target"
	});
}
function targetSizeRequiredError() {
	return new VGPUError({
		code: "VGPU-TARGET-SIZE-REQUIRED",
		message: "Target size required. Fix: target(gpu, { size: [w,h] }); update surface-derived targets in onResize.",
		where: "target"
	});
}
function surfaceNotInFrameError(where) {
	return new VGPUError({
		code: "VGPU-SURFACE-NOT-IN-FRAME",
		message: "Surface targets are only available inside frame(gpu).",
		fix: "surface passes must run inside frame(gpu, ...); precompile against an offscreen target(gpu, ...) instead",
		where
	});
}
function surfaceContextError() {
	return new VGPUError({
		code: "VGPU-SURFACE-CONTEXT",
		message: "Canvas WebGPU context failed. Fix: check navigator.gpu and remove any existing 2d/webgl context.",
		where: "surface"
	});
}
function surfaceDuplicateError(label) {
	return new VGPUError({
		code: "VGPU-SURFACE-DUPLICATE",
		message: `Canvas already has surface${label ? ` '${label}'` : ""}. Fix: reuse or dispose it.`,
		where: "surface"
	});
}
function surfaceDisposedError(label) {
	return new VGPUError({
		code: "VGPU-SURFACE-DISPOSED",
		message: `Surface '${label ?? "surface"}' is disposed. Fix: call surface(gpu, canvas).`,
		where: "surface"
	});
}
function surfaceAutoResizeUnsupportedError() {
	return new VGPUError({
		code: "VGPU-SURFACE-AUTORESIZE-UNSUPPORTED",
		message: "autoResize needs clientWidth. Fix: call surface.resize([w,h]) for OffscreenCanvas; onResize still fires.",
		where: "surface"
	});
}
function surfaceResizeReentrantError(label) {
	return new VGPUError({
		code: "VGPU-SURFACE-RESIZE-REENTRANT",
		message: `Cannot resize this surface${label ? ` '${label}'` : ""} in onResize. Fix: resize derived targets only.`,
		where: "surface.resize"
	});
}
function clearColorInvalidError(where) {
	return new VGPUError({
		code: "VGPU-CLEAR-COLOR-INVALID",
		message: `Invalid ${where}: expected four finite numbers.`,
		fix: "Assign [r, g, b, a] or a GPUColor object ({ r, g, b, a }).",
		where
	});
}
function frameReentrantError() {
	return new VGPUError({
		code: "VGPU-FRAME-REENTRANT",
		message: "Nested frame(gpu) is invalid. Fix: queue work for the next frame.",
		where: "frame"
	});
}
/** Using a frame that `cancel()` closed: its encoder was dropped, so anything encoded into it would never run. */
function frameCanceledError(where) {
	return new VGPUError({
		code: "VGPU-FRAME-CANCELED",
		message: "the frame was canceled; its command encoder was dropped and nothing more can be encoded or submitted on it.",
		fix: "Open a new frame(gpu) for further work; cancel() is the last operation on a frame.",
		where
	});
}
/** cancel() from inside an active pass would release resources still referenced by its descriptor. */
function framePassActiveError(where) {
	return new VGPUError({
		code: "VGPU-FRAME-PASS-ACTIVE",
		message: "the frame cannot be canceled while a pass callback is active.",
		fix: "Return from the frame.pass(...) callback first, then call frame.cancel(); this keeps pass descriptor resources alive until the pass is closed.",
		where
	});
}
/** cancel() after submit(): the command buffer is already on the queue, so there is nothing left to release. */
function frameAlreadySubmittedError(where) {
	return new VGPUError({
		code: "VGPU-FRAME-SUBMITTED",
		message: "the frame was already submitted; submitted GPU work cannot be canceled.",
		fix: "Call cancel() only on a frame you decided not to submit; the frame you did submit needs no cleanup.",
		where
	});
}
function incompatibleResourceError(binding, expected, fix) {
	return new VGPUError({
		code: "VGPU-R1-BINDING-INCOMPATIBLE-RESOURCE",
		message: `binding \`${binding.name}\` @group(${binding.group}) @binding(${binding.binding}) needs ${expected}.`,
		fix,
		where: "set"
	});
}
function unsupportedError(where, message, fix) {
	return new VGPUError({
		code: "VGPU-RING1-UNSUPPORTED",
		message,
		fix,
		where
	});
}
function malformedShaderSourceError(input) {
	if (hasVersion(input) && input.version !== 1) return new VGPUError({
		code: "VGPU-SHADER-SOURCE-INVALID",
		message: `VGPU-SHADER-SOURCE-INVALID: unsupported ShaderSource v${String(input.version)}; expected v1. Fix: update vgpu or regenerate it.`,
		where: "shader source"
	});
	return new VGPUError({
		code: "VGPU-SHADER-SOURCE-INVALID",
		message: `VGPU-SHADER-SOURCE-INVALID: expected WGSL or { version, wgsl }, got ${previewShaderSource(input)}. Fix: configure @vgpu/wgsl loader-vite or loader-webpack.`,
		where: "shader source"
	});
}
function sharedUniformLayoutMismatchError(opts) {
	return new VGPUError({
		code: "VGPU-R1-SHARED-UNIFORMS-LAYOUT-MISMATCH",
		message: `Uniform '${opts.bindingName}' layout ${opts.adoptedLayout} from ${opts.adoptedSource} != ${opts.incomingLayout} from ${opts.incomingSource}. Fix: align structs or split uniforms.`,
		where: "uniforms"
	});
}
function hasVersion(input) {
	return typeof input === "object" && input !== null && "version" in input;
}
function previewShaderSource(input) {
	if (typeof input !== "object" || input === null) return typeof input;
	try {
		const json = JSON.stringify(input);
		return json.length > 80 ? `${json.slice(0, 77)}...` : json;
	} catch {
		return "object";
	}
}
function missingBindingFix(drawLabel, binding) {
	switch (binding.kind) {
		case "sampler": return `${drawLabel}.set({${binding.name}:sampler(gpu)})`;
		case "texture": return `${drawLabel}.set({${binding.name}:scene.color})`;
		case "buffer": return binding.addressSpace === "uniform" ? `${drawLabel}.set({${binding.name}:{ /* values */ }})` : `${drawLabel}.set({${binding.name}:buffer})`;
		default: return `${drawLabel}.set({${binding.name}:resource})`;
	}
}
// node_modules/vgpu/dist/kernel.js
/**
* Minimal `Gpu` core plus its private kernel.
*
* The kernel is the only shared, cross-feature runtime: device handle, error delivery,
* `settled()` bookkeeping, ownership/teardown ordering and a lazy service registry.
* It MUST NOT import a feature module (frame, draw, effect, surface, timer, geometry, ...):
* every service is registered by the feature that owns it, through a token + factory, so a
* program that never imports the feature never pays for it. See T202-06 negative metafile
* assertions and the `init-only` bundle budget.
*/
var PHASES = [
	"scheduler",
	"resource",
	"service"
];
function serviceToken(name) {
	return { name };
}
var kernels = /* @__PURE__ */ new WeakMap();
/** Internal accessor for the kernel of a `Gpu`. Throws for objects this library did not create. */
function kernelOf(gpu) {
	const kernel = kernels.get(gpu);
	if (!kernel) throw new VGPUError({
		code: "VGPU-GPU-FOREIGN",
		message: "This object was not created by init(); it has no vgpu kernel.",
		fix: "Pass the gpu returned by init() from vgpu, vgpu/node or vgpu/mock.",
		where: "gpu"
	});
	return kernel;
}
var KernelImpl = class {
	device;
	#services = /* @__PURE__ */ new Map();
	#owners = new Map(PHASES.map((phase) => [phase, /* @__PURE__ */ new Set()]));
	#errorListeners = /* @__PURE__ */ new Set();
	#pendingDeliveries = /* @__PURE__ */ new Set();
	#settledSources = /* @__PURE__ */ new Set();
	#disposed = false;
	constructor(device) {
		this.device = device;
	}
	get disposed() {
		return this.#disposed;
	}
	service(token, factory) {
		const existing = this.#services.get(token);
		if (existing !== void 0) return existing;
		const created = factory(this);
		this.#services.set(token, created);
		return created;
	}
	peekService(token) {
		return this.#services.get(token);
	}
	own(phase, disposer) {
		const set = this.#owners.get(phase);
		set.add(disposer);
		return () => {
			set.delete(disposer);
		};
	}
	addErrorListener(cb) {
		this.#errorListeners.add(cb);
		return () => {
			this.#errorListeners.delete(cb);
		};
	}
	reportError(error) {
		if (this.#disposed) return Promise.resolve();
		const delivery = Promise.resolve().then(() => {
			const listeners = [...this.#errorListeners];
			if (!listeners.length) {
				console.error(error);
				return;
			}
			for (const listener of listeners) try {
				listener(error);
			} catch (listenerError) {
				console.error(listenerError);
			}
		});
		return this.trackDelivery(delivery);
	}
	trackDelivery(promise) {
		const tracked = Promise.resolve(promise).then(() => void 0, (error) => {
			console.error(error);
		});
		this.#pendingDeliveries.add(tracked);
		tracked.finally(() => this.#pendingDeliveries.delete(tracked));
		return tracked;
	}
	registerSettledSource(source) {
		this.#settledSources.add(source);
		return () => {
			this.#settledSources.delete(source);
		};
	}
	async settled() {
		const snapshot = [...this.#pendingDeliveries, ...[...this.#settledSources].flatMap((source) => source())];
		await Promise.allSettled(snapshot);
	}
	dispose() {
		if (this.#disposed) return;
		this.#disposed = true;
		for (const phase of PHASES) {
			const set = this.#owners.get(phase);
			for (const disposer of [...set]) disposer();
			set.clear();
		}
		this.#services.clear();
		this.#settledSources.clear();
		this.#errorListeners.clear();
		this.device.dispose();
	}
};
/** Builds the minimal `Gpu` for an already-created device and registers its kernel. */
function attachKernel(device) {
	const kernel = new KernelImpl(device);
	const gpu = {
		device,
		gpu: device.gpu,
		get disposed() {
			return kernel.disposed;
		},
		onError: (cb) => kernel.addErrorListener(cb),
		settled: () => kernel.settled(),
		dispose: () => {
			kernel.dispose();
		}
	};
	kernels.set(gpu, kernel);
	return gpu;
}
/** Entry-agnostic core constructor: resolve a device, wrap it in the minimal `Gpu`. */
async function createCoreGpu(entry, opts = {}, adapterFactory) {
	return attachKernel(await createDevice(entry, opts, adapterFactory));
}
async function createDevice(entry, opts, adapterFactory) {
	if (opts.adapter || adapterFactory) return (opts.adapter ?? adapterFactory()).requestDevice(opts);
	if (entry === "browser") return requestBrowserDevice(opts);
	throw unsupportedError("init", `init(${entry}) requires adapterFactory.`);
}
async function requestBrowserDevice(opts) {
	const adapter = await globalThis.navigator.gpu?.requestAdapter({ powerPreference: opts.powerPreference });
	if (!adapter) throw unsupportedError("init", "navigator.gpu.requestAdapter() returned null.");
	validateRequiredFeatures(adapter.features, opts.requiredFeatures);
	const gpuDevice = await adapter.requestDevice({
		requiredFeatures: opts.requiredFeatures,
		requiredLimits: opts.requiredLimits
	});
	return new Device(gpuDevice, adapter.info ?? null);
}
// node_modules/vgpu/dist/lifecycle.js
function assertDeviceUsable(device, where) {
	device.assertUsable(where);
}
function assertBufferUsable(buffer, where) {
	buffer.assertUsable(where);
}
// node_modules/vgpu/dist/draw-protocols.js
/** @internal Implemented by values that bind themselves to a reflected buffer binding. */
var BINDING_RESOURCE = Symbol("vgpu.bindingResource");
/** Narrows a user-supplied binding value to the protocol, or `undefined` for anything else. */
function bindingResourceOf(value) {
	return typeof (typeof value === "object" && value !== null ? value[BINDING_RESOURCE] : void 0) === "function" ? value : void 0;
}
/** @internal Resolves named geometry attributes against reflected shader inputs. */
var geometryLayoutResolver = Symbol("vgpu.geometry.layoutResolver");
// node_modules/vgpu/dist/live-kernel.js
/**
* Entry guard shared by the gpu-first factories.
*
* Every free function starts the same way: resolve the private kernel of the `Gpu` it was handed
* and refuse to build anything on a disposed one — after `gpu.dispose()` the device and every
* resource it owned are gone, so a factory would hand back a handle that can only fail later,
* usually inside a driver call with no useful stack.
*
* It lives in its own module (instead of `kernel.ts`) so the kernel keeps zero knowledge of the
* feature families, and so the guard costs one tiny function in any bundle that uses a factory.
*/
/**
* Kernel of `gpu`, or a thrown error when the gpu is disposed (`VGPU-GPU-DISPOSED`) or was not
* created by `init()` (`VGPU-GPU-FOREIGN`, from `kernelOf`).
*
* @internal
*/
function liveKernel(gpu, where) {
	const kernel = kernelOf(gpu);
	if (kernel.disposed) throw gpuDisposedError(where);
	return kernel;
}
/** @internal */
function gpuDisposedError(where) {
	return new VGPUError({
		code: "VGPU-GPU-DISPOSED",
		message: `${where}() ran after gpu.dispose(); the device and everything it owned are gone.`,
		fix: "Create resources before disposing the gpu, or init() a new one.",
		where
	});
}
/**
* Registers a resource whose lifetime ends with the gpu, returning it. `destroy` runs in the
* `resource` phase; `onDestroyed` (when the resource can be destroyed by hand) drops the
* registration so manual destruction does not leave a dead disposer behind.
*
* @internal
*/
function ownResource(kernel, resource, destroy, onDestroyed) {
	const release = kernel.own("resource", () => destroy(resource));
	onDestroyed?.(release);
	return resource;
}
// node_modules/vgpu/dist/bind-cache.js
function createBindGroupCache() {
	const entries = /* @__PURE__ */ new Map();
	return {
		getOrCreate(drawId, group, identityTuple, factory) {
			const identities = identityTuple.map(identityKey);
			const key = `${drawId}:${group}:${identities.join("|")}`;
			const existing = entries.get(key);
			if (existing) return existing.bindGroup;
			const bindGroup = factory();
			entries.set(key, {
				identities,
				bindGroup
			});
			return bindGroup;
		},
		evictIdentity(identity) {
			const needle = identityKey(identity);
			for (const [key, entry] of entries) if (entry.identities.includes(needle)) entries.delete(key);
		},
		clearDraw(drawId) {
			const prefix = `${drawId}:`;
			for (const key of entries.keys()) if (key.startsWith(prefix)) entries.delete(key);
		},
		dispose() {
			entries.clear();
		}
	};
}
function identityKey(identity) {
	if (typeof identity === "string" || typeof identity === "number") return String(identity);
	return `${identity.kind}:${identity.id}`;
}
// node_modules/vgpu/dist/entry-metadata.js
/**
* Required accessor for the per-entry reflection metadata that drives bind group layouts.
*
* `bindings`, `samplingPairs` and `inputs` are optional on the type (a compute entry has no
* `inputs`) but reflection always attaches the two resource fields, and always attaches `inputs` to
* a vertex entry. Absence therefore means the reflection was hand-built, predates a full
* `resolveShader()`/`reflectSource()` pass, or was mutated after the fact — the pre-#252 failure
* mode, where a `??` fallback silently widened visibility, dropped texture filterability or
* produced zero vertex attributes. This throws instead.
*
* One generic accessor, throwing inline rather than through an errors.ts factory: this ships in
* the client bundle, which is budgeted (`pnpm bundle-check`).
*/
function entryMetadata(entry, field, where) {
	const value = entry[field];
	if (!value) throw new VGPUError({
		code: "VGPU-REFLECT-ENTRY-METADATA-MISSING",
		message: `Entry point '${entry.name}' has no reflected ${field}.`,
		fix: "Pass the reflection from reflectSource()/resolveShader().",
		where
	});
	return value;
}
// node_modules/vgpu/dist/claim-validation.js
var pendingScopes = /* @__PURE__ */ new WeakMap();
/**
* Opens a native WebGPU validation scope for one raw claimed bind group.
*
* WebGPU error scopes are device-global and strictly LIFO, so callers must pair
* this with `popLastClaimedGroupValidationScope()` immediately after the small
* protected encode operation. Metadata-backed claims bypass this helper because
* vgpu can validate their layout synchronously and the normal path should not
* pay for native error scopes.
*/
function pushClaimedGroupValidationScope(device, context) {
	if (!device.gpu.pushErrorScope || !device.gpu.popErrorScope) return;
	device.gpu.pushErrorScope("validation");
	const pending = pendingScopes.get(device.gpu);
	if (pending) pending.push(context);
	else pendingScopes.set(device.gpu, [context]);
}
/**
* Pops the most recent raw-claim scope in native LIFO order and returns its promise.
*
* The returned promise is delivered through `gpu.onError` and tracked by
* `Frame.done` / `gpu.settled()` after submit. Popping immediately keeps the device-global WebGPU scope stack from
* being shared accidentally by overlapping frames or one-shot draws.
*/
function popLastClaimedGroupValidationScope(device) {
	const pending = pendingScopes.get(device.gpu);
	if (!pending?.length || !device.gpu.popErrorScope) return void 0;
	const context = pending.pop();
	if (!pending.length) pendingScopes.delete(device.gpu);
	return {
		context,
		error: device.gpu.popErrorScope()
	};
}
/**
* Pops every currently open raw-claim scope for this device in native LIFO order.
*
* Device-global WebGPU error scopes are not an ownership/collection boundary;
* this exists only for abort paths that must drain scopes left open by a failed
* protected encode region before rethrowing.
*
* @internal
*/
function popClaimedGroupValidationScopes(device) {
	const results = [];
	let result = popLastClaimedGroupValidationScope(device);
	while (result) {
		results.push(result);
		result = popLastClaimedGroupValidationScope(device);
	}
	return results;
}
/** Discards one open raw-claim scope after a synchronous encode failure. */
function discardLastClaimedGroupValidationScope(device) {
	const result = popLastClaimedGroupValidationScope(device);
	if (result) suppressClaimedGroupValidationResult(result);
}
/**
* Discards every currently open raw-claim scope for this device after aborting an encode region.
*
* This is intentionally device-global and abort-only: normal validation owners
* pop scopes immediately and store the returned promises on their frame/draw.
*
* @internal
*/
function discardClaimedGroupValidationScopes(device) {
	for (const result of popClaimedGroupValidationScopes(device)) suppressClaimedGroupValidationResult(result);
}
/** Suppresses already-popped validation promises when their frame/draw will not submit. */
function discardClaimedGroupValidationResults(results) {
	for (const result of results) suppressClaimedGroupValidationResult(result);
}
/**
* Resolves after the device queue reports submitted work completion, when supported.
*
* This is feature-guarded because the mock and some compatibility environments
* may omit `onSubmittedWorkDone`.
*/
function submittedWorkDone(device) {
	return device.gpu.queue.onSubmittedWorkDone?.() ?? Promise.resolve();
}
/**
* Awaits raw claimed-bind-group validation collected during encode.
*
* No scopes remain open here: native scopes were already popped in LIFO order
* immediately after each protected encode operation. Validation errors are
* delivered to the supplied device-level error sink as `VGPU-R4-GROUP-VALIDATION`;
* this promise resolves after delivery and never rejects.
*/
function claimedGroupValidationDone(device, results = [], opts = {}) {
	return settleClaimedGroupValidations(device, results, opts.errorSink ?? defaultErrorSink);
}
function preferClaimedGroupValidationResult(preferred, fallback) {
	return {
		context: preferred.context,
		error: preferValidationError(preferred.error, fallback.error)
	};
}
async function preferValidationError(preferred, fallback) {
	const results = await Promise.allSettled([preferred, fallback]);
	for (const result of results) if (result.status === "fulfilled" && result.value) return result.value;
	const rejection = results.find((result) => result.status === "rejected");
	if (rejection?.status === "rejected") throw rejection.reason;
	return null;
}
async function settleClaimedGroupValidations(device, results, errorSink) {
	await submittedWorkDone(device);
	for (const result of results) try {
		const error = await result.error;
		if (error) await errorSink(claimedGroupNativeValidationError(result.context.label, result.context.group, error));
	} catch (error) {
		await errorSink(claimedGroupNativeValidationError(result.context.label, result.context.group, error));
	}
}
function suppressClaimedGroupValidationResult(result) {
	result.error.catch(() => void 0);
}
function defaultErrorSink(error) {
	console.error(error);
}
// node_modules/vgpu/dist/claim-validation-encode.js
/**
* Ends a render pass and maps native end-time failures back to raw group claims.
*
* Raw WebGPU validation scopes are device-global, so this abort helper drains
* only scopes still open after a failing pass end and suppresses every collected
* validation promise before rethrowing. Callers pass the fallback context they
* already used before this extraction so end-failure diagnostics stay unchanged.
*
* @internal
*/
function endRenderPassWithClaimValidation(device, pass, validations, fallbackContext) {
	try {
		pass.end();
	} catch (error) {
		const scopes = popClaimedGroupValidationScopes(device);
		discardClaimedGroupValidationResults(validations);
		discardClaimedGroupValidationResults(scopes);
		validations.length = 0;
		const context = scopes[0]?.context ?? fallbackContext;
		if (context) throw claimedGroupNativeValidationError(context.label, context.group, error);
		throw error;
	}
}
// node_modules/vgpu/dist/set-resources.js
var nextSyntheticResourceId = 1;
var syntheticIds = /* @__PURE__ */ new WeakMap();
function isPlainValue(value) {
	if (value === null) return true;
	if (typeof value !== "object") return true;
	if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer || Array.isArray(value)) return true;
	if (value instanceof Buffer || value instanceof Texture) return false;
	return !hasAnyResourceShape(value);
}
function isPlainObject$1(value) {
	if (typeof value !== "object" || value === null || Array.isArray(value) || ArrayBuffer.isView(value) || value instanceof ArrayBuffer) return false;
	if (value instanceof Buffer || value instanceof Texture) return false;
	return !hasAnyResourceShape(value);
}
/** Normalizes resources for the reflected binding kind and rejects incompatible values with vgpu fix-its. */
function normalizeResource(binding, value, context) {
	switch (binding.bindingLayout?.kind) {
		case "buffer": return normalizeBufferResource(binding, value, context);
		case "texture": return normalizeTextureResource(binding, value, context);
		case "sampler": return normalizeSamplerResource(binding, value);
		case "storageTexture": throw incompatibleResourceError(binding, "storage texture", "Pass a storage-compatible texture.");
		case "externalTexture": throw incompatibleResourceError(binding, "external texture", "Pass a compatible GPUExternalTexture.");
		default: throw incompatibleResourceError(binding, "reflected resource", "Fix shader reflection bindingLayout.");
	}
}
function normalizeBufferResource(binding, value, context) {
	const provider = bindingResourceOf(value);
	if (provider) return provider[BINDING_RESOURCE](binding, context.sourceHint);
	if (value instanceof Buffer) {
		assertBufferUsable(value, `${context.sourceHint}.set`);
		validateBufferUsage(binding, value.options.usage);
		return {
			resource: { buffer: value.gpu },
			identity: value.resourceIdentity,
			unsubscribe: (cb) => value.onDestroy(cb)
		};
	}
	if (isUniformLike(value)) {
		assertBufferUsable(value.buffer, `${context.sourceHint}.set`);
		return {
			resource: {
				buffer: value.gpu,
				offset: 0,
				size: value.size
			},
			identity: value.buffer.resourceIdentity,
			unsubscribe: (cb) => value.buffer.onDestroy(cb)
		};
	}
	if (isGPUBufferBinding(value)) return {
		resource: value,
		identity: syntheticIdentity(value.buffer)
	};
	if (isRawGPUBuffer(value)) return {
		resource: { buffer: value },
		identity: syntheticIdentity(value)
	};
	throw incompatibleResourceError(binding, "buffer", `Pass a compatible Buffer/Uniform: ${binding.name}.set({ ${binding.name}: gpu.device.createBuffer(...) }).`);
}
function normalizeTextureResource(binding, value, context) {
	const target = asTarget(value);
	if (target) {
		const color = target.color;
		validateTextureFilterability(binding, color, context);
		const onTexturesRecreated = target.onTexturesRecreated?.bind(target);
		return {
			resource: color.createView(),
			identity: color.resourceIdentity,
			unsubscribe: (cb) => target.onDestroy(cb),
			onRecreate: onTexturesRecreated ? (cb) => onTexturesRecreated(cb) : void 0
		};
	}
	if (value instanceof Texture) {
		validateTextureUsage(binding, value.usage);
		validateTextureFilterability(binding, value, context);
		return {
			resource: value.createView(),
			identity: value.resourceIdentity,
			unsubscribe: (cb) => value.onDestroy(cb)
		};
	}
	if (isTextureLike(value)) return {
		resource: value.createView(),
		identity: value.resourceIdentity ?? syntheticIdentity(value)
	};
	if (typeof value === "object" && value !== null) return {
		resource: value,
		identity: syntheticIdentity(value)
	};
	throw incompatibleResourceError(binding, "texture/target", `Pass a Texture or Target: ${binding.name}.set({ ${binding.name}: scene.color }) or set({ ${binding.name}: scene }).`);
}
function normalizeSamplerResource(binding, value) {
	if (isSamplerLike(value)) return {
		resource: value,
		identity: syntheticIdentity(value)
	};
	throw incompatibleResourceError(binding, "sampler", `Use the cached sampler: set({ ${binding.name}: sampler(gpu) }).`);
}
function isSamplerLike(value) {
	if (typeof value !== "object" || value === null) return false;
	if (value instanceof Buffer || value instanceof Texture) return false;
	return !isRawGPUBuffer(value) && !isGPUBufferBinding(value) && !isTextureLike(value) && !asTarget(value);
}
function validateBufferUsage(binding, usage) {
	const expected = binding.bindingLayout?.kind === "buffer" ? binding.bindingLayout.buffer.type : void 0;
	if (expected === "uniform" && !usage.includes("uniform")) throw incompatibleResourceError(binding, "uniform buffer", "Create with usage: ['uniform','copy_dst'].");
	if ((expected === "storage" || expected === "read-only-storage") && !usage.includes("storage")) throw incompatibleResourceError(binding, "storage buffer", "Create with usage: ['storage','copy_dst'].");
}
function validateTextureUsage(binding, usage) {
	if (!usage.includes("texture_binding") && !usage.includes("render_attachment")) throw incompatibleResourceError(binding, "sampled texture", "Use texture_binding usage or a sampleable Target.");
}
function validateTextureFilterability(binding, texture, context) {
	if (!context.filterableTexture || context.float32Filterable) return;
	if (texture.format === "r32float" || texture.format === "rg32float" || texture.format === "rgba32float") throw textureFilterabilityError(context.sourceHint, binding, texture.format, texture.label ?? "texture", context.pairedSampler);
}
function asTarget(value) {
	if (typeof value !== "object" || value === null) return void 0;
	const record = value;
	if (!record.resourceIdentity || !record.color || typeof record.onDestroy !== "function") return void 0;
	return record;
}
function hasAnyResourceShape(value) {
	const record = value;
	return "gpu" in record || "bindGroup" in record || "createView" in record || "resourceIdentity" in record;
}
function syntheticIdentity(value) {
	if (typeof value !== "object" || value === null) return `value:${String(value)}`;
	let id = syntheticIds.get(value);
	if (!id) {
		id = {
			kind: "external",
			id: nextSyntheticResourceId++
		};
		syntheticIds.set(value, id);
	}
	return id;
}
function isUniformLike(value) {
	return typeof value === "object" && value !== null && "gpu" in value && "size" in value && "buffer" in value && value.buffer instanceof Buffer;
}
function isTextureLike(value) {
	return typeof value === "object" && value !== null && typeof value.createView === "function";
}
function isGPUBufferBinding(value) {
	return typeof value === "object" && value !== null && "buffer" in value && isRawGPUBuffer(value.buffer);
}
function isRawGPUBuffer(value) {
	return typeof value === "object" && value !== null && "size" in value && "usage" in value && typeof value.destroy === "function";
}
// node_modules/vgpu/dist/set-packing.js
/** Packs JS values into the frozen ReflectionFacade host-shareable layout bytes. */
function writeLayoutValue(layout, value) {
	ensureStaticLayoutSize(layout);
	const bytes = new ArrayBuffer(layout.size);
	writeValue(new DataView(bytes), layout, 0, value);
	return bytes;
}
function ensureStaticLayoutSize(layout) {
	if (layout.size === void 0) throw unsupportedError("set", `No se puede inferir byteLength para layout runtime-sized '${layout.name}'.`);
}
function writeValue(view, layout, offset, value) {
	if (layout.members) return writeStruct(view, layout.members, offset, value);
	writeLeafValue(view, layout, offset, value);
}
function writeStruct(view, members, base, value) {
	const object = value;
	for (const member of members) writeValue(view, member.layout, base + member.offset, object?.[member.name]);
}
function writeLeafValue(view, layout, offset, value) {
	switch (layout.type.kind) {
		case "scalar": return writeScalar(view, offset, layout.type.name, value);
		case "vector": return writeVector(view, offset, layout.type, value);
		case "matrix": return writeMatrix(view, layout, offset, value);
		case "array": return writeArray(view, layout, offset, value);
		default: throw unsupportedError("set", `No hay writer para layout ${layout.type.kind}.`);
	}
}
function writeScalar(view, offset, type, value) {
	if (type === "f32") view.setFloat32(offset, Number(value ?? 0), true);
	else if (type === "i32") view.setInt32(offset, Number(value ?? 0), true);
	else if (type === "u32" || type === "bool") view.setUint32(offset, type === "bool" ? value ? 1 : 0 : Number(value ?? 0), true);
	else view.setUint16(offset, float32ToFloat16(Number(value ?? 0)), true);
}
function writeVector(view, offset, type, value) {
	const values = value;
	const stride = scalarByteSize(type.element);
	for (let i = 0; i < type.width; i++) writeScalar(view, offset + i * stride, scalarName(type.element), values?.[i] ?? 0);
}
function writeMatrix(view, layout, offset, value) {
	const matrix = layout.type;
	const values = value;
	const scalar = scalarByteSize(matrix.element);
	const stride = layout.stride ?? 16;
	for (let c = 0; c < matrix.columns; c++) for (let r = 0; r < matrix.rows; r++) writeScalar(view, offset + c * stride + r * scalar, scalarName(matrix.element), values?.[c * matrix.rows + r] ?? 0);
}
function writeArray(view, layout, offset, value) {
	const values = value;
	const stride = layout.stride ?? layout.element?.size ?? 0;
	if (!layout.element) throw unsupportedError("set", "Array layout sin element layout.");
	for (let i = 0; i < (values?.length ?? 0); i++) writeValue(view, layout.element, offset + i * stride, values[i]);
}
function scalarByteSize(type) {
	return scalarName(type) === "f16" ? 2 : 4;
}
function scalarName(type) {
	if (type.kind !== "scalar") throw unsupportedError("set", `Expected scalar, got ${type.kind}`);
	return type.name;
}
function float32ToFloat16(value) {
	const float = /* @__PURE__ */ new Float32Array(1), int = new Uint32Array(float.buffer);
	float[0] = value;
	const x = int[0];
	const sign = x >> 16 & 32768, mantissa = x & 8388607, exponent = x >> 23 & 255;
	if (exponent === 255) return sign | (mantissa ? 32256 : 31744);
	const halfExponent = exponent - 127 + 15;
	if (halfExponent >= 31) return sign | 31744;
	if (halfExponent <= 0) return halfExponent < -10 ? sign : sign | (mantissa | 8388608) >> 1 - halfExponent + 13;
	return sign | halfExponent << 10 | mantissa >> 13;
}
// node_modules/vgpu/dist/set-layouts.js
var bindGroupLayoutCaches = /* @__PURE__ */ new WeakMap();
/**
* Stage visibility mask (plus the filtering-texture set) for the selected entry points.
*
* Driven strictly by each entry's reflected `bindings`/`samplingPairs`: a missing field throws
* rather than falling back to `bindings` (which widened visibility to every declared resource) or
* to `[]` (which downgraded filterable textures to `unfilterable-float`). `bindings` stays in the
* signature as the module-wide binding list callers already hold; it is no longer a fallback.
*/
function visibilityForEntries(_bindings, entries) {
	const masks = /* @__PURE__ */ new Map();
	const filterable = /* @__PURE__ */ new Set();
	for (const entry of entries) {
		const stage = entry.stage === "vertex" ? 1 : entry.stage === "fragment" ? 2 : 4;
		for (const binding of entryMetadata(entry, "bindings", "visibility")) {
			const key = `${binding.group}:${binding.binding}`;
			masks.set(key, (masks.get(key) ?? 0) | stage);
		}
		for (const pair of entryMetadata(entry, "samplingPairs", "visibility")) if (pair.mode === "filtering") filterable.add(`${pair.texture.group}:${pair.texture.binding}`);
	}
	const policy = (binding) => masks.get(`${binding.group}:${binding.binding}`) ?? 0;
	Object.defineProperty(policy, "filterable", { value: filterable });
	return policy;
}
function bindGroupLayoutEntriesForGroup(bindings, group, visibility = defaultVisibility) {
	return bindings.flatMap((binding) => {
		if (binding.group !== group) return [];
		const mask = visibility(binding);
		return mask === 0 ? [] : [{
			binding: binding.binding,
			visibility: mask,
			...layoutEntry(binding, visibility.filterable?.has(`${binding.group}:${binding.binding}`) ?? false)
		}];
	});
}
function bindGroupLayoutsForReflection(device, label, reflection, visibility = defaultVisibility) {
	const map = /* @__PURE__ */ new Map();
	const activeGroups = reflection.bindings.filter((binding) => visibility(binding) !== 0).map((binding) => binding.group);
	const maxGroup = Math.max(-1, ...activeGroups);
	for (let group = 0; group <= maxGroup; group++) map.set(group, createBindGroupLayout(device, label, reflection, group, visibility));
	return map;
}
function createBindGroupLayout(device, label, reflection, group, visibility = defaultVisibility) {
	return cachedBindGroupLayout(device, `${label}.group${group}.bgl`, bindGroupLayoutEntriesForGroup(reflection.bindings, group, visibility));
}
function cachedBindGroupLayout(device, label, entries) {
	let cache = bindGroupLayoutCaches.get(device.gpu);
	if (!cache) {
		cache = /* @__PURE__ */ new Map();
		bindGroupLayoutCaches.set(device.gpu, cache);
	}
	const key = JSON.stringify(entries);
	const cached = cache.get(key);
	if (cached) return cached;
	const layout = attachBindGroupLayoutMetadata(device.gpu.createBindGroupLayout({
		label,
		entries
	}), { entries });
	cache.set(key, layout);
	return layout;
}
function layoutEntry(binding, filterable) {
	const reflected = binding.bindingLayout;
	if (!reflected) throw unsupportedError("bindGroupLayout", `Binding '${binding.name}' does not have a reflected bindingLayout.`);
	if (filterable && reflected.kind === "texture" && reflected.texture.sampleType === "unfilterable-float" && !reflected.texture.multisampled) return { texture: {
		...reflected.texture,
		sampleType: "float"
	} };
	return reflectedToWebGPU(reflected);
}
function reflectedToWebGPU(layout) {
	switch (layout.kind) {
		case "buffer": return { buffer: { ...layout.buffer } };
		case "sampler": return { sampler: { ...layout.sampler } };
		case "texture": return { texture: { ...layout.texture } };
		case "storageTexture": return { storageTexture: { ...layout.storageTexture } };
		case "externalTexture": return { externalTexture: {} };
	}
}
function defaultVisibility(binding) {
	const stages = globalThis.GPUShaderStage;
	const vertex = stages?.VERTEX ?? 1;
	const fragment = stages?.FRAGMENT ?? 2;
	const compute = stages?.COMPUTE ?? 4;
	return binding.kind === "buffer" ? vertex | fragment | compute : fragment | compute;
}
// node_modules/vgpu/dist/set-core.js
/** Creates the per-Draw binding state machine used by Effect/Draw.set(). */
function createSetCore(options) {
	const bindings = initializeBindings(options.reflection);
	const groups = [...options.bindGroupLayouts.keys()].sort((a, b) => a - b);
	const claimedGroups = /* @__PURE__ */ new Map();
	function set(values) {
		const changes = [];
		for (const [name, value] of Object.entries(values)) changes.push(...setNamedValue(name, value));
		return changes;
	}
	function bindingIsActive(state) {
		const layout = options.bindGroupLayouts.get(state.info.group);
		return !!layout && !!bindGroupLayoutMetadata(layout)?.entries.some((entry) => entry.binding === state.info.binding);
	}
	function setNamedValue(name, value) {
		const direct = bindings.get(name);
		if (direct) return setBinding(direct, name, value);
		const member = findMemberBinding(name, bindings, options.label);
		if (!member) throw unsupportedError(`${options.label}.set`, `Binding '${name}' does not exist in '${options.label}'.`);
		return setBindingMember(member, name, value);
	}
	function setBinding(state, name, value) {
		ensureGroupSettable(state.info.group);
		const ownership = ownershipFor(state.info, value);
		latchBindingOwnership(state, name, ownership);
		const before = identityString(state.identity);
		if (ownership === "lib") setLibOwned(state, mergeLibValue(state.libValue, value));
		else setUserOwned(state, value);
		return bindingIsActive(state) ? identityChangeFor(state, before) : [];
	}
	function setBindingMember(state, memberName, value) {
		ensureGroupSettable(state.info.group);
		const ownership = ownershipFor(state.info, value);
		latchBindingOwnership(state, memberName, ownership);
		latchMemberOwnership(state, memberName, ownership);
		if (ownership !== "lib") throw unsupportedError(`${options.label}.set`, `Member '${memberName}' needs a JS value; set resource '${state.info.name}' instead.`);
		const before = identityString(state.identity);
		setLibOwned(state, {
			...objectValue(state.libValue),
			[memberName]: value
		});
		return bindingIsActive(state) ? identityChangeFor(state, before) : [];
	}
	function setLibOwned(state, value) {
		const layout = requiredLibLayout(state);
		state.libValue = value;
		const bytes = writeLayoutValue(layout, value);
		if (!state.buffer) createLibBuffer(state, layout.size);
		state.bytes = bytes;
		state.buffer.write(bytes, 0);
	}
	function resourceContext(binding) {
		const entry = bindGroupLayoutMetadata(options.bindGroupLayouts.get(binding.group))?.entries.find((item) => item.binding === binding.binding);
		const pair = options.reflection.entryPoints.flatMap((item) => entryMetadata(item, "samplingPairs", options.label)).find((item) => item.mode === "filtering" && item.texture.group === binding.group && item.texture.binding === binding.binding);
		const pairedSampler = pair && options.reflection.bindings.find((item) => item.group === pair.sampler.group && item.binding === pair.sampler.binding);
		return {
			sourceHint: options.label,
			filterableTexture: entry?.texture?.sampleType === "float",
			float32Filterable: options.device.features.has("float32-filterable"),
			pairedSampler
		};
	}
	function setUserOwned(state, value) {
		const normalized = normalizeResource(state.info, value, resourceContext(state.info));
		state.unsubscribe?.();
		state.unsubscribeRecreate?.();
		state.resource = normalized.resource;
		state.identity = normalized.identity;
		state.unsubscribe = normalized.unsubscribe?.(() => {
			if (state.identity) options.cache.evictIdentity(state.identity);
		});
		state.unsubscribeRecreate = normalized.onRecreate?.(() => rebindRecreatedResource(state, value));
	}
	function rebindRecreatedResource(state, value) {
		const beforeIdentity = identityString(state.identity);
		if (state.identity) options.cache.evictIdentity(state.identity);
		const normalized = normalizeResource(state.info, value, resourceContext(state.info));
		state.unsubscribe?.();
		state.unsubscribeRecreate?.();
		state.resource = normalized.resource;
		state.identity = normalized.identity;
		state.unsubscribe = normalized.unsubscribe?.(() => {
			if (state.identity) options.cache.evictIdentity(state.identity);
		});
		state.unsubscribeRecreate = normalized.onRecreate?.(() => rebindRecreatedResource(state, value));
		if (bindingIsActive(state)) for (const change of identityChangeFor(state, beforeIdentity)) options.onIdentityChange?.(change);
	}
	function claimGroup(group, bindGroup, expectedLayout) {
		layout(group);
		validateClaimedGroup(options.label, group, bindGroup, expectedLayout);
		const previousIdentity = claimedGroups.has(group) ? `claimed-group:${group}` : void 0;
		claimedGroups.set(group, bindGroup);
		return previousIdentity;
	}
	function layout(group) {
		const bgl = options.bindGroupLayouts.get(group);
		if (!bgl) throw unsupportedError(`${options.label}.layout`, `@group(${group}) does not exist in '${options.label}'.`);
		return bgl;
	}
	function bindGroups() {
		return groups.map(bindGroupFor);
	}
	function bindGroupFor(group) {
		const claimed = claimedGroups.get(group);
		if (claimed) return {
			group,
			bindGroup: claimed,
			offsets: [],
			claimValidation: rawClaimValidation(claimed, group)
		};
		const active = new Set(bindGroupLayoutMetadata(layout(group))?.entries.map((entry) => entry.binding));
		const groupBindings = options.reflection.bindings.filter((binding) => binding.group === group && active.has(binding.binding));
		const entries = bindGroupEntries(groupBindings);
		const identities = identitiesFor(groupBindings);
		return {
			group,
			bindGroup: options.cache.getOrCreate(options.drawId, group, identities, () => options.device.gpu.createBindGroup({
				label: `${options.label}.group${group}`,
				layout: layout(group),
				entries
			})),
			offsets: []
		};
	}
	function rawClaimValidation(bindGroup, group) {
		return bindGroupMetadataFor(bindGroup) ? void 0 : {
			label: options.label,
			group
		};
	}
	function bindGroupEntries(groupBindings) {
		return groupBindings.map((binding) => {
			const state = requiredState(binding);
			return {
				binding: binding.binding,
				resource: state.resource
			};
		});
	}
	function identitiesFor(groupBindings) {
		return groupBindings.map((binding) => requiredState(binding).identity);
	}
	function requiredState(binding) {
		const state = bindings.get(binding.name);
		if (!state?.resource || !state.identity) throw neverSetError(options.label, binding);
		return state;
	}
	function ensureGroupSettable(group) {
		if (claimedGroups.has(group)) throw claimedGroupSetError(options.label, group);
	}
	function createLibBuffer(state, size) {
		state.buffer = options.device.createBuffer({
			size,
			usage: ["uniform", "copy_dst"],
			label: `${options.label}.${state.info.name}`
		});
		state.resource = {
			buffer: state.buffer.gpu,
			offset: 0,
			size
		};
		state.identity = state.buffer.resourceIdentity;
		state.unsubscribe = state.buffer.onDestroy(() => options.cache.evictIdentity(state.buffer.resourceIdentity));
	}
	function requiredLibLayout(state) {
		if (state.info.kind !== "buffer" || !state.info.layout?.size) throw unsupportedError(`${options.label}.set`, `Binding '${state.info.name}' needs a compatible resource, not JS.`);
		return state.info.layout;
	}
	return {
		get groups() {
			return groups;
		},
		set,
		claimGroup,
		layout,
		bindGroups,
		bindingState(name) {
			const state = bindings.get(name);
			if (!state?.ownership || !state.resource || !state.identity) return void 0;
			return {
				info: state.info,
				ownership: state.ownership,
				resource: state.resource,
				identity: state.identity
			};
		}
	};
}
function initializeBindings(reflection) {
	return new Map(reflection.bindings.map((binding) => [binding.name, {
		info: binding,
		memberOwnership: /* @__PURE__ */ new Map()
	}]));
}
function findMemberBinding(memberName, bindings, label) {
	let match;
	for (const state of bindings.values()) {
		if (!state.info.layout?.members?.some((member) => member.name === memberName)) continue;
		if (match) throw unsupportedError(`${label}.set`, `Binding member '${memberName}' is ambiguous in '${label}'; set the complete binding.`);
		match = state;
	}
	return match;
}
function ownershipFor(binding, value) {
	return binding.bindingLayout?.kind === "buffer" && isPlainValue(value) ? "lib" : "user";
}
function latchBindingOwnership(state, name, ownership) {
	if (state.ownership && state.ownership !== ownership) throw ownershipFlipError(name, state.ownership);
	state.ownership ??= ownership;
}
function latchMemberOwnership(state, memberName, ownership) {
	const previous = state.memberOwnership.get(memberName);
	if (previous && previous !== ownership) throw ownershipFlipError(memberName, previous);
	state.memberOwnership.set(memberName, ownership);
}
function validateClaimedGroup(label, group, bindGroup, expectedLayout) {
	const claimedMetadata = bindGroupMetadataFor(bindGroup);
	if (!claimedMetadata) return;
	const expectedMetadata = bindGroupLayoutMetadata(expectedLayout);
	if (!expectedMetadata) return;
	const reason = layoutMismatchReason(expectedMetadata.entries, claimedMetadata.layout.entries);
	if (reason) throw claimedGroupIncompatibleError(label, group, reason);
}
function layoutMismatchReason(expected, claimed) {
	if (expected.length !== claimed.length) return `expected ${expected.length} bindings and received ${claimed.length}`;
	const expectedByBinding = entriesByBinding(expected);
	const claimedByBinding = entriesByBinding(claimed);
	for (const [binding, entry] of expectedByBinding) {
		const claimedEntry = claimedByBinding.get(binding);
		if (!claimedEntry) return `missing @binding(${binding})`;
		if (entrySignature(entry) !== entrySignature(claimedEntry)) return `@binding(${binding}) does not match the reflected layout`;
	}
}
function entriesByBinding(entries) {
	return new Map(entries.map((entry) => [entry.binding, entry]));
}
function entrySignature(entry) {
	return JSON.stringify({
		binding: entry.binding,
		visibility: entry.visibility,
		buffer: entry.buffer,
		sampler: entry.sampler,
		texture: entry.texture,
		storageTexture: entry.storageTexture,
		externalTexture: entry.externalTexture ? {} : void 0
	});
}
function identityChangeFor(state, previousIdentity) {
	const nextIdentity = identityString(state.identity);
	if (!nextIdentity || previousIdentity === nextIdentity) return [];
	return [{
		group: state.info.group,
		binding: state.info.binding,
		bindingName: state.info.name,
		bindingKind: state.info.kind,
		previousIdentity,
		newIdentity: nextIdentity
	}];
}
function identityString(identity) {
	return identity === void 0 ? void 0 : identityKey(identity);
}
function mergeLibValue(previous, value) {
	return isPlainObject$1(previous) && isPlainObject$1(value) ? {
		...previous,
		...value
	} : value;
}
function objectValue(value) {
	return isPlainObject$1(value) ? value : {};
}
/** Clear color used by a pass when neither the pass nor the target chose one. */
var BUILT_IN_CLEAR_COLOR = Object.freeze([
	0,
	0,
	0,
	1
]);
/**
* Validates a clear color on assignment (`target.clearColor`, `surface(gpu, canvas, { clearColor })`),
* so a typo lands on the line that wrote it instead of inside a render pass descriptor.
*/
function validateClearColor(value, where) {
	const object = value;
	const components = Array.isArray(value) ? value : [
		object?.r,
		object?.g,
		object?.b,
		object?.a
	];
	if (components.length !== 4 || !components.every((component) => typeof component === "number" && Number.isFinite(component))) throw clearColorInvalidError(where);
	return copyClearColor(value);
}
/** Defensive copy: clear colors are mutable WebGPU dictionaries/arrays at runtime. */
function copyClearColor(value) {
	const object = value;
	return Array.isArray(value) ? [
		value[0],
		value[1],
		value[2],
		value[3]
	] : {
		r: object.r,
		g: object.g,
		b: object.b,
		a: object.a
	};
}
function colorSpecsFor(options) {
	return options.colors ?? [{ format: options.format ?? "rgba8unorm" }];
}
function depthFormatFor(options) {
	return options.depth === true ? "depth24plus" : options.depth || void 0;
}
function sampleCountFor(options) {
	const msaa = options.msaa;
	if (msaa === true || msaa === 4) return 4;
	if (msaa === void 0 || msaa === false) return 1;
	const e = targetSizeRequiredError();
	e.code = "VGPU-TARGET-MSAA-INVALID";
	e.message = `msaa received ${msaa}; WebGPU 1|4; use true`;
	throw e;
}
function validateTargetOptions(options, caps) {
	if (!options?.size) throw targetSizeRequiredError();
	const depthFormat = depthFormatFor(options);
	if (depthFormat === "stencil8") throw targetStencilOnlyDepthError(depthFormat);
	if (sampleCountFor(options) !== 4) return;
	for (const spec of colorSpecsFor(options)) validateMsaaFormat(spec.format, caps);
}
function validateMsaaFormat(format, caps) {
	if (!(caps.isCompatibilityMode && format === "rgba16float")) return;
	throw unsupportedError("target", "Dawn compatibility mode does not support rgba16float+msaa.", "Use rgba8unorm for MSAA here, or disable msaa.");
}
function colorAttachment(resolved, msaa, clear, preserve) {
	const attachment = {
		view: (msaa ?? resolved).createView(),
		resolveTarget: msaa ? resolved.createView() : void 0,
		loadOp: preserve ? "load" : "clear",
		storeOp: msaa ? "discard" : "store"
	};
	if (!preserve) attachment.clearValue = colorValue(clear);
	return attachment;
}
function depthAttachment(depth, preserve, clearDepth, clearStencil, readOnly) {
	if (readOnly) {
		const attachment = {
			view: depth.createView(),
			depthReadOnly: true
		};
		if (hasStencilAspect(depth.format)) attachment.stencilReadOnly = true;
		return attachment;
	}
	const attachment = {
		view: depth.createView(),
		depthLoadOp: preserve ? "load" : "clear",
		depthStoreOp: depth.sampleCount > 1 ? "discard" : "store"
	};
	if (!preserve) attachment.depthClearValue = clearDepth ?? 1;
	if (depth.format && hasStencilAspect(depth.format)) {
		attachment.stencilLoadOp = preserve ? "load" : "clear";
		attachment.stencilStoreOp = depth.sampleCount > 1 ? "discard" : "store";
		if (!preserve) attachment.stencilClearValue = clearStencil ?? 0;
	}
	return attachment;
}
function hasStencilAspect(format) {
	return !!format && format.includes("stencil");
}
function colorValue(clear) {
	return Array.isArray(clear) ? {
		r: clear[0],
		g: clear[1],
		b: clear[2],
		a: clear[3]
	} : clear;
}
function sameSize(a, b) {
	return a[0] === b[0] && a[1] === b[1];
}
/** @internal Internal normalization guard: `renderPassDescriptor` is required on Target and never on options bags. */
function isTarget(value) {
	return typeof value === "object" && value !== null && typeof value.renderPassDescriptor === "function";
}
// node_modules/vgpu/dist/pipeline-store.js
var nextShaderModuleId = 1;
var nextPipelineLayoutId = 1;
var shaderModuleIds = /* @__PURE__ */ new WeakMap();
var pipelineLayoutIds = /* @__PURE__ */ new WeakMap();
function normalizeSignature(arg) {
	if (isTarget(arg)) return {
		colors: arg.colors.map((color) => color.format),
		depth: arg.depth?.format,
		sampleCount: arg.sampleCount
	};
	if (typeof arg !== "object" || arg === null) return { colors: [] };
	return {
		colors: Array.isArray(arg.colors) ? [...arg.colors] : arg.colors ?? [],
		depth: arg.depth,
		sampleCount: arg.sampleCount ?? 1
	};
}
function signatureKeyOf(sig) {
	return `${sig.colors.join(",")}:${sig.depth ?? "none"}:${sig.sampleCount ?? 1}`;
}
function validateTargetSignature(sig, where) {
	if (!Array.isArray(sig.colors) || sig.colors.length === 0) throw compileSignatureInvalidError(where, "colors must be a non-empty array.");
	const invalidColor = sig.colors.find((format) => typeof format !== "string" || format.length === 0);
	if (invalidColor !== void 0) throw compileSignatureInvalidError(where, `colors must contain only GPUTextureFormat strings; received ${String(invalidColor)}.`);
	if (sig.depth !== void 0 && (typeof sig.depth !== "string" || sig.depth.length === 0)) throw compileSignatureInvalidError(where, "depth must be a GPUTextureFormat string.");
	const sampleCount = sig.sampleCount ?? 1;
	if (sampleCount !== 1 && sampleCount !== 4) throw compileSignatureInvalidError(where, `sampleCount must be 1 or 4; received ${String(sampleCount)}.`);
}
function pipelineKeyOf(parts) {
	const base = `${idFor(shaderModuleIds, parts.module, () => nextShaderModuleId++)}|${idFor(pipelineLayoutIds, parts.pipelineLayout, () => nextPipelineLayoutId++)}|${vertexLayoutHash(parts.vertexBufferLayouts ?? [])}|${signatureKeyOf(parts.signature)}`;
	const primitive = parts.topology || parts.stripIndexFormat ? `${base}|${parts.topology ?? "triangle-list"}|${parts.stripIndexFormat ?? "none"}` : base;
	const culled = parts.cullMode || parts.frontFace ? `${primitive}|${parts.cullMode ?? "none"}|${parts.frontFace ?? "ccw"}` : primitive;
	const clipped = parts.unclippedDepth ? `${culled}|unclipped` : culled;
	const withDepth = parts.depthKey ? `${clipped}|${parts.depthKey}` : clipped;
	const withStencil = parts.stencilKey ? `${withDepth}|${parts.stencilKey}` : withDepth;
	const withMultisample = parts.multisampleKey ? `${withStencil}|${parts.multisampleKey}` : withStencil;
	const withConstants = parts.constantsKey ? `${withMultisample}|${parts.constantsKey}` : withMultisample;
	const withEntry = parts.entryKey ? `${withConstants}|${parts.entryKey}` : withConstants;
	return parts.fragmentKey ? `${withEntry}|${parts.fragmentKey}` : withEntry;
}
/**
* Selects the entry point a pipeline stage compiles: the first entry point of the stage when no name is given
* (exactly today's behavior), or the named one — validated to exist and to have the requested stage. Callers must
* run this selection before deriving anything from the result (binding visibility, storage-stage limits, bind
* group layouts, vertex input layouts), so the whole pipeline reflects the chosen variant.
*/
function selectEntryPoint(label, entryPoints, stage, name, where) {
	if (name === void 0) return entryPoints.find((entry) => entry.stage === stage);
	if (typeof name !== "string") throw entryInvalidError(label, `${stage} received ${previewConstant(name)}; expected an entry point name string.`, where);
	const named = entryPoints.find((entry) => entry.name === name);
	if (!named) throw entryInvalidError(label, `"${name}" matches no entry point in the shader; available entry points: ${availableEntryPoints(entryPoints)}.`, where);
	if (named.stage !== stage) throw entryInvalidError(label, `"${name}" is a @${named.stage} entry point, not @${stage}; available entry points: ${availableEntryPoints(entryPoints)}.`, where);
	return named;
}
function availableEntryPoints(entryPoints) {
	if (!entryPoints.length) return "none";
	return entryPoints.map((entry) => `"${entry.name}" (@${entry.stage})`).join(", ");
}
/**
* Validates a `constants` option against the shader's reflected `override` declarations and normalizes it into
* the GPUProgrammableStage constants record (booleans become 1/0 — GPUPipelineConstantValue "is a `double`", and
* WebGPU converts it "to WGSL type of the pipeline-overridable constant (bool/i32/u32/f32/f16)") plus a
* deterministic pipeline-cache key fragment.
*
* WebGPU keys each override by its pipeline-overridable constant identifier string — "the pipeline constant ID of
* the constant if its declaration specifies one, and otherwise the constant's identifier name" — and key matching
* is module-level: "The pipeline-overridable constant is not required to be statically used by entryPoint." One
* record is therefore valid for every stage of the module and needs no per-stage filtering. The spec's
* must-provide rule is per constant "statically used by entryPoint"; reflection does not track override
* reachability per entry point, so the no-default check here is conservatively module-level — providing a value
* for an unused override is always legal, and requiring one for an unused no-default override never produces an
* invalid pipeline.
*/
function normalizeConstantsOptions(label, value, overrides, where) {
	if (value !== void 0 && (typeof value !== "object" || value === null || Array.isArray(value))) throw constantsInvalidError(label, `received ${previewConstant(value)}; expected { overrideNameOrId: number | boolean }.`, where);
	const byIdentifier = new Map(overrides.map((override) => [overrideIdentifierOf(override), override]));
	const constants = {};
	for (const [key, entry] of Object.entries(value ?? {})) {
		if (!byIdentifier.has(key)) throw constantsInvalidError(label, `"${key}" matches no override in the shader; available overrides: ${availableOverrides(overrides)}.`, where);
		if (typeof entry === "boolean") {
			constants[key] = entry ? 1 : 0;
			continue;
		}
		if (typeof entry !== "number" || !Number.isFinite(entry)) throw constantsInvalidError(label, `"${key}" received ${previewConstant(entry)}; use a finite number or a boolean (WebGPU converts the value to the override's WGSL type, and NaN/Infinity fail that conversion).`, where);
		constants[key] = entry;
	}
	for (const override of overrides) {
		const identifier = overrideIdentifierOf(override);
		if (override.defaultValue === void 0 && !(identifier in constants)) throw constantsInvalidError(label, `override '${override.name}' has no default value and must be provided; add constants: { "${identifier}": value }.`, where);
	}
	if (Object.keys(constants).length === 0) return {};
	return {
		constants,
		constantsKey: constantsKeyFor(constants)
	};
}
function overrideIdentifierOf(override) {
	return override.id !== void 0 ? String(override.id) : override.name;
}
function availableOverrides(overrides) {
	if (!overrides.length) return "none";
	return overrides.map((override) => override.id !== void 0 ? `"${override.id}" (@id of ${override.name})` : `"${override.name}"`).join(", ");
}
function constantsKeyFor(constants) {
	return `cn~${Object.entries(constants).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key, entry]) => `${key}=${entry}`).join("~")}`;
}
function previewConstant(value) {
	if (typeof value === "string") return `"${value}"`;
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
function createShaderModuleCache(device) {
	const modules = /* @__PURE__ */ new Map();
	return {
		get(source, label) {
			let module = modules.get(source);
			if (!module) {
				module = device.gpu.createShaderModule({
					label,
					code: source
				});
				modules.set(source, module);
			}
			return module;
		},
		dispose() {
			modules.clear();
		}
	};
}
function createPipelineLayoutCache(device) {
	const layouts = /* @__PURE__ */ new Map();
	return {
		get(bindGroupLayouts) {
			const key = pipelineLayoutKeyOf(bindGroupLayouts);
			let layout = layouts.get(key);
			if (!layout) {
				layout = device.gpu.createPipelineLayout({ bindGroupLayouts: contiguousLayouts(bindGroupLayouts) });
				layouts.set(key, layout);
			}
			return layout;
		},
		dispose() {
			layouts.clear();
		}
	};
}
function createPipelineStore(device, opts = {}) {
	return new DevicePipelineStore(device, opts);
}
var DevicePipelineStore = class {
	device;
	#entries = /* @__PURE__ */ new Map();
	#tracked = /* @__PURE__ */ new Set();
	#errorSink;
	#unregisterSettledSource;
	#disposed = false;
	constructor(device, opts) {
		this.device = device;
		this.#errorSink = opts.errorSink ?? (() => void 0);
		this.#unregisterSettledSource = opts.registerSettledSource?.(() => [...this.#tracked]);
	}
	getReady(key) {
		return this.#entries.get(key)?.pipeline;
	}
	getSync(key, create, ctx) {
		this.#assertUsable(ctx.where);
		const existing = this.#entries.get(key);
		if (existing?.pipeline) return existing.pipeline;
		const entry = existing ?? {};
		if (!existing) this.#entries.set(key, entry);
		const pipeline = this.#createSyncPipeline(key, entry, create, ctx);
		if (!pipeline) {
			if (!entry.pending) this.#entries.delete(key);
			return;
		}
		entry.pipeline = pipeline;
		entry.pending?.resolve(pipeline);
		entry.pending = void 0;
		return pipeline;
	}
	getAsync(key, create, ctx) {
		this.#assertUsable(ctx.where);
		const existing = this.#entries.get(key);
		if (existing?.pipeline) return Promise.resolve(existing.pipeline);
		if (existing?.pending) return existing.pending.promise;
		const entry = {};
		const pending = createDeferred();
		entry.pending = pending;
		this.#entries.set(key, entry);
		let native;
		try {
			native = create();
		} catch (cause) {
			const error = compileFailedError(ctx.where, cause, ctx.signature);
			pending.reject(error);
			this.#entries.delete(key);
			return pending.promise;
		}
		this.#track(native);
		native.then((pipeline) => {
			if (this.#entries.get(key) !== entry || entry.pipeline || entry.pending !== pending) return;
			entry.pipeline = pipeline;
			entry.pending = void 0;
			pending.resolve(pipeline);
		}, (cause) => {
			if (this.#entries.get(key) !== entry || entry.pipeline || entry.pending !== pending) return;
			entry.pending = void 0;
			this.#entries.delete(key);
			pending.reject(compileFailedError(ctx.where, cause, ctx.signature));
		});
		return pending.promise;
	}
	dispose() {
		if (this.#disposed) return;
		this.#disposed = true;
		const error = compileDisposedError("gpu.dispose");
		for (const entry of this.#entries.values()) entry.pending?.reject(error);
		this.#entries.clear();
		this.#tracked.clear();
		this.#unregisterSettledSource?.();
	}
	#createSyncPipeline(key, entry, create, ctx) {
		const gpu = this.device.gpu;
		const scoped = typeof gpu.pushErrorScope === "function" && typeof gpu.popErrorScope === "function";
		if (scoped) gpu.pushErrorScope("validation");
		try {
			const pipeline = create();
			if (scoped) this.#trackSyncErrorScope(key, entry, ctx);
			return pipeline;
		} catch (cause) {
			if (scoped) this.#suppressSyncErrorScopePop();
			const error = compileFailedError(ctx.where, cause, ctx.signature);
			this.#errorSink(error);
			return;
		}
	}
	#trackSyncErrorScope(key, entry, ctx) {
		const pop = this.device.gpu.popErrorScope().then((nativeError) => {
			if (!nativeError) return;
			const error = compileFailedError(ctx.where, nativeError, ctx.signature);
			if (this.#entries.get(key) === entry) this.#entries.delete(key);
			return this.#errorSink(error);
		}, (cause) => {
			const error = compileFailedError(ctx.where, cause, ctx.signature);
			if (this.#entries.get(key) === entry) this.#entries.delete(key);
			return this.#errorSink(error);
		});
		this.#track(pop);
	}
	#suppressSyncErrorScopePop() {
		const pop = this.device.gpu.popErrorScope?.();
		if (pop) pop.catch(() => void 0);
	}
	#assertUsable(where) {
		if (!this.#disposed) return;
		throw compileDisposedError(where);
	}
	#track(promise) {
		this.#tracked.add(promise);
		promise.catch(() => void 0).then(() => this.#tracked.delete(promise), () => this.#tracked.delete(promise));
	}
};
function createDeferred() {
	let resolve;
	let reject;
	const promise = new Promise((res, rej) => {
		resolve = res;
		reject = rej;
	});
	promise.catch(() => void 0);
	return {
		promise,
		resolve,
		reject
	};
}
function idFor(ids, value, next) {
	let id = ids.get(value);
	if (!id) {
		id = next();
		ids.set(value, id);
	}
	return id;
}
function vertexLayoutHash(layouts) {
	return JSON.stringify(layouts.map((layout) => ({
		arrayStride: layout.arrayStride,
		stepMode: layout.stepMode ?? "vertex",
		attributes: [...layout.attributes].map((attribute) => ({
			shaderLocation: attribute.shaderLocation,
			offset: attribute.offset,
			format: attribute.format
		}))
	})));
}
function pipelineLayoutKeyOf(layouts) {
	return JSON.stringify([...layouts.entries()].map(([group, layout]) => ({
		group,
		entries: layoutEntries(layout)
	})));
}
function contiguousLayouts(bindGroupLayouts) {
	const maxGroup = Math.max(-1, ...bindGroupLayouts.keys());
	const layouts = [];
	for (let i = 0; i <= maxGroup; i++) layouts.push(requiredLayout(bindGroupLayouts, i));
	return layouts;
}
function requiredLayout(bindGroupLayouts, group) {
	const layout = bindGroupLayouts.get(group);
	if (!layout) throw pipelineLayoutGapError(group);
	return layout;
}
function layoutEntries(layout) {
	return (bindGroupLayoutMetadata(layout)?.entries ?? []).map((entry) => ({
		binding: entry.binding,
		visibility: entry.visibility,
		buffer: entry.buffer ? { ...entry.buffer } : void 0,
		sampler: entry.sampler ? { ...entry.sampler } : void 0,
		texture: entry.texture ? { ...entry.texture } : void 0,
		storageTexture: entry.storageTexture ? { ...entry.storageTexture } : void 0,
		externalTexture: entry.externalTexture ? { ...entry.externalTexture } : void 0
	}));
}
// node_modules/vgpu/dist/frame-state.js
/**
* Per-frame clock, as a lazy kernel service.
*
* This is the small "frame state" the core deliberately does not carry as public fields:
* a program that never opens a frame never creates it. Registered through a token so the
* kernel keeps no static reference to it. The public face of this service is `clock(gpu)`.
*/
var frameStateToken = serviceToken("frame-state");
/** Lazily creates the frame state of this kernel; repeated calls return the same instance. */
function frameState(kernel) {
	return kernel.service(frameStateToken, createFrameState);
}
function createFrameState() {
	const hooks = /* @__PURE__ */ new Set();
	let lastTimeMs = nowMs();
	let ticking = false;
	let manualPending = false;
	const state = {
		time: 0,
		deltaTime: 0,
		frameCount: 0,
		advanceBy(dtSeconds) {
			state.deltaTime = dtSeconds;
			state.time += dtSeconds;
			manualPending = true;
		},
		tick() {
			if (ticking) throw frameReentrantError();
			ticking = true;
			try {
				const next = nowMs();
				if (manualPending) manualPending = false;
				else {
					state.deltaTime = Math.max(0, (next - lastTimeMs) / 1e3);
					state.time += state.deltaTime;
				}
				lastTimeMs = next;
				state.frameCount += 1;
				for (const hook of [...hooks]) hook();
			} finally {
				ticking = false;
			}
		},
		onAdvance(hook) {
			hooks.add(hook);
			return () => {
				hooks.delete(hook);
			};
		}
	};
	return state;
}
function nowMs() {
	return globalThis.performance?.now?.() ?? Date.now();
}
// node_modules/vgpu/dist/surface.js
/**
* Canvas render target of this gpu: configures the canvas context and keeps it sized.
*
* One live surface per canvas — a second `surface(gpu, canvas)` on the same canvas throws
* `VGPU-SURFACE-DUPLICATE`, because reconfiguring a context out from under a live surface silently
* invalidates its textures. Disposing the surface frees the canvas for a new one.
*
* Lifecycle: the surface resizes itself right after the frame clock advances (auto-resize is a
* frame-state hook, so no rAF of its own), and it goes down with the gpu in the `resource` phase —
* after the loops stopped, before the caches and the device.
*/
function surface(gpu, canvas, opts = {}) {
	const kernel = liveKernel(gpu, "surface");
	const open = openSurfaces(kernel);
	const existing = open.get(canvas);
	if (existing && !existing.disposed) throw surfaceDuplicateError(existing.label);
	const created = new CanvasSurface(kernel.device, canvas, opts, (disposed) => {
		if (open.get(disposed.canvas) === disposed) open.delete(disposed.canvas);
		releaseAutoResize();
		releaseOwnership();
	});
	const releaseAutoResize = frameState(kernel).onAdvance(() => created.applyAutoResize());
	const releaseOwnership = kernel.own("resource", () => created.dispose());
	open.set(canvas, created);
	return created;
}
/** Live surfaces of a gpu, keyed by canvas: the duplicate-configure guard, created on first surface. */
var openSurfacesToken = serviceToken("surfaces");
function openSurfaces(kernel) {
	return kernel.service(openSurfacesToken, () => /* @__PURE__ */ new Map());
}
var resizeCallbackDepth = 0;
var frameDepth = 0;
function isSurfaceResizeCallbackActive() {
	return resizeCallbackDepth > 0;
}
function isFrameActive() {
	return frameDepth > 0;
}
function enterFrame() {
	frameDepth += 1;
}
function leaveFrame() {
	frameDepth -= 1;
}
function isSurface(target) {
	return target instanceof CanvasSurface;
}
var CanvasSurface = class {
	device;
	canvas;
	options;
	unregister;
	resourceIdentity = createResourceIdentity("render-target");
	label;
	context;
	autoResize;
	layoutBacked;
	format;
	#destroySignal = new DestroySignal();
	#callbacks = /* @__PURE__ */ new Set();
	#texturesRecreatedCallbacks = /* @__PURE__ */ new Set();
	#currentDpr;
	#clearColor;
	#isDisposed = false;
	#notifying = false;
	constructor(device, canvas, options, unregister) {
		this.device = device;
		this.canvas = canvas;
		this.options = options;
		this.unregister = unregister;
		this.label = options.label;
		this.#clearColor = options.clearColor === void 0 ? BUILT_IN_CLEAR_COLOR : validateClearColor(options.clearColor, "surface.clearColor");
		const context = canvas.getContext("webgpu");
		if (!context) throw surfaceContextError();
		this.context = context;
		this.layoutBacked = isLayoutBacked(canvas);
		if (options.autoResize === true && !this.layoutBacked) throw surfaceAutoResizeUnsupportedError();
		this.autoResize = options.autoResize ?? (options.size ? false : this.layoutBacked);
		this.#currentDpr = effectiveDpr(options.dpr);
		this.format = options.format ?? preferredCanvasFormat();
		const initialSize = initialCanvasSize(canvas, options, this.layoutBacked, this.#currentDpr);
		if (options.size || this.layoutBacked) setCanvasSize(canvas, initialSize);
		context.configure({
			device: device.gpu,
			format: this.format,
			alphaMode: options.alphaMode ?? "premultiplied",
			colorSpace: options.colorSpace ?? "srgb",
			usage: canvasTextureUsage()
		});
	}
	get gpu() {
		return this.context;
	}
	get size() {
		this.#assertLive();
		return canvasSize(this.canvas);
	}
	get texelSize() {
		const size = this.size;
		return [1 / size[0], 1 / size[1]];
	}
	get color() {
		this.#assertLive();
		return new Texture(this.device, this.context.getCurrentTexture(), {
			size: this.size,
			format: this.format,
			usage: [
				"render_attachment",
				"texture_binding",
				"copy_src"
			],
			label: this.options.label ? `${this.options.label}.color` : "surface.color"
		}, "external");
	}
	get colors() {
		return [this.color];
	}
	get depth() {
		this.#assertLive();
	}
	get sampleCount() {
		this.#assertLive();
		return 1;
	}
	get dpr() {
		return this.#currentDpr;
	}
	/** Default clear color of this surface; passes that clear without naming a color use it. */
	get clearColor() {
		return copyClearColor(this.#clearColor);
	}
	set clearColor(value) {
		this.#clearColor = validateClearColor(value, "surface.clearColor");
	}
	get disposed() {
		return this.#isDisposed;
	}
	resize(size) {
		this.#assertLive();
		if (this.#notifying) throw surfaceResizeReentrantError(this.options.label);
		this.#applyResize(sanitizeSize(size), this.#currentDpr, true);
	}
	applyAutoResize() {
		if (this.#isDisposed || !this.autoResize || !this.layoutBacked) return;
		const nextDpr = effectiveDpr(this.options.dpr);
		const nextSize = layoutCanvasSize(this.canvas, nextDpr);
		this.#applyResize(nextSize, nextDpr, true);
	}
	onResize(cb) {
		this.#assertLive();
		this.#callbacks.add(cb);
		this.#notifying = true;
		resizeCallbackDepth += 1;
		try {
			cb(this.#event());
		} finally {
			resizeCallbackDepth -= 1;
			this.#notifying = false;
		}
		return () => {
			this.#callbacks.delete(cb);
		};
	}
	async read() {
		this.#assertLive();
		return this.color.read();
	}
	async readFloats() {
		this.#assertLive();
		return this.color.readFloats();
	}
	onDestroy(cb) {
		this.#assertLive();
		return this.#destroySignal.onDestroy(this, cb);
	}
	onTexturesRecreated(cb) {
		this.#assertLive();
		this.#texturesRecreatedCallbacks.add(cb);
		return () => {
			this.#texturesRecreatedCallbacks.delete(cb);
		};
	}
	renderPassDescriptor(opts = {}) {
		const { clear = [
			0,
			0,
			0,
			1
		], preserve } = opts;
		this.#assertLive();
		const attachment = {
			view: this.context.getCurrentTexture().createView(),
			loadOp: preserve ? "load" : "clear",
			storeOp: "store"
		};
		if (!preserve) attachment.clearValue = colorValue(clear);
		return { colorAttachments: [attachment] };
	}
	dispose() {
		if (this.#isDisposed) return;
		this.#isDisposed = true;
		try {
			this.context.unconfigure?.();
		} catch {}
		this.unregister(this);
		this.#callbacks.clear();
		this.#texturesRecreatedCallbacks.clear();
		this.#destroySignal.emit(this);
	}
	#applyResize(size, dpr, notify) {
		const changed = !sameSize(canvasSize(this.canvas), size);
		this.#currentDpr = dpr;
		if (!changed) return;
		setCanvasSize(this.canvas, size);
		this.#emitTexturesRecreated();
		if (notify) this.#notify();
	}
	#emitTexturesRecreated() {
		for (const cb of [...this.#texturesRecreatedCallbacks]) cb();
	}
	#notify() {
		this.#notifying = true;
		resizeCallbackDepth += 1;
		try {
			const event = this.#event();
			for (const cb of [...this.#callbacks]) cb(event);
		} finally {
			resizeCallbackDepth -= 1;
			this.#notifying = false;
		}
	}
	#event() {
		const size = canvasSize(this.canvas);
		return {
			width: size[0],
			height: size[1],
			dpr: this.#currentDpr,
			surface: this
		};
	}
	#assertLive() {
		if (this.#isDisposed) throw surfaceDisposedError(this.options.label);
	}
};
function isLayoutBacked(canvas) {
	return typeof canvas.clientWidth === "number";
}
function initialCanvasSize(canvas, options, layoutBacked, dpr) {
	if (options.size) return sanitizeSize(options.size);
	if (layoutBacked) return layoutCanvasSize(canvas, dpr);
	return sanitizeSize(canvasSize(canvas));
}
function layoutCanvasSize(canvasLike, dpr) {
	const canvas = canvasLike;
	return sanitizeSize([Math.round(canvas.clientWidth * dpr), Math.round(canvas.clientHeight * dpr)]);
}
function canvasSize(canvasLike) {
	const canvas = canvasLike;
	return [canvas.width, canvas.height];
}
function setCanvasSize(canvasLike, size) {
	const canvas = canvasLike;
	canvas.width = size[0];
	canvas.height = size[1];
}
function sanitizeSize(size) {
	return [Math.max(1, Math.floor(size[0])), Math.max(1, Math.floor(size[1]))];
}
function effectiveDpr(dpr) {
	const raw = globalThis.devicePixelRatio ?? 1;
	if (Array.isArray(dpr)) return Math.min(dpr[1], Math.max(dpr[0], raw));
	if (typeof dpr === "number") return dpr;
	return raw;
}
function preferredCanvasFormat() {
	return globalThis.navigator?.gpu?.getPreferredCanvasFormat?.() ?? "bgra8unorm";
}
function canvasTextureUsage() {
	const usage = globalThis.GPUTextureUsage;
	return usage ? usage.RENDER_ATTACHMENT | usage.TEXTURE_BINDING | usage.COPY_SRC : void 0;
}
// node_modules/vgpu/dist/indirect.js
/**
* Validation for GPU-read draw/dispatch arguments, split out of `storage.ts` so the encoders can
* check an `indirect` option without linking the storage buffer implementation: `draw()` and
* `compute()` accept indirect arguments, but a program that never passes one — every fullscreen
* effect, for one — should not pay for `storage(gpu, bytes)`.
*
* The check is structural on purpose: it accepts this package's storage facade and anything with
* the same core buffer underneath, which is what `ping-pong` hands out.
*/
/**
* WebGPU indirect argument layouts: drawIndirect reads "a tightly packed block of four 32-bit unsigned integer values
* (16 bytes total)", drawIndexedIndirect "a tightly packed block of five 32-bit values (20 bytes total)" (baseVertex is
* signed), and dispatchWorkgroupsIndirect "a tightly packed block of three 32-bit unsigned integer values (12 bytes total)".
*/
var INDIRECT_METHODS = {
	drawIndirect: {
		bytes: 16,
		args: "4 u32 values: vertexCount, instanceCount, firstVertex, firstInstance"
	},
	drawIndexedIndirect: {
		bytes: 20,
		args: "5 32-bit values: indexCount, instanceCount, firstIndex, baseVertex (signed), firstInstance"
	},
	dispatchWorkgroupsIndirect: {
		bytes: 12,
		args: "3 u32 values: workgroupCountX, workgroupCountY, workgroupCountZ"
	}
};
/**
* Validates an indirect option against the WebGPU rules shared by drawIndirect, drawIndexedIndirect, and
* dispatchWorkgroupsIndirect — "indirectBuffer.usage contains INDIRECT", "indirectOffset + sizeof(<indirect
* parameters>) ≤ indirectBuffer.size", and "indirectOffset is a multiple of 4" — and unwraps the GPUBuffer.
*
* @internal
*/
function resolveIndirect(label, where, value, method) {
	const wrapped = typeof value === "object" && value !== null ? value.buffer : void 0;
	const storage = isStorageBufferFacade(value) ? value : isStorageBufferFacade(wrapped) ? wrapped : void 0;
	if (!storage) throw indirectInvalidError(label, `received ${previewIndirect(value)}; expected a StorageBuffer or { buffer, offset? }.`, where);
	const offset = storage === value ? 0 : value.offset ?? 0;
	if (typeof offset !== "number" || !Number.isInteger(offset) || offset < 0) throw indirectInvalidError(label, `offset must be an integer >= 0; received ${previewIndirect(offset)}.`, where);
	if (offset % 4 !== 0) throw indirectInvalidError(label, `offset must be a multiple of 4 (WebGPU requires "indirectOffset is a multiple of 4"); received ${offset}.`, where);
	if (!storage.buffer.options.usage.includes("indirect")) throw indirectInvalidError(label, `the buffer lacks the "indirect" usage (WebGPU requires "indirectBuffer.usage contains INDIRECT"); create it with storage(gpu, ${storage.size}, { indirect: true }).`, where);
	const { bytes, args } = INDIRECT_METHODS[method];
	if (offset + bytes > storage.size) throw indirectInvalidError(label, `${method} reads ${bytes} bytes (${args}) at offset ${offset}, but offset + ${bytes} = ${offset + bytes} exceeds the buffer size ${storage.size}.`, where);
	return {
		buffer: storage.gpu,
		offset
	};
}
function isStorageBufferFacade(value) {
	return typeof value === "object" && value !== null && "gpu" in value && "size" in value && value.buffer instanceof Buffer;
}
function previewIndirect(value) {
	if (typeof value === "string") return `"${value}"`;
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
// node_modules/vgpu/dist/frame-protocols.js
var FRAME_DRAWABLE = Symbol("vgpu.frame.drawable");
function frameDrawableOf(value) {
	return value?.[FRAME_DRAWABLE];
}
var FRAME_BUNDLE = Symbol("vgpu.frame.bundle");
function frameBundleOf(value) {
	return value?.[FRAME_BUNDLE];
}
var FRAME_PASS_ATTACHMENT = Symbol("vgpu.frame.passAttachment");
function framePassAttachmentOf(value) {
	return typeof value?.[FRAME_PASS_ATTACHMENT] === "function" ? value : void 0;
}
// node_modules/vgpu/dist/sampler.js
/**
* Cached `GPUSampler` for this gpu: identical descriptors return the identical sampler, so bind
* groups keyed on resource identity stay stable across frames.
*
* The cache lives in the gpu's render service — the same one `draw()` and `effect()` use — and is
* created on first use, not at `init()`.
*/
function sampler(gpu, desc) {
	return renderService(liveKernel(gpu, "sampler")).sampler(desc);
}
var nextSamplerId = 1;
function createSamplerCache(device) {
	const byKey = /* @__PURE__ */ new Map();
	const ids = /* @__PURE__ */ new WeakMap();
	return {
		sampler(desc = {}) {
			const key = stableKey(desc);
			let sampler = byKey.get(key);
			if (!sampler) {
				sampler = device.gpu.createSampler(desc);
				byKey.set(key, sampler);
				ids.set(sampler, {
					kind: "sampler",
					id: nextSamplerId++
				});
			}
			return sampler;
		},
		identity(sampler) {
			let id = ids.get(sampler);
			if (!id) {
				id = {
					kind: "sampler",
					id: nextSamplerId++
				};
				ids.set(sampler, id);
			}
			return id;
		}
	};
}
function stableKey(value) {
	if (value === null || typeof value !== "object") return JSON.stringify(value);
	if (Array.isArray(value)) return `[${value.map(stableKey).join(",")}]`;
	const record = value;
	return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableKey(record[key])}`).join(",")}}`;
}
// node_modules/vgpu/dist/render-service.js
/**
* The single lazy render service of a `Gpu`: bind groups, pipelines, shader modules,
* pipeline layouts and samplers.
*
* Every render-family free function (draw, effect, and later scene views) resolves it through
* the same token, so they share one cache set and one identity — no duplicated pipeline stores.
* It is created on first render use and torn down in the kernel's `service` phase, after
* schedulers and resources, before the device.
*/
var renderServiceToken = serviceToken("render-service");
/** Lazily creates the render service of this kernel; repeated calls return the same instance. */
function renderService(kernel) {
	return kernel.service(renderServiceToken, createRenderService);
}
function createRenderService(kernel) {
	const device = kernel.device;
	const binds = createBindGroupCache();
	const pipelines = createPipelineStore(device, {
		errorSink: (error) => kernel.reportError(error),
		registerSettledSource: (source) => kernel.registerSettledSource(source)
	});
	const shaderModules = createShaderModuleCache(device);
	const pipelineLayouts = createPipelineLayoutCache(device);
	const samplers = createSamplerCache(device);
	kernel.own("service", () => {
		pipelines.dispose();
		shaderModules.dispose();
		pipelineLayouts.dispose();
		binds.dispose();
	});
	return {
		binds,
		pipelines,
		shaderModules,
		pipelineLayouts,
		sampler: (desc) => samplers.sampler(desc)
	};
}
// node_modules/vgpu/dist/shader-source.js
/** Normalizes public ring-1 shader inputs to raw WGSL. Strings remain first-class; ShaderSource is the loader artifact. */
function toWgsl(input) {
	if (typeof input === "string") return input;
	if (!isObject(input)) throw malformedShaderSourceError(input);
	if (!("version" in input)) throw malformedShaderSourceError(input);
	if (input.version !== 1) throw malformedShaderSourceError(input);
	const wgsl = input.wgsl;
	if (typeof wgsl !== "string") throw malformedShaderSourceError(input);
	return wgsl;
}
function isObject(value) {
	return typeof value === "object" && value !== null;
}
// node_modules/vgpu/dist/draw.js
/**
* Renderable shader unit of this gpu: a WGSL shader plus its pipeline state, bindings and
* optional geometry. Encode it with `pass.draw(triangle)` or call `triangle.draw(target)`.
*
* Pipelines, bind groups, shader modules and layouts come from the gpu's single render service, so
* two draws with the same shader and target signature share one compiled pipeline — and an
* `effect()` shares that same cache set. Nothing here exists until the first render call: `init()`
* creates no cache.
*/
function draw(gpu, opts) {
	const kernel = liveKernel(gpu, "draw");
	const render = renderService(kernel);
	const shader = toWgsl(opts.shader);
	return new InternalDraw(kernel.device, shader, {
		...opts,
		shader
	}, render.binds, void 0, render.pipelines, render.shaderModules, render.pipelineLayouts, (error) => kernel.reportError(error), (promise) => {
		kernel.trackDelivery(promise);
	});
}
var nextDrawId = 1;
var drawStates = /* @__PURE__ */ new WeakMap();
/** Renderable shader unit with explicit bind layouts, set() ownership, pipeline cache, and R4 group hooks. */
var InternalDraw = class {
	source;
	label;
	#dynamicBindGroupLayouts = /* @__PURE__ */ new Map();
	constructor(device, source, opts, cache = createBindGroupCache(), defaultTarget, pipelineStore = createPipelineStore(device), shaderModules = createShaderModuleCache(device), pipelineLayouts = createPipelineLayoutCache(device), errorSink, trackSettled) {
		this.source = source;
		assertDeviceUsable(device, "Draw.constructor");
		this.label = opts.label ?? "draw";
		const id = nextDrawId++;
		const reflection = reflectSource(source, `${this.label}.wgsl`);
		const entryNames = normalizeEntryOptions(this.label, opts.entry);
		const vertexEntry = selectEntryPoint(this.label, reflection.entryPoints, "vertex", entryNames.vertex, "draw");
		const fragmentEntry = selectEntryPoint(this.label, reflection.entryPoints, "fragment", entryNames.fragment, "draw");
		const entryKey = entryKeyFor(reflection, vertexEntry, fragmentEntry);
		const selectedEntries = [vertexEntry, fragmentEntry].filter((entry) => !!entry);
		const visibility = visibilityForEntries(reflection.bindings, selectedEntries);
		validateStorageStageLimits(device, this.label, reflection.bindings, selectedEntries, visibility);
		const geometry = opts.geometry;
		const inputs = vertexEntry ? entryMetadata(vertexEntry, "inputs", this.label) : [];
		const vertexBufferLayouts = geometry && geometryLayoutResolver in geometry ? geometry[geometryLayoutResolver](inputs, `${this.label}.geometry`) : geometry?.vertexBufferLayouts;
		const bindGroupLayouts = new Map(bindGroupLayoutsForReflection(device, this.label, reflection, visibility));
		const pipelineLayout = pipelineLayouts.get(bindGroupLayouts);
		const shaderModule = shaderModules.get(source, `${this.label}.shader`);
		const recordedIn = createBundleRegistry();
		const fragmentState = normalizeFragmentState(this.label, opts);
		const blendConstantOptions = normalizeBlendConstantOptions(this.label, opts, fragmentState);
		const primitiveOptions = normalizePrimitiveOptions(device, this.label, opts);
		const depthOptions = normalizeDepthOptions(device, this.label, opts);
		const stencilOptions = normalizeStencilOptions(this.label, opts);
		const multisampleOptions = normalizeMultisampleOptions(this.label, opts);
		const constantsOptions = normalizeConstantsOptions(this.label, opts.constants, reflection.overrides, "draw");
		const setCore = createSetCore({
			device,
			label: this.label,
			drawId: id,
			reflection,
			bindGroupLayouts,
			cache,
			onIdentityChange: (change) => recordedIn.markStale({
				kind: "binding-identity",
				drawLabel: this.label,
				...change
			})
		});
		drawStates.set(this, {
			id,
			device,
			opts,
			vertexBufferLayouts,
			cache,
			defaultTarget,
			reflection,
			visibility,
			vertexEntry: vertexEntry?.name ?? "vs_main",
			fragmentEntry: fragmentEntry?.name ?? "fs_main",
			entryKey,
			setCore,
			bindGroupLayouts,
			pipelineLayout,
			shaderModule,
			pipelineStore,
			pipelineLayouts,
			errorSink,
			trackSettled,
			resolvedPipelineKeys: /* @__PURE__ */ new Set(),
			recordedIn,
			...fragmentState,
			...blendConstantOptions,
			...primitiveOptions,
			...depthOptions,
			...stencilOptions,
			...multisampleOptions,
			...constantsOptions
		});
		if (opts.set) this.set(opts.set);
		for (const target of opts.targets ?? []) this.compileSync(target);
	}
	get gpu() {
		const state = drawState(this);
		for (const key of state.resolvedPipelineKeys) {
			const pipeline = state.pipelineStore.getReady(key);
			if (pipeline) return pipeline;
		}
	}
	get targets() {
		return drawState(this).opts.targets;
	}
	/**
	* Frame drawable protocol: a `Frame` encodes through this instead of importing draw.ts, so a
	* program that never draws never pulls this module. The instance is its own protocol object —
	* `encode`, `label` and the depth/stencil metadata below are exactly what a pass needs.
	*/
	get [FRAME_DRAWABLE]() {
		return this;
	}
	/** @internal Frame drawable protocol; see {@link drawWritesDepth}. */
	writesDepth() {
		return drawWritesDepth(this);
	}
	/** @internal Frame drawable protocol; see {@link drawStencilWritingOps}. */
	stencilWritingOps() {
		return drawStencilWritingOps(this);
	}
	set(values) {
		const state = drawState(this);
		assertDeviceUsable(state.device, `${this.label}.set`);
		for (const change of state.setCore.set(values)) state.recordedIn.markStale({
			kind: "binding-identity",
			drawLabel: this.label,
			...change
		});
		return this;
	}
	group(n, bindGroup) {
		const state = drawState(this);
		assertDeviceUsable(state.device, `${this.label}.group`);
		const expectedLayout = this.#dynamicBindGroupLayouts.get(n) ?? this.layout(n);
		const previousIdentity = state.setCore.claimGroup(n, bindGroup, expectedLayout);
		state.recordedIn.markStale({
			kind: "group-claim",
			drawLabel: this.label,
			group: n,
			previousIdentity,
			newIdentity: `claimed-group:${n}`
		});
		return this;
	}
	layout(n, opts = {}) {
		assertDeviceUsable(drawState(this).device, `${this.label}.layout`);
		if (!opts.dynamicOffsets) return drawState(this).setCore.layout(n);
		return this.#dynamicLayout(n);
	}
	#dynamicLayout(group) {
		const state = drawState(this);
		state.setCore.layout(group);
		const existing = this.#dynamicBindGroupLayouts.get(group);
		if (existing) return existing;
		const entries = dynamicEntries(this, group);
		const layout = cachedBindGroupLayout(state.device, `${this.label}.group${group}.dynamic.bgl`, entries);
		this.#dynamicBindGroupLayouts.set(group, layout);
		state.bindGroupLayouts.set(group, layout);
		state.pipelineLayout = state.pipelineLayouts.get(state.bindGroupLayouts);
		return layout;
	}
	/**
	* Encodes and submits this draw as a one-shot render pass.
	*
	* Raw claimed-bind-group validation failures are delivered asynchronously via
	* `gpu.onError` as `VGPU-R4-GROUP-VALIDATION`.
	*/
	draw(arg = {}) {
		assertDeviceUsable(drawState(this).device, `${this.label}.draw`);
		const opts = isTarget(arg) ? { target: arg } : arg;
		const state = drawState(this);
		const target = opts.target ?? state.defaultTarget;
		if (!target) throw targetRequiredError(`${this.label}.draw`);
		assertSurfaceTargetInFrame(target, `${this.label}.draw`);
		const encoder = state.device.gpu.createCommandEncoder();
		const pass = encoder.beginRenderPass(target.renderPassDescriptor());
		const validations = [];
		try {
			this.encode(pass, target, opts, (result) => validations.push(result));
		} catch (error) {
			discardClaimedGroupValidationResults(validations);
			discardClaimedGroupValidationScopes(state.device);
			try {
				pass.end();
			} catch {}
			throw error;
		}
		endRenderPassWithClaimValidation(state.device, pass, validations, validations[0]?.context);
		let commandBuffer;
		const finishContext = validations[0]?.context;
		if (finishContext) pushClaimedGroupValidationScope(state.device, finishContext);
		try {
			commandBuffer = encoder.finish();
		} catch (error) {
			const result = finishContext ? popLastClaimedGroupValidationScope(state.device) : void 0;
			discardClaimedGroupValidationResults(validations);
			if (result) discardClaimedGroupValidationResults([result]);
			const context = result?.context ?? finishContext;
			if (context) {
				reportDrawValidationError(state, context.label, context.group, error);
				return;
			}
			throw error;
		}
		if (finishContext) {
			const result = popLastClaimedGroupValidationScope(state.device);
			if (result) validations[0] = validations[0] ? preferClaimedGroupValidationResult(result, validations[0]) : result;
		}
		const submitContext = validations[0]?.context;
		if (submitContext) pushClaimedGroupValidationScope(state.device, submitContext);
		try {
			state.device.gpu.queue.submit([commandBuffer]);
		} catch (error) {
			const result = submitContext ? popLastClaimedGroupValidationScope(state.device) : void 0;
			discardClaimedGroupValidationResults(validations);
			if (result) discardClaimedGroupValidationResults([result]);
			const context = result?.context ?? submitContext;
			if (context) {
				reportDrawValidationError(state, context.label, context.group, error);
				return;
			}
			throw error;
		}
		if (submitContext) {
			const result = popLastClaimedGroupValidationScope(state.device);
			if (result) validations[0] = validations[0] ? preferClaimedGroupValidationResult(result, validations[0]) : result;
		}
		if (validations.length) {
			const done = claimedGroupValidationDone(state.device, validations, { errorSink: state.errorSink });
			state.trackSettled?.(done);
		}
	}
	encode(pass, target, opts = {}, claimValidation) {
		assertDeviceUsable(drawState(this).device, `${this.label}.encode`);
		const pipeline = this.pipelineFor(target, true);
		if (!pipeline) return;
		pass.setPipeline(pipeline);
		const state = drawState(this);
		if (state.blendConstant) pass.setBlendConstant(state.blendConstant);
		if (state.stencilRef !== void 0) pass.setStencilReference(state.stencilRef);
		for (const binding of state.setCore.bindGroups()) this.#setBindGroup(pass, binding, opts, claimValidation);
		this.#encodeGeometry(pass, opts);
	}
	#setBindGroup(pass, binding, opts, claimValidation) {
		const offsets = offsetsForGroup(opts.offsets, binding.group, binding.offsets);
		if (!binding.claimValidation || !claimValidation) {
			pass.setBindGroup(binding.group, binding.bindGroup, offsets);
			return;
		}
		pushClaimedGroupValidationScope(drawState(this).device, binding.claimValidation);
		try {
			pass.setBindGroup(binding.group, binding.bindGroup, offsets);
		} catch (error) {
			discardLastClaimedGroupValidationScope(drawState(this).device);
			throw claimedGroupNativeValidationError(binding.claimValidation.label, binding.claimValidation.group, error);
		}
		const result = popLastClaimedGroupValidationScope(drawState(this).device);
		if (result) claimValidation(result);
	}
	compile(target) {
		assertDeviceUsable(drawState(this).device, `${this.label}.compile`);
		const { key, signature, signatureKey } = this.#compileKey(target, `${this.label}.compile`);
		return drawState(this).pipelineStore.getAsync(key, () => this.#createPipelineAsync(signature), {
			where: `${this.label}.compile`,
			signature: signatureKey
		}).then(() => {
			assertDeviceUsable(drawState(this).device, `${this.label}.compile`);
			drawState(this).resolvedPipelineKeys.add(key);
			return this;
		});
	}
	compileSync(target) {
		assertDeviceUsable(drawState(this).device, `${this.label}.compileSync`);
		const { key, signature, signatureKey } = this.#compileKey(target, `${this.label}.compileSync`);
		if (drawState(this).pipelineStore.getSync(key, () => this.#createPipeline(signature), {
			where: `${this.label}.compileSync`,
			signature: signatureKey
		})) drawState(this).resolvedPipelineKeys.add(key);
		return this;
	}
	pipelineFor(target, allowSurface = false) {
		assertDeviceUsable(drawState(this).device, `${this.label}.pipelineFor`);
		const { key, signature, signatureKey } = this.#compileKey(target, `${this.label}.pipelineFor`, allowSurface);
		const pipeline = drawState(this).pipelineStore.getSync(key, () => this.#createPipeline(signature), {
			where: `${this.label}.pipelineFor`,
			signature: signatureKey
		});
		if (pipeline) drawState(this).resolvedPipelineKeys.add(key);
		return pipeline;
	}
	pipelineForAsync(target) {
		assertDeviceUsable(drawState(this).device, `${this.label}.pipelineForAsync`);
		const { key, signature, signatureKey } = this.#compileKey(target, `${this.label}.pipelineForAsync`);
		return drawState(this).pipelineStore.getAsync(key, () => this.#createPipelineAsync(signature), {
			where: `${this.label}.pipelineForAsync`,
			signature: signatureKey
		}).then((pipeline) => {
			assertDeviceUsable(drawState(this).device, `${this.label}.pipelineForAsync`);
			drawState(this).resolvedPipelineKeys.add(key);
			return pipeline;
		});
	}
	#compileKey(target, where, allowSurface = false) {
		const signature = this.#signatureForKeyTarget(target, where, allowSurface);
		return {
			signature,
			signatureKey: signatureKeyOf(signature),
			key: this.#pipelineKey(signature)
		};
	}
	#signatureForKeyTarget(target, where, allowSurface = false) {
		const state = drawState(this);
		const resolvedTarget = target ?? state.defaultTarget;
		if (!resolvedTarget) throw targetRequiredError(where);
		if (!allowSurface) assertSurfaceTargetInFrame(resolvedTarget, where);
		const signature = normalizeSignature(resolvedTarget);
		validateTargetSignature(signature, where);
		if (state.colorStates && state.colorStates.length !== signature.colors.length) throw colorsInvalidError(this.label, `expected one entry per color attachment; colors has ${state.colorStates.length}, but the target signature has ${signature.colors.length}.`, where);
		if (state.multisampleState?.alphaToCoverageEnabled && (signature.sampleCount ?? 1) <= 1) throw multisampleInvalidError(this.label, `alphaToCoverage requires a multisampled target, but the target signature has sampleCount ${signature.sampleCount ?? 1}; create the target with msaa: true.`, where);
		if ((state.stencilState || state.stencilRef !== void 0) && !hasStencilAspect(signature.depth)) throw stencilInvalidError(this.label, `stencil requires a depth format with a stencil aspect, but the target signature has ${signature.depth ? `"${signature.depth}"` : "no depth"}; create the target with depth: "depth24plus-stencil8".`, where);
		return signature;
	}
	#pipelineKey(signature) {
		const state = drawState(this);
		const geometry = state.opts.geometry;
		return pipelineKeyOf({
			module: state.shaderModule,
			pipelineLayout: state.pipelineLayout,
			vertexBufferLayouts: state.vertexBufferLayouts,
			signature,
			fragmentKey: state.fragmentKey,
			topology: geometry?.topology,
			stripIndexFormat: stripIndexFormatFor(geometry),
			cullMode: state.cullMode,
			frontFace: state.frontFace,
			unclippedDepth: state.unclippedDepth,
			depthKey: state.depthKey,
			stencilKey: state.stencilKey,
			multisampleKey: state.multisampleKey,
			constantsKey: state.constantsKey,
			entryKey: state.entryKey
		});
	}
	#encodeGeometry(pass, callOpts = {}) {
		const geometry = drawState(this).opts.geometry;
		if (geometry?.vertexBuffers) geometry.vertexBuffers.forEach((buffer, index) => pass.setVertexBuffer(index, buffer));
		if (callOpts.indirect !== void 0) return this.#encodeIndirect(pass, geometry, callOpts);
		const counts = resolveDrawCounts(this.label, geometry, drawState(this).opts, callOpts);
		if (!geometry?.indexBuffer) return pass.draw(counts.vertexCount, counts.instanceCount, counts.firstVertex, counts.firstInstance);
		pass.setIndexBuffer(geometry.indexBuffer, geometry.indexFormat ?? "uint32");
		pass.drawIndexed(counts.indexCount, counts.instanceCount, counts.firstIndex, counts.baseVertex, counts.firstInstance);
	}
	/**
	* The GPU reads the draw arguments from the buffer, so per-call counts alongside indirect are dead options and throw.
	* A non-zero firstInstance in the buffered arguments cannot be validated on the CPU; per WebGPU, it "must be 0,
	* unless the 'indirect-first-instance' feature is enabled", otherwise the indirect call "will be treated as a no-op".
	*/
	#encodeIndirect(pass, geometry, callOpts) {
		const where = `${this.label}.draw`;
		const conflict = INDIRECT_CONFLICT_FIELDS.find((field) => callOpts[field] !== void 0);
		if (conflict !== void 0) throw indirectInvalidError(this.label, `indirect cannot be combined with ${conflict} in the same call; the GPU reads the draw arguments from the buffer, so the CPU-side value would be ignored.`, where);
		const indexed = !!geometry?.indexBuffer;
		const { buffer, offset } = resolveIndirect(this.label, where, callOpts.indirect, indexed ? "drawIndexedIndirect" : "drawIndirect");
		if (!indexed) return pass.drawIndirect(buffer, offset);
		pass.setIndexBuffer(geometry.indexBuffer, geometry.indexFormat ?? "uint32");
		pass.drawIndexedIndirect(buffer, offset);
	}
	#createPipeline(signature) {
		const state = drawState(this);
		return state.device.gpu.createRenderPipeline({
			label: `${this.label}.pipeline`,
			layout: state.pipelineLayout,
			vertex: {
				module: state.shaderModule,
				entryPoint: state.vertexEntry,
				buffers: [...state.vertexBufferLayouts ?? []],
				...state.constants ? { constants: state.constants } : {}
			},
			fragment: {
				module: state.shaderModule,
				entryPoint: state.fragmentEntry,
				targets: fragmentTargets(signature, state),
				...state.constants ? { constants: state.constants } : {}
			},
			primitive: primitiveState(state.opts.geometry, state.cullMode, state.frontFace, state.unclippedDepth),
			depthStencil: depthStencilState(signature, state),
			multisample: multisampleStateFor(signature, state)
		});
	}
	#createPipelineAsync(signature) {
		const state = drawState(this);
		return state.device.gpu.createRenderPipelineAsync({
			label: `${this.label}.pipeline`,
			layout: state.pipelineLayout,
			vertex: {
				module: state.shaderModule,
				entryPoint: state.vertexEntry,
				buffers: [...state.vertexBufferLayouts ?? []],
				...state.constants ? { constants: state.constants } : {}
			},
			fragment: {
				module: state.shaderModule,
				entryPoint: state.fragmentEntry,
				targets: fragmentTargets(signature, state),
				...state.constants ? { constants: state.constants } : {}
			},
			primitive: primitiveState(state.opts.geometry, state.cullMode, state.frontFace, state.unclippedDepth),
			depthStencil: depthStencilState(signature, state),
			multisample: multisampleStateFor(signature, state)
		});
	}
};
function validateStorageStageLimits(device, label, bindings, entries, visibility) {
	const limits = device.limits;
	for (const [stage, flag, limitName] of [[
		"vertex",
		1,
		"maxStorageBuffersInVertexStage"
	], [
		"fragment",
		2,
		"maxStorageBuffersInFragmentStage"
	]]) {
		const entry = entries.find((item) => item.stage === stage);
		if (!entry) continue;
		const used = bindings.filter((binding) => binding.bindingLayout?.kind === "buffer" && binding.bindingLayout.buffer.type !== "uniform" && visibility(binding) & flag);
		const limit = limits[limitName] ?? limits.maxStorageBuffersPerShaderStage;
		if (limit !== void 0 && used.length > limit) throw storageStageLimitError(label, stage, entry.name, used.length, limit, used);
	}
}
var INDIRECT_CONFLICT_FIELDS = [
	"vertices",
	"indices",
	"instances",
	"firstVertex",
	"firstIndex",
	"baseVertex",
	"firstInstance"
];
function fragmentTargets(signature, state) {
	return signature.colors.map((format, index) => {
		const overrides = state.colorStates?.[index];
		const blendState = overrides?.blendState ?? state.blendState;
		const writeMask = overrides?.writeMask ?? state.writeMask;
		const target = { format };
		if (blendState) target.blend = blendState;
		if (writeMask !== void 0) target.writeMask = writeMask;
		return target;
	});
}
function resolveDrawCounts(label, geometry, drawOpts, callOpts) {
	validateOptionalDrawCount(label, "DrawOptions.instances", drawOpts.instances);
	validateOptionalDrawCount(label, "DrawOptions.vertices", drawOpts.vertices);
	validateOptionalDrawCount(label, "DrawOptions.firstInstance", drawOpts.firstInstance);
	validateOptionalDrawCount(label, "DrawCallOptions.instances", callOpts.instances);
	validateOptionalGeometryRange(label, "DrawCallOptions.vertices", callOpts.vertices);
	validateOptionalGeometryRange(label, "DrawCallOptions.indices", callOpts.indices);
	validateOptionalGeometryRange(label, "DrawCallOptions.firstVertex", callOpts.firstVertex);
	validateOptionalGeometryRange(label, "DrawCallOptions.firstIndex", callOpts.firstIndex);
	validateOptionalGeometryRange(label, "DrawCallOptions.baseVertex", callOpts.baseVertex);
	validateOptionalDrawCount(label, "DrawCallOptions.firstInstance", callOpts.firstInstance);
	validateOptionalDrawCount(label, "GeometryLike.vertexCount", geometry?.vertexCount);
	validateOptionalDrawCount(label, "GeometryLike.indexCount", geometry?.indexCount);
	validateOptionalDrawCount(label, "GeometryLike.instanceCount", geometry?.instanceCount);
	validateOptionalGeometryRange(label, "GeometryLike.firstVertex", geometry?.firstVertex);
	validateOptionalGeometryRange(label, "GeometryLike.firstIndex", geometry?.firstIndex);
	validateOptionalGeometryRange(label, "GeometryLike.baseVertex", geometry?.baseVertex);
	const indexed = !!geometry?.indexBuffer;
	const parent = geometry?.geometry ?? (geometry && geometryLayoutResolver in geometry ? geometry : void 0);
	const firstVertex = callOpts.firstVertex ?? geometry?.firstVertex ?? 0;
	const vertexCount = callOpts.vertices ?? geometry?.vertexCount ?? drawOpts.vertices ?? 3;
	const firstIndex = callOpts.firstIndex ?? geometry?.firstIndex ?? 0;
	const indexCount = callOpts.indices ?? geometry?.indexCount ?? 0;
	const baseVertex = callOpts.baseVertex ?? geometry?.baseVertex ?? 0;
	if (indexed) validateDrawInterval(label, "index", firstIndex, indexCount, parent?.indexCount);
	else if (callOpts.indices !== void 0 || callOpts.firstIndex !== void 0 || callOpts.baseVertex !== void 0) throw meshRangeInvalidError(`${label}.draw`, "Index range needs an indexed geometry.");
	if (!indexed) validateDrawInterval(label, "vertex", firstVertex, vertexCount, parent?.vertexCount);
	return {
		instanceCount: callOpts.instances ?? drawOpts.instances ?? geometry?.instanceCount ?? 1,
		firstInstance: callOpts.firstInstance ?? drawOpts.firstInstance ?? 0,
		vertexCount,
		firstVertex,
		indexCount,
		firstIndex,
		baseVertex
	};
}
/** Single source of truth for the descriptor's stripIndexFormat, shared with the pipeline cache key. */
function stripIndexFormatFor(geometry) {
	const topology = geometry?.topology ?? "triangle-list";
	return geometry?.stripIndexFormat ?? (topology.endsWith("strip") ? geometry?.indexFormat : void 0);
}
function primitiveState(geometry, cullMode, frontFace, unclippedDepth) {
	const topology = geometry?.topology ?? "triangle-list";
	const stripIndexFormat = stripIndexFormatFor(geometry);
	const state = stripIndexFormat ? {
		topology,
		stripIndexFormat
	} : { topology };
	if (cullMode !== void 0) state.cullMode = cullMode;
	if (frontFace !== void 0) state.frontFace = frontFace;
	if (unclippedDepth) state.unclippedDepth = true;
	return state;
}
function validateDrawInterval(label, kind, first, count, max) {
	if (max === void 0 || first + count <= max) return;
	throw meshRangeInvalidError(`${label}.draw`, `${kind} range [${first}, ${first + count}) exceeds parent geometry ${kind} count ${max}.`);
}
function validateOptionalGeometryRange(label, field, value) {
	if (value === void 0 || Number.isInteger(value) && value >= 0) return;
	throw meshRangeInvalidError(`${label}.draw`, `${field} must be an integer >= 0; received ${String(value)}.`);
}
function validateOptionalDrawCount(label, field, value) {
	if (value === void 0) return;
	if (Number.isInteger(value) && value >= 0) return;
	throw new VGPUError({
		code: "VGPU-R1-DRAW-COUNT",
		message: `${field} of '${label}' must be an integer >= 0; received ${String(value)}. Use 0 only when you want to issue a valid draw with no vertices/instances.`,
		where: `${label}.draw`
	});
}
function normalizeFragmentState(label, opts) {
	const blendState = opts.blend === void 0 ? void 0 : normalizeBlend(label, opts.blend);
	const writeMask = opts.writeMask === void 0 ? void 0 : normalizeWriteMask(label, opts.writeMask);
	const colorStates = opts.colors === void 0 ? void 0 : normalizeColorStates(label, opts.colors);
	return {
		blendState,
		writeMask,
		colorStates,
		fragmentKey: colorStates ? `${fragmentKeyFor(blendState, writeMask)}@${colorStates.map(colorStateKeyFor).join("@")}` : blendState || writeMask !== void 0 ? fragmentKeyFor(blendState, writeMask) : void 0
	};
}
function normalizeColorStates(label, value) {
	if (!Array.isArray(value)) throw colorsInvalidError(label, `colors must be an array; received ${preview(value)}.`);
	return value.map((entry, index) => {
		if (entry === null || entry === void 0) return null;
		if (typeof entry !== "object" || Array.isArray(entry)) throw colorsInvalidError(label, `colors[${index}] must be null or { blend?, writeMask? }; received ${preview(entry)}.`);
		const blendState = entry.blend === void 0 ? void 0 : normalizeBlend(`${label}.colors[${index}]`, entry.blend);
		const writeMask = entry.writeMask === void 0 ? void 0 : normalizeWriteMask(`${label}.colors[${index}]`, entry.writeMask);
		if (!blendState && writeMask === void 0) return null;
		return {
			blendState,
			writeMask
		};
	});
}
function normalizeBlend(label, value) {
	if (value === "alpha") return blendState({
		src: "src-alpha",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (value === "premultiplied") return blendState({
		src: "one",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (value === "additive") return blendState({
		src: "one",
		dst: "one"
	}, {
		src: "one",
		dst: "one"
	});
	if (typeof value !== "object" || value === null || !validBlendComponent(value.color)) throw blendInvalidError(label, value);
	const color = value.color;
	const alpha = value.alpha;
	if (alpha !== void 0 && !validBlendComponent(alpha)) throw blendInvalidError(label, value);
	return blendState(color, alpha ?? color);
}
function validBlendComponent(value) {
	return typeof value === "object" && value !== null && typeof value.src === "string" && typeof value.dst === "string";
}
function blendState(color, alpha) {
	return {
		color: blendComponent(color),
		alpha: blendComponent(alpha)
	};
}
function blendComponent(component) {
	return {
		srcFactor: component.src,
		dstFactor: component.dst,
		operation: component.op ?? "add"
	};
}
function normalizeBlendConstantOptions(label, opts, fragmentState) {
	if (opts.blendConstant === void 0) return {};
	const value = opts.blendConstant;
	if (!Array.isArray(value) || value.length !== 4 || value.some((component) => typeof component !== "number" || !Number.isFinite(component))) throw blendConstantInvalidError(label, `received ${preview(value)}; expected [r, g, b, a] finite numbers.`);
	if (!effectiveBlendStates(fragmentState).some((blend) => blend && usesConstantBlendFactor(blend))) throw blendConstantInvalidError(label, `no color target's effective blend uses a "constant"/"one-minus-constant" factor (colors[i].blend replaces the top-level blend for that target), so blendConstant would have no effect.`);
	return { blendConstant: {
		r: value[0],
		g: value[1],
		b: value[2],
		a: value[3]
	} };
}
/** Blend state each color target ends up with: the per-target override when it carries one, else the top-level blend (mirrors fragmentTargets). */
function effectiveBlendStates(fragmentState) {
	if (!fragmentState.colorStates) return [fragmentState.blendState];
	return fragmentState.colorStates.map((entry) => entry?.blendState ?? fragmentState.blendState);
}
function usesConstantBlendFactor(blend) {
	return [
		blend.color.srcFactor,
		blend.color.dstFactor,
		blend.alpha.srcFactor,
		blend.alpha.dstFactor
	].some((factor) => factor === "constant" || factor === "one-minus-constant");
}
function normalizeEntryOptions(label, value) {
	if (value === void 0) return {};
	if (typeof value !== "object" || value === null || Array.isArray(value)) throw entryInvalidError(label, `received ${preview(value)}; expected { vertex?, fragment? } entry point names.`);
	return value;
}
function entryKeyFor(reflection, vertexEntry, fragmentEntry) {
	const firstVertex = reflection.entryPoints.find((entry) => entry.stage === "vertex");
	const firstFragment = reflection.entryPoints.find((entry) => entry.stage === "fragment");
	if (vertexEntry === firstVertex && fragmentEntry === firstFragment) return void 0;
	return `en~${vertexEntry?.name ?? ""}~${fragmentEntry?.name ?? ""}`;
}
function normalizePrimitiveOptions(device, label, opts) {
	return {
		cullMode: opts.cull === void 0 ? void 0 : normalizeCull(label, opts.cull),
		frontFace: opts.frontFace === void 0 ? void 0 : normalizeFrontFace(label, opts.frontFace),
		unclippedDepth: opts.unclippedDepth === void 0 ? void 0 : normalizeUnclippedDepth(device, label, opts.unclippedDepth)
	};
}
function normalizeUnclippedDepth(device, label, value) {
	if (typeof value !== "boolean") throw unclippedDepthInvalidError(label, `received ${preview(value)}; expected a boolean.`);
	if (!value) return void 0;
	if (!device.features.has("depth-clip-control")) throw unclippedDepthInvalidError(label, `the device lacks the "depth-clip-control" feature; request it at init: init({ requiredFeatures: ["depth-clip-control"] }) on an adapter that supports it.`);
	return true;
}
function normalizeCull(label, value) {
	if (value === "none" || value === "front" || value === "back") return value;
	throw cullInvalidError(label, value);
}
function normalizeFrontFace(label, value) {
	if (value === "ccw" || value === "cw") return value;
	throw frontFaceInvalidError(label, value);
}
var DEFAULT_DEPTH_STATE = {
	depthWriteEnabled: true,
	depthCompare: "less-equal"
};
var DEPTH_COMPARE_FUNCTIONS = [
	"never",
	"less",
	"equal",
	"less-equal",
	"greater",
	"not-equal",
	"greater-equal",
	"always"
];
var I32_MIN = -0x80000000;
var I32_MAX = 0x7fffffff;
function depthStencilState(signature, state) {
	if (!signature.depth) return void 0;
	return {
		format: signature.depth,
		...state.depthState ?? DEFAULT_DEPTH_STATE,
		...state.stencilState ?? {}
	};
}
function normalizeDepthOptions(device, label, opts) {
	if (opts.depth === void 0) return {};
	const depthState = normalizeDepth(device, label, opts.depth, opts.geometry?.topology ?? "triangle-list");
	return {
		depthState,
		depthKey: depthKeyFor(depthState)
	};
}
function normalizeDepth(device, label, value, topology) {
	if (value === false) return {
		depthWriteEnabled: false,
		depthCompare: "always"
	};
	if (typeof value !== "object" || value === null) throw depthInvalidError(label, `received ${preview(value)}.`);
	if (value.write !== void 0 && typeof value.write !== "boolean") throw depthInvalidError(label, `write must be a boolean; received ${preview(value.write)}.`);
	if (value.compare !== void 0 && !DEPTH_COMPARE_FUNCTIONS.includes(value.compare)) throw depthInvalidError(label, `compare must be a GPUCompareFunction; received ${preview(value.compare)}.`);
	if (value.bias !== void 0 && !Number.isInteger(value.bias)) throw depthInvalidError(label, `bias must be an integer (WebGPU depthBias is i32); received ${preview(value.bias)}.`);
	if (value.bias !== void 0 && (value.bias < I32_MIN || value.bias > I32_MAX)) throw depthInvalidError(label, `bias must fit in the i32 range [${I32_MIN}, ${I32_MAX}] (WebGPU depthBias is i32); received ${preview(value.bias)}.`);
	if (value.biasSlopeScale !== void 0 && !Number.isFinite(value.biasSlopeScale)) throw depthInvalidError(label, `biasSlopeScale must be a finite number; received ${preview(value.biasSlopeScale)}.`);
	if (value.biasClamp !== void 0 && !Number.isFinite(value.biasClamp)) throw depthInvalidError(label, `biasClamp must be a finite number; received ${preview(value.biasClamp)}.`);
	const bias = value.bias ?? 0;
	const biasSlopeScale = value.biasSlopeScale ?? 0;
	const biasClamp = value.biasClamp ?? 0;
	if ((bias !== 0 || biasSlopeScale !== 0 || biasClamp !== 0) && !topology.startsWith("triangle")) throw depthInvalidError(label, `bias, biasSlopeScale, and biasClamp must be 0 for "${topology}" topology.`);
	if (biasClamp !== 0 && device.isCompatibilityMode) throw depthInvalidError(label, `biasClamp must be 0 on a compatibility-mode device; received ${preview(value.biasClamp)}.`);
	return {
		depthWriteEnabled: value.write ?? true,
		depthCompare: value.compare ?? "less-equal",
		...bias !== 0 ? { depthBias: bias } : {},
		...biasSlopeScale !== 0 ? { depthBiasSlopeScale: biasSlopeScale } : {},
		...biasClamp !== 0 ? { depthBiasClamp: biasClamp } : {}
	};
}
function depthKeyFor(state) {
	return `${state.depthWriteEnabled ? 1 : 0}~${state.depthCompare}~${state.depthBias ?? 0}~${state.depthBiasSlopeScale ?? 0}~${state.depthBiasClamp ?? 0}`;
}
var STENCIL_OPERATIONS = [
	"keep",
	"zero",
	"replace",
	"invert",
	"increment-clamp",
	"decrement-clamp",
	"increment-wrap",
	"decrement-wrap"
];
function normalizeStencilOptions(label, opts) {
	if (opts.stencil === void 0) return {};
	const value = opts.stencil;
	if (typeof value !== "object" || value === null || Array.isArray(value)) throw stencilInvalidError(label, `received ${preview(value)}; expected { front?, back?, readMask?, writeMask?, ref? }.`);
	const front = value.front === void 0 ? void 0 : normalizeStencilFace(label, "front", value.front);
	const back = value.back === void 0 ? void 0 : normalizeStencilFace(label, "back", value.back);
	validateStencilValue(label, "readMask", value.readMask);
	validateStencilValue(label, "writeMask", value.writeMask);
	validateStencilValue(label, "ref", value.ref);
	const stencilState = {
		...front ? { stencilFront: front } : {},
		...back ?? front ? { stencilBack: back ?? { ...front } } : {},
		...value.readMask !== void 0 ? { stencilReadMask: value.readMask } : {},
		...value.writeMask !== void 0 ? { stencilWriteMask: value.writeMask } : {}
	};
	const hasPipelineState = stencilState.stencilFront !== void 0 || stencilState.stencilBack !== void 0 || stencilState.stencilReadMask !== void 0 || stencilState.stencilWriteMask !== void 0;
	if (!hasPipelineState && value.ref === void 0) return {};
	return {
		...hasPipelineState ? {
			stencilState,
			stencilKey: stencilKeyFor(stencilState)
		} : {},
		...value.ref !== void 0 ? { stencilRef: value.ref } : {}
	};
}
function normalizeStencilFace(label, field, value) {
	if (typeof value !== "object" || value === null || Array.isArray(value)) throw stencilInvalidError(label, `${field} must be a { compare?, fail?, depthFail?, pass? } object; received ${preview(value)}.`);
	if (value.compare !== void 0 && !DEPTH_COMPARE_FUNCTIONS.includes(value.compare)) throw stencilInvalidError(label, `${field}.compare must be a GPUCompareFunction; received ${preview(value.compare)}.`);
	for (const [name, op] of [
		["fail", value.fail],
		["depthFail", value.depthFail],
		["pass", value.pass]
	]) if (op !== void 0 && !STENCIL_OPERATIONS.includes(op)) throw stencilInvalidError(label, `${field}.${name} must be a GPUStencilOperation; received ${preview(op)}.`);
	return {
		compare: value.compare ?? "always",
		failOp: value.fail ?? "keep",
		depthFailOp: value.depthFail ?? "keep",
		passOp: value.pass ?? "keep"
	};
}
function validateStencilValue(label, field, value) {
	if (value === void 0) return;
	if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 0xffffffff) throw stencilInvalidError(label, `${field} must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue is u32); received ${preview(value)}.`);
}
function stencilKeyFor(state) {
	return `st~${stencilFaceKeyFor(state.stencilFront)}~${stencilFaceKeyFor(state.stencilBack)}~${state.stencilReadMask ?? 0xffffffff}~${state.stencilWriteMask ?? 0xffffffff}`;
}
function stencilFaceKeyFor(face) {
	if (!face) return "default";
	return `${face.compare},${face.failOp},${face.depthFailOp},${face.passOp}`;
}
function multisampleStateFor(signature, state) {
	return {
		count: signature.sampleCount ?? 1,
		...state.multisampleState ?? {}
	};
}
function normalizeMultisampleOptions(label, opts) {
	if (opts.multisample === void 0) return {};
	const value = opts.multisample;
	if (typeof value !== "object" || value === null || Array.isArray(value)) throw multisampleInvalidError(label, `received ${preview(value)}; expected { alphaToCoverage?, mask? }.`);
	if (value.alphaToCoverage !== void 0 && typeof value.alphaToCoverage !== "boolean") throw multisampleInvalidError(label, `alphaToCoverage must be a boolean; received ${preview(value.alphaToCoverage)}.`);
	if (value.mask !== void 0 && (typeof value.mask !== "number" || !Number.isInteger(value.mask) || value.mask < 0 || value.mask > 0xffffffff)) throw multisampleInvalidError(label, `mask must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUSampleMask is u32); received ${preview(value.mask)}.`);
	const multisampleState = {
		...value.alphaToCoverage !== void 0 ? { alphaToCoverageEnabled: value.alphaToCoverage } : {},
		...value.mask !== void 0 ? { mask: value.mask } : {}
	};
	if (multisampleState.alphaToCoverageEnabled === void 0 && multisampleState.mask === void 0) return {};
	return {
		multisampleState,
		multisampleKey: multisampleKeyFor(multisampleState)
	};
}
function multisampleKeyFor(state) {
	return `ms~${state.alphaToCoverageEnabled ? 1 : 0}~${state.mask ?? 0xffffffff}`;
}
function normalizeWriteMask(label, value) {
	if (!Array.isArray(value)) throw writeMaskInvalidError(label, preview(value));
	let mask = 0;
	for (const channel of value) if (channel === "r") mask |= 1;
	else if (channel === "g") mask |= 2;
	else if (channel === "b") mask |= 4;
	else if (channel === "a") mask |= 8;
	else throw writeMaskInvalidError(label, preview(channel));
	return mask;
}
function fragmentKeyFor(blend, mask) {
	return `${blendKeyFor(blend)};${mask ?? 15}`;
}
function blendKeyFor(blend) {
	if (!blend) return "none;none";
	const c = blend.color;
	const a = blend.alpha;
	return `${c.srcFactor},${c.dstFactor},${c.operation};${a.srcFactor},${a.dstFactor},${a.operation}`;
}
function colorStateKeyFor(state) {
	if (!state) return "inherit";
	return `${state.blendState ? blendKeyFor(state.blendState) : "inherit"};${state.writeMask ?? "inherit"}`;
}
function preview(value) {
	if (typeof value === "string") return `"${value}"`;
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
/**
* FramePass uses this to pre-validate draws against read-only depth passes. Mirrors the WebGPU
* [[writesDepth]] pipeline slot: "If depthStencil.depthWriteEnabled is provided: Set
* pipeline.[[writesDepth]] to depthStencil.depthWriteEnabled." — vgpu always provides it on depth
* targets, defaulting to true.
*/
function drawWritesDepth(draw) {
	return (drawState(draw).depthState ?? DEFAULT_DEPTH_STATE).depthWriteEnabled;
}
/**
* Stencil ops that make this draw write stencil, e.g. `front.pass: "replace"`; empty when the draw
* cannot write stencil. FramePass uses this to pre-validate draws against read-only stencil passes.
* Mirrors the WebGPU [[writesStencil]] computation: only when "depthStencil.stencilWriteMask is not 0",
* a face op is "not \"keep\"", and the face is not culled ("If cullMode is not \"front\", and any of
* stencilFront.passOp, stencilFront.depthFailOp, or stencilFront.failOp is not \"keep\"" — and the
* mirrored rule for stencilBack with "back") does the pipeline write stencil.
*/
function drawStencilWritingOps(draw) {
	const state = drawState(draw);
	const stencil = state.stencilState;
	if (!stencil || stencil.stencilWriteMask === 0) return [];
	const cullMode = state.cullMode ?? "none";
	const ops = [];
	const collect = (faceName, face) => {
		if (!face) return;
		for (const [name, op] of [
			["fail", face.failOp],
			["depthFail", face.depthFailOp],
			["pass", face.passOp]
		]) if (op !== void 0 && op !== "keep") ops.push(`${faceName}.${name}: "${op}"`);
	};
	if (cullMode !== "front") collect("front", stencil.stencilFront);
	if (cullMode !== "back") collect("back", stencil.stencilBack);
	return ops;
}
function drawState(draw) {
	const state = drawStates.get(draw);
	if (!state) throw new TypeError("Invalid Draw instance");
	return state;
}
function reportDrawValidationError(state, label, group, cause) {
	const delivery = (async () => {
		await submittedWorkDone(state.device);
		assertDeviceUsable(state.device, `${label}.validation`);
		const error = claimedGroupNativeValidationError(label, group, cause);
		if (state.errorSink) await state.errorSink(error);
		else console.error(error);
	})();
	state.trackSettled?.(delivery);
	return delivery;
}
function createBundleRegistry() {
	const set = /* @__PURE__ */ new Set();
	return {
		add(bundle) {
			set.add(bundle);
		},
		delete(bundle) {
			set.delete(bundle);
		},
		list() {
			return [...set];
		},
		markStale(event) {
			for (const bundle of set) bundle.markStale(event);
		}
	};
}
function offsetsForGroup(offsets, group, fallback) {
	if (!offsets) return fallback;
	if (Array.isArray(offsets)) return offsets;
	return offsets[group] ?? fallback;
}
function dynamicEntries(draw, group) {
	const state = drawState(draw);
	return bindGroupLayoutEntriesForGroup(state.reflection.bindings, group, state.visibility).map(dynamicEntry);
}
function dynamicEntry(entry) {
	if (!entry.buffer) return entry;
	return {
		...entry,
		buffer: {
			...entry.buffer,
			hasDynamicOffset: true
		}
	};
}
function assertSurfaceTargetInFrame(target, where) {
	if (isSurface(target) && !isFrameActive()) throw surfaceNotInFrameError(where);
}
// node_modules/vgpu/dist/frame.js
/**
* Opens a frame on `gpu`: advances the frame clock, runs `cb` against a fresh command encoder and
* submits it when the callback returns (or on the way out of a throw).
*
* Without a callback the frame is yours: encode passes at your own pace and finish it with
* `frame.submit()` or `frame.cancel()` — an unfinished frame holds every retain its passes took.
* Frames are not reentrant: opening one from inside another (or from a surface resize callback)
* throws `VGPU-FRAME-REENTRANT`.
*/
function frame(gpu, cb) {
	return frameRunner(liveKernel(gpu, "frame")).frame(cb);
}
/**
* One runner per gpu: it carries the reentrancy guard, the frame clock and the loop registrations,
* so `frame()` and `frameLoop()` share the same state. Created on the first frame, never at `init()`.
*/
var frameRunnerToken = serviceToken("frame-runner");
function frameRunner(kernel) {
	return kernel.service(frameRunnerToken, (self) => {
		const state = frameState(self);
		return new FrameRunner(() => {
			let release = () => {};
			const frame = new Frame(self.device, void 0, (error) => self.reportError(error), (promise) => {
				self.trackDelivery(promise);
			}, () => release());
			release = self.own("scheduler", () => frame.cancel());
			return frame;
		}, () => state.tick(), (handle) => self.own("scheduler", () => handle.stop()));
	});
}
var Frame = class {
	device;
	defaultTarget;
	errorSink;
	trackSettled;
	releaseLifecycle;
	/**
	* Resolves after submitted GPU work completes and raw claimed-bind-group
	* validation has been delivered to `gpu.onError`.
	*
	* This is a completion/timing signal only; it never rejects and is not an error
	* channel.
	*/
	done = Promise.resolve();
	#encoder;
	#validations = [];
	/**
	* Everything a pass of this frame attached, as opaque {@link FrameOwner}s: timers and
	* visibilities today, scene view generations later. The frame never learns what they are — it
	* only guarantees each one sees exactly one `frameSubmitted` or `frameAbandoned`.
	*/
	#owners = /* @__PURE__ */ new Set();
	/**
	* Owners whose per-frame bookkeeping a failed pass invalidated: their frame is neither finalized
	* nor read back, so a throwing pass callback cannot leave a phantom result. Kept alongside the
	* live set so a later pass re-attaching the same instance in this frame stays dropped too — the
	* failed pass's span/slots are still in that instance's frame bookkeeping.
	*/
	#discardedOwners = /* @__PURE__ */ new Set();
	#submitted = false;
	#canceled = false;
	#passActive = false;
	constructor(device, defaultTarget, errorSink, trackSettled, releaseLifecycle) {
		this.device = device;
		this.defaultTarget = defaultTarget;
		this.errorSink = errorSink;
		this.trackSettled = trackSettled;
		this.releaseLifecycle = releaseLifecycle;
		assertDeviceUsable(device, "Frame.constructor");
		this.#encoder = device.gpu.createCommandEncoder({ label: "vgpu.frame" });
	}
	pass(target, body) {
		if (this.#canceled) throw frameCanceledError("Frame.pass");
		assertDeviceUsable(this.device, "Frame.pass");
		const targetOnly = isTarget(target);
		const cb = typeof body === "function" ? body : (p) => p.draw(body);
		const resolvedTarget = targetOnly ? target : target.target ?? this.defaultTarget;
		if (!resolvedTarget) throw targetRequiredError("Frame.pass");
		if (isSurface(resolvedTarget) && this.#submitted) throw surfaceNotInFrameError("Frame.pass");
		const clear = targetOnly ? void 0 : target.clear;
		const preserve = clear === false;
		if (preserve && resolvedTarget.sampleCount === 4) throw passPreserveMsaaError();
		const clearDepth = targetOnly ? void 0 : target.clearDepth;
		if (clearDepth !== void 0) {
			if (typeof clearDepth !== "number" || !(clearDepth >= 0 && clearDepth <= 1)) throw passClearDepthInvalidError(clearDepth);
			if (preserve) throw passPreserveClearDepthError();
			if (!resolvedTarget.depth) throw passClearDepthInvalidError(clearDepth, "but the target has no depth attachment, so clearDepth would have no effect.", "Create the target with depth: true (or a depth format), or drop clearDepth.");
		}
		const clearStencil = targetOnly ? void 0 : target.clearStencil;
		if (clearStencil !== void 0) {
			if (typeof clearStencil !== "number" || !Number.isInteger(clearStencil) || clearStencil < 0 || clearStencil > 0xffffffff) throw passClearStencilInvalidError(`received ${String(clearStencil)}; expected an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue).`);
			if (preserve) throw passPreserveClearStencilError();
			const depthFormat = resolvedTarget.depth?.format;
			if (!hasStencilAspect(depthFormat)) throw passClearStencilInvalidError(`received ${String(clearStencil)}, but the target's depth format ${depthFormat ? `"${depthFormat}"` : "(none)"} has no stencil aspect, so clearStencil would have no effect.`);
		}
		const depthReadOnly = targetOnly ? void 0 : target.depthReadOnly;
		if (depthReadOnly !== void 0 && typeof depthReadOnly !== "boolean") throw passDepthReadOnlyError(`received ${previewValue(depthReadOnly)}; expected a boolean.`, "Pass depthReadOnly: true to open the pass with a read-only depth attachment, or omit it.");
		if (depthReadOnly) {
			if (!resolvedTarget.depth) throw passDepthReadOnlyError("is set, but the target has no depth attachment, so there is nothing to make read-only.", "Create the target with depth: true (or a depth format), or drop depthReadOnly.");
			if (resolvedTarget.sampleCount === 4) throw passDepthReadOnlyMsaaError();
			if (clearDepth !== void 0) throw passDepthReadOnlyError("cannot be combined with clearDepth; a read-only depth aspect omits its load/store ops and is never cleared.", "Remove clearDepth, or drop depthReadOnly.");
			if (clearStencil !== void 0) throw passDepthReadOnlyError("cannot be combined with clearStencil; a read-only stencil aspect omits its load/store ops and is never cleared.", "Remove clearStencil, or drop depthReadOnly.");
		}
		const viewport = targetOnly ? void 0 : validatedViewport(target.viewport, this.device.gpu.limits, resolvedTarget.size);
		const scissor = targetOnly ? void 0 : validatedScissor(target.scissor, resolvedTarget.size);
		const attached = [];
		let encoder;
		try {
			const timer = targetOnly || target.timer === void 0 ? void 0 : this.#attach(target.timer, resolvedTarget, attached, timerAttachmentInvalidError);
			const occlusion = (targetOnly || target.visibility === void 0 ? void 0 : this.#attach(target.visibility, resolvedTarget, attached, visibilityAttachmentInvalidError))?.occlusion;
			let descriptor = resolvedTarget.renderPassDescriptor({
				clear: clear === void 0 || clear === true || clear === false ? resolvedTarget.clearColor ?? BUILT_IN_CLEAR_COLOR : clear,
				preserve,
				clearDepth,
				clearStencil,
				depthReadOnly
			});
			if (timer?.timestampWrites) descriptor = {
				...descriptor,
				timestampWrites: timer.timestampWrites
			};
			if (occlusion) descriptor = {
				...descriptor,
				occlusionQuerySet: occlusion.querySet
			};
			encoder = this.#encoder.beginRenderPass(descriptor);
			if (viewport) encoder.setViewport(viewport.x, viewport.y, viewport.width, viewport.height, viewport.minDepth, viewport.maxDepth);
			if (scissor) encoder.setScissorRect(scissor[0], scissor[1], scissor[2], scissor[3]);
			this.#passActive = true;
			try {
				cb(new FramePass(encoder, resolvedTarget, this.#validations, depthReadOnly === true, occlusion, this, (where) => {
					assertDeviceUsable(this.device, where);
					if (this.#canceled) throw frameCanceledError(where);
				}));
			} finally {
				this.#passActive = false;
			}
		} catch (error) {
			this.#discardOwners(attached);
			discardClaimedGroupValidationResults(this.#validations);
			this.#validations.length = 0;
			discardClaimedGroupValidationScopes(this.device);
			try {
				encoder?.end();
			} catch {}
			throw error;
		}
		endRenderPassWithClaimValidation(this.device, encoder, this.#validations);
	}
	submit() {
		if (this.#submitted || this.#canceled) return;
		assertDeviceUsable(this.device, "Frame.submit");
		this.#submitted = true;
		this.releaseLifecycle?.();
		for (const owner of this.#liveOwners()) owner.finalizeFrame(this, this.#encoder);
		let commandBuffer;
		const finishContext = this.#validations[0]?.context;
		if (finishContext) pushClaimedGroupValidationScope(this.device, finishContext);
		try {
			commandBuffer = this.#encoder.finish();
		} catch (error) {
			this.#abandonOwners(this.#frameOwners());
			const result = finishContext ? popLastClaimedGroupValidationScope(this.device) : void 0;
			discardClaimedGroupValidationResults(this.#validations);
			if (result) discardClaimedGroupValidationResults([result]);
			const context = result?.context ?? finishContext;
			if (!context) throw error;
			this.done = this.#trackDone(this.#deliverValidationError(context.label, context.group, error));
			return;
		}
		if (finishContext) {
			const result = popLastClaimedGroupValidationScope(this.device);
			if (result) this.#validations[0] = this.#validations[0] ? preferClaimedGroupValidationResult(result, this.#validations[0]) : result;
		}
		const submitContext = this.#validations[0]?.context;
		if (submitContext) pushClaimedGroupValidationScope(this.device, submitContext);
		try {
			this.device.gpu.queue.submit([commandBuffer]);
		} catch (error) {
			this.#abandonOwners(this.#frameOwners());
			const result = submitContext ? popLastClaimedGroupValidationScope(this.device) : void 0;
			discardClaimedGroupValidationResults(this.#validations);
			if (result) discardClaimedGroupValidationResults([result]);
			const context = result?.context ?? submitContext;
			if (!context) throw error;
			this.done = this.#trackDone(this.#deliverValidationError(context.label, context.group, error));
			return;
		}
		if (submitContext) {
			const result = popLastClaimedGroupValidationScope(this.device);
			if (result) this.#validations[0] = this.#validations[0] ? preferClaimedGroupValidationResult(result, this.#validations[0]) : result;
		}
		for (const owner of this.#liveOwners()) owner.frameSubmitted(this);
		this.#abandonOwners(this.#discardedOwners);
		this.done = this.#trackDone(claimedGroupValidationDone(this.device, this.#validations, { errorSink: this.errorSink }));
	}
	/**
	* Discards the frame without submitting it: the command encoder is dropped (nothing this frame
	* encoded ever runs) and every telemetry instance it attached releases the retain it took on its
	* query ring, so a `timer(gpu)` / `visibility(gpu)` can be disposed for good without waiting for
	* `gpu.dispose()`. This is the explicit way out of the leak a manual `frame(gpu)` would otherwise
	* hold: a frame is never assumed abandoned, because an old frame can still be submitted.
	*
	* Idempotent, like `submit()`: cancelling twice is a no-op, and `submit()` after `cancel()` does
	* nothing. Cancelling a frame that was already submitted throws `VGPU-FRAME-SUBMITTED` — its work
	* is on the queue and cannot be taken back, so silently accepting the call would hide a real
	* lifecycle bug.
	*/
	cancel() {
		if (this.#canceled) return;
		if (this.#submitted) throw frameAlreadySubmittedError("Frame.cancel");
		if (this.#passActive) throw framePassActiveError("Frame.cancel");
		this.#canceled = true;
		this.releaseLifecycle?.();
		this.#abandonOwners(this.#frameOwners());
		this.#owners.clear();
		this.#discardedOwners.clear();
		discardClaimedGroupValidationResults(this.#validations);
		this.#validations.length = 0;
	}
	/**
	* Ends the frame for telemetry instances that will never see a real frameSubmitted: a pass whose
	* callback threw, a frame whose finish/submit failed, or a canceled frame. Each one took a retain
	* on its query ring when it was attached to a pass descriptor (so a mid-frame dispose() cannot
	* destroy a set the frame still points at); without the matching release, a dispose() after the
	* failure leaves the ring alive forever. frameAbandoned() drops the instance's pending encoded
	* state as it releases: a resolve that never reached the queue must not be decoded — its staging
	* buffer holds stale bytes, which would surface as a phantom duration or a phantom "hidden".
	*/
	#abandonOwners(owners) {
		for (const owner of [...owners]) owner.frameAbandoned(this);
	}
	/** Every owner this frame attached, discarded ones included. */
	#frameOwners() {
		return [...this.#owners, ...this.#discardedOwners];
	}
	/** Moves owners out of this frame's live set: they are neither finalized nor read back. */
	#discardOwners(owners) {
		for (const owner of [...owners]) {
			this.#owners.delete(owner);
			this.#discardedOwners.add(owner);
		}
	}
	#liveOwners() {
		return [...this.#owners].filter((owner) => !this.#discardedOwners.has(owner));
	}
	/**
	* Attaches one `FramePassOptions` telemetry value to this pass through the nominal attachment
	* protocol, so the frame never learns whether it is a timer span, a visibility or a future
	* scene-view generation: it only records the owner it must settle exactly once.
	*/
	#attach(value, target, attached, invalid) {
		const attachment = framePassAttachmentOf(value);
		if (!attachment) throw invalid(value);
		let result;
		try {
			result = attachment[FRAME_PASS_ATTACHMENT]({
				frame: this,
				device: this.device,
				target
			});
		} catch (error) {
			this.#discardOwners(this.#owners);
			throw error;
		}
		this.#owners.add(result.owner);
		attached.push(result.owner);
		return result;
	}
	async #deliverValidationError(label, group, cause) {
		await submittedWorkDone(this.device);
		assertDeviceUsable(this.device, "Frame.validation");
		const error = claimedGroupNativeValidationError(label, group, cause);
		if (this.errorSink) await this.errorSink(error);
		else console.error(error);
	}
	#trackDone(promise) {
		this.trackSettled?.(promise);
		return promise;
	}
};
var FramePass = class {
	encoder;
	target;
	validations;
	depthReadOnly;
	occlusionSource;
	frame;
	assertFrameOpen;
	#occlusionActive = false;
	constructor(encoder, target, validations, depthReadOnly = false, occlusionSource, frame, assertFrameOpen) {
		this.encoder = encoder;
		this.target = target;
		this.validations = validations;
		this.depthReadOnly = depthReadOnly;
		this.occlusionSource = occlusionSource;
		this.frame = frame;
		this.assertFrameOpen = assertFrameOpen;
	}
	draw(drawable, opts = {}) {
		this.assertFrameOpen?.("FramePass.draw");
		const encodable = frameDrawable(drawable);
		if (this.depthReadOnly) assertDrawableAllowedInReadOnlyPass(encodable, this.target);
		encodable.encode(this.encoder, this.target, opts, (result) => this.validations.push(result));
	}
	/**
	* Wraps one or more draws in begin/endOcclusionQuery. The body ALWAYS executes; condition your
	* real draws on `q.hidden` outside.
	*/
	occlusion(query, body) {
		this.assertFrameOpen?.("FramePass.occlusion");
		if (!this.occlusionSource) throw queryNoVisibilityError();
		if (this.#occlusionActive) throw queryNestedError();
		const index = this.occlusionSource.beginQuery(query, this.frame);
		this.encoder.beginOcclusionQuery(index);
		this.#occlusionActive = true;
		try {
			if (typeof body === "function") body();
			else this.draw(body);
		} finally {
			this.#occlusionActive = false;
			this.encoder.endOcclusionQuery();
		}
	}
	bundles(...bundles) {
		this.assertFrameOpen?.("FramePass.bundles");
		if (this.depthReadOnly) throw passDepthReadOnlyError("pass cannot replay bundles: bundle records bundles with writable depth/stencil, and WebGPU only executes read-only-recorded bundles in a read-only pass.", "Encode the draws directly with pass.draw(...) inside the depthReadOnly pass.", "FramePass.bundles");
		const recorded = bundles.map((entry) => frameBundleOf(entry) ?? invalidBundle());
		for (const entry of recorded) entry.assertReplayable(this.target);
		this.encoder.executeBundles(recorded.map((entry) => entry.gpu));
	}
};
/**
* Early equivalent of the WebGPU setPipeline device-timeline checks: "If pipeline.[[writesDepth]]:
* this.[[depthReadOnly]] must be false. If pipeline.[[writesStencil]]: this.[[stencilReadOnly]] must be
* false." A depthReadOnly pass marks the stencil aspect read-only too (combined formats), so both are
* validated here with actionable errors before encoding.
*/
function assertDrawableAllowedInReadOnlyPass(drawable, target) {
	if (drawable.writesDepth()) throw passDepthReadOnlyError(`pass cannot encode draw '${drawable.label}': its depth state writes depth (the default is write: true). Give the draw depth: { write: false } (or depth: false to disable depth testing).`, "Use depth: { write: false } on the draw, or open the pass without depthReadOnly.", "FramePass.draw");
	if (hasStencilAspect(target.depth?.format)) {
		const ops = drawable.stencilWritingOps();
		if (ops.length) throw passDepthReadOnlyError(`pass cannot encode draw '${drawable.label}': its stencil ops can write (${ops.join(", ")}), and the pass's stencil aspect is read-only too.`, `Use "keep" for those ops or stencil writeMask: 0, or open the pass without depthReadOnly.`, "FramePass.draw");
	}
}
/** Nominal drawable protocol of a `Draw` or an `Effect`; the frame never imports either module. */
function frameDrawable(drawable) {
	const encodable = frameDrawableOf(drawable);
	if (!encodable) throw new TypeError("Invalid Effect instance: pass.draw() expects a Draw or an Effect created by this library.");
	return encodable;
}
function invalidBundle() {
	throw new VGPUError({
		code: "VGPU-R3-BUNDLE-INVALID",
		message: "p.bundles() expected bundles created by bundle(gpu, { target }, cb).",
		where: "FramePass.bundles"
	});
}
function timerAttachmentInvalidError(value) {
	return timerInvalidError(`FramePassOptions.timer received ${previewValue(value)}; expected a TimerSpan from timer.span(name).`, `Create const passTimer = timer(gpu) once, then pass passTimer.span("name") per pass.`, "Frame.pass");
}
function visibilityAttachmentInvalidError(value) {
	return visibilityInvalidError(`FramePassOptions.visibility received ${previewValue(value)}; expected a Visibility from visibility(gpu).`, "Create const vis = visibility(gpu) once, then pass { target, visibility: vis } per pass.", "Frame.pass");
}
/**
* Mirrors the WebGPU setViewport device-timeline validation (arguments are floats;
* bounds check against device limits, not the attachment): with maxViewportRange =
* maxTextureDimension2D × 2, requires x ≥ -maxViewportRange, y ≥ -maxViewportRange,
* 0 ≤ width/height ≤ maxTextureDimension2D, x + width ≤ maxViewportRange − 1,
* y + height ≤ maxViewportRange − 1, 0 ≤ minDepth ≤ 1, 0 ≤ maxDepth ≤ 1, and
* minDepth ≤ maxDepth.
*/
function validatedViewport(viewport, limits, targetSize) {
	if (viewport === void 0) return void 0;
	if (typeof viewport !== "object" || viewport === null || Array.isArray(viewport)) throw passViewportInvalidError(`received ${previewValue(viewport)}; expected { x?, y?, width, height, minDepth?, maxDepth? }.`);
	const { x = 0, y = 0, width, height, minDepth = 0, maxDepth = 1 } = viewport;
	for (const [name, value] of [
		["x", x],
		["y", y],
		["width", width],
		["height", height],
		["minDepth", minDepth],
		["maxDepth", maxDepth]
	]) if (typeof value !== "number" || !Number.isFinite(value)) throw passViewportInvalidError(`${name} received ${previewValue(value)}; expected a finite number.`);
	const max = limits.maxTextureDimension2D;
	const maxViewportRange = max * 2;
	const sizeNote = `target is ${targetSize[0]}x${targetSize[1]}px, device maxTextureDimension2D is ${max}`;
	if (!(width >= 0 && width <= max)) throw passViewportInvalidError(`width ${width} is outside [0, ${max}] (${sizeNote}).`);
	if (!(height >= 0 && height <= max)) throw passViewportInvalidError(`height ${height} is outside [0, ${max}] (${sizeNote}).`);
	if (!(x >= -maxViewportRange && x + width <= maxViewportRange - 1)) throw passViewportInvalidError(`x ${x} with width ${width} is outside [${-maxViewportRange}, ${maxViewportRange - 1}] (${sizeNote}).`);
	if (!(y >= -maxViewportRange && y + height <= maxViewportRange - 1)) throw passViewportInvalidError(`y ${y} with height ${height} is outside [${-maxViewportRange}, ${maxViewportRange - 1}] (${sizeNote}).`);
	if (!(minDepth >= 0 && minDepth <= 1)) throw passViewportInvalidError(`minDepth ${minDepth} is outside [0, 1].`);
	if (!(maxDepth >= 0 && maxDepth <= 1)) throw passViewportInvalidError(`maxDepth ${maxDepth} is outside [0, 1].`);
	if (!(minDepth <= maxDepth)) throw passViewportInvalidError(`minDepth ${minDepth} exceeds maxDepth ${maxDepth}.`);
	return {
		x,
		y,
		width,
		height,
		minDepth,
		maxDepth
	};
}
/**
* Mirrors the WebGPU setScissorRect validation: arguments are GPUIntegerCoordinate
* (non-negative integers), and the rectangle must satisfy x + width ≤ attachment
* width and y + height ≤ attachment height against the target's current size.
*/
function validatedScissor(scissor, targetSize) {
	if (scissor === void 0) return void 0;
	if (!Array.isArray(scissor) || scissor.length !== 4) throw passScissorInvalidError(`received ${previewValue(scissor)}; expected [x, y, width, height].`);
	const [x, y, width, height] = scissor;
	for (const [name, value] of [
		["x", x],
		["y", y],
		["width", width],
		["height", height]
	]) if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw passScissorInvalidError(`${name} received ${previewValue(value)}; expected a non-negative integer.`);
	const [targetWidth, targetHeight] = targetSize;
	if (x + width > targetWidth || y + height > targetHeight) throw passScissorInvalidError(`[${x}, ${y}, ${width}, ${height}] exceeds the target's current size ${targetWidth}x${targetHeight}px (x + width <= ${targetWidth}, y + height <= ${targetHeight}).`);
	return [
		x,
		y,
		width,
		height
	];
}
function previewValue(value) {
	if (typeof value === "string") return `'${value}'`;
	if (Array.isArray(value)) return `[${value.map((entry) => previewValue(entry)).join(", ")}]`;
	if (typeof value === "object" && value !== null) return "an object";
	return String(value);
}
/** True for the "the device this frame belongs to is gone" errors raised by the liveness guards. */
function isDeviceGoneError(error) {
	const code = error?.code;
	return code === "VGPU-DEVICE-DISPOSED" || code === "VGPU-DEVICE-LOST";
}
var FrameRunner = class {
	createFrame;
	advance;
	trackLoop;
	#running = false;
	/**
	* @param trackLoop Lifecycle hook for the owning gpu: called with each started loop handle and
	* returns the untrack function the handle runs when it stops on its own, so `gpu.dispose()` can
	* stop the loops still running without holding on to the ones already stopped.
	*/
	constructor(createFrame, advance, trackLoop) {
		this.createFrame = createFrame;
		this.advance = advance;
		this.trackLoop = trackLoop;
	}
	frame(cb) {
		if (this.#running || isSurfaceResizeCallbackActive()) throw frameReentrantError();
		this.#running = true;
		enterFrame();
		try {
			this.advance();
			const frame = this.createFrame();
			if (cb) try {
				cb(frame);
			} finally {
				try {
					frame.submit();
				} catch (error) {
					if (!isDeviceGoneError(error)) throw error;
				}
			}
			return frame;
		} finally {
			leaveFrame();
			this.#running = false;
		}
	}
	loop(cb, opts = {}) {
		let stopped = false;
		const request = globalThis.requestAnimationFrame ?? ((fn) => setTimeout(() => fn(performance.now()), 16));
		const cancel = globalThis.cancelAnimationFrame ?? ((id) => clearTimeout(id));
		const minIntervalMs = opts.fps && opts.fps > 0 ? 1e3 / opts.fps : 0;
		let lastFrameMs;
		let id = 0;
		const tick = (timestamp) => {
			if (stopped) return;
			if (shouldRunFrame(timestamp, lastFrameMs, minIntervalMs)) {
				lastFrameMs = timestamp;
				this.frame(cb);
			}
			if (!stopped) id = request(tick);
		};
		id = request(tick);
		let untrack;
		const handle = { stop() {
			stopped = true;
			cancel(id);
			untrack?.();
			untrack = void 0;
		} };
		untrack = this.trackLoop?.(handle);
		return handle;
	}
};
function shouldRunFrame(timestamp, lastFrameMs, minIntervalMs) {
	if (lastFrameMs === void 0) return true;
	if (minIntervalMs <= 0) return true;
	return timestamp - lastFrameMs >= minIntervalMs;
}
// node_modules/vgpu/dist/target-offscreen.js
/**
* Offscreen render target: color attachments (plus optional depth and MSAA) sized in pixels.
*
* Its textures belong to the gpu's device, so `gpu.dispose()` releases them with the device; the
* target is not registered as a separate kernel resource because there is nothing to tear down
* ahead of the device — unlike a surface, which must unconfigure its canvas context first.
*/
function target(gpu, opts) {
	return new OffscreenTarget(liveKernel(gpu, "target").device, opts);
}
/** Offscreen render target. MSAA targets render into sampleCount=4 attachments and resolve into `.color`. */
var OffscreenTarget = class {
	device;
	options;
	resourceIdentity = createResourceIdentity("render-target");
	#destroySignal = new DestroySignal();
	#texturesRecreatedCallbacks = /* @__PURE__ */ new Set();
	#currentSize;
	#currentColors;
	#currentMsaaColors;
	#currentDepth;
	#clearColor;
	constructor(device, options) {
		this.device = device;
		this.options = options;
		validateTargetOptions(options, device);
		this.#clearColor = options.clearColor === void 0 ? BUILT_IN_CLEAR_COLOR : validateClearColor(options.clearColor, "target.clearColor");
		this.#currentSize = options.size;
		this.#currentColors = this.#createResolvedColors();
		this.#currentMsaaColors = this.sampleCount === 4 ? this.#createMsaaColors() : void 0;
		this.#currentDepth = this.#createDepth();
	}
	get gpu() {
		return this.color.gpu;
	}
	get size() {
		return this.#currentSize;
	}
	get texelSize() {
		return [1 / this.#currentSize[0], 1 / this.#currentSize[1]];
	}
	/** Resolved, sampleable color texture. For MSAA targets, render passes resolve into this texture. */
	get color() {
		return this.#currentColors[0];
	}
	/** Resolved, sampleable color textures. For MSAA targets, render passes resolve into these textures. */
	get colors() {
		return this.#currentColors;
	}
	get depth() {
		return this.#currentDepth;
	}
	get format() {
		return colorSpecsFor(this.options)[0]?.format ?? "rgba8unorm";
	}
	/** Default clear color of this target; passes that clear without naming a color use it. */
	get clearColor() {
		return copyClearColor(this.#clearColor);
	}
	set clearColor(value) {
		this.#clearColor = validateClearColor(value, "target.clearColor");
	}
	get sampleCount() {
		return sampleCountFor(this.options);
	}
	resize(size) {
		if (sameSize(this.#currentSize, size)) return;
		this.#recreateTextures(size);
	}
	async read() {
		return this.color.read();
	}
	async readFloats() {
		return this.color.readFloats();
	}
	onDestroy(cb) {
		return this.#destroySignal.onDestroy(this, cb);
	}
	onTexturesRecreated(cb) {
		this.#texturesRecreatedCallbacks.add(cb);
		return () => {
			this.#texturesRecreatedCallbacks.delete(cb);
		};
	}
	destroy() {
		this.#destroySignal.emit(this);
		this.#texturesRecreatedCallbacks.clear();
		this.#destroyTextures();
	}
	renderPassDescriptor(opts = {}) {
		const { clear = [
			0,
			0,
			0,
			1
		], preserve, clearDepth, clearStencil, depthReadOnly } = opts;
		return {
			colorAttachments: this.#currentColors.map((resolved, index) => colorAttachment(resolved, this.#currentMsaaColors?.[index], clear, preserve)),
			depthStencilAttachment: this.#currentDepth ? depthAttachment(this.#currentDepth, preserve, clearDepth, clearStencil, depthReadOnly) : void 0
		};
	}
	#recreateTextures(size) {
		this.#destroyTextures();
		this.#currentSize = [size[0], size[1]];
		this.#currentColors = this.#createResolvedColors();
		this.#currentMsaaColors = this.sampleCount === 4 ? this.#createMsaaColors() : void 0;
		this.#currentDepth = this.#createDepth();
		this.#emitTexturesRecreated();
	}
	#emitTexturesRecreated() {
		for (const cb of [...this.#texturesRecreatedCallbacks]) cb();
	}
	#destroyTextures() {
		for (const texture of this.#currentColors) texture.destroy();
		for (const texture of this.#currentMsaaColors ?? []) texture.destroy();
		this.#currentDepth?.destroy();
	}
	#createResolvedColors() {
		return colorSpecsFor(this.options).map((spec, index) => this.device.createTexture({
			size: this.#currentSize,
			format: spec.format,
			usage: [
				"render_attachment",
				"texture_binding",
				"copy_src"
			],
			sampleCount: 1,
			label: this.options.label ? `${this.options.label}.color${index}.resolve` : void 0
		}));
	}
	#createMsaaColors() {
		return colorSpecsFor(this.options).map((spec, index) => this.device.createTexture({
			size: this.#currentSize,
			format: spec.format,
			usage: ["render_attachment"],
			sampleCount: 4,
			label: this.options.label ? `${this.options.label}.color${index}` : void 0
		}));
	}
	#createDepth() {
		const format = depthFormatFor(this.options);
		return format ? this.device.createTexture({
			size: this.#currentSize,
			format,
			usage: ["render_attachment", "texture_binding"],
			sampleCount: this.sampleCount,
			label: this.options.label ? `${this.options.label}.depth` : void 0
		}) : void 0;
	}
};
// node_modules/vgpu/dist/storage.js
/**
* Storage buffer owned by this gpu: `read()`/`write()` from the host, bindable from any shader.
*
* `access` accepts the shorthand string or the options bag; `{ indirect: true }` adds the "indirect"
* usage so the buffer can supply GPU-read draw/dispatch arguments. The buffer is destroyed by
* `gpu.dispose()` — or earlier, by hand, through the internal handle.
*/
function storage(gpu, bytes, access = "read-write") {
	const kernel = liveKernel(gpu, "storage");
	const opts = typeof access === "string" ? { access } : access;
	const buffer = createStorageBuffer(kernel.device, bytes, opts.access ?? "read-write", void 0, opts.indirect ?? false);
	return ownResource(kernel, buffer, (owned) => owned.destroy(), (cb) => {
		buffer.onDestroy(cb);
	});
}
/**
* Ring-1 StorageBuffer facade backed by a core Buffer.
*
* @internal
*/
var RingStorageBuffer = class RingStorageBuffer {
	size;
	access;
	buffer;
	constructor(buffer, access) {
		this.buffer = buffer;
		this.access = access;
		this.size = buffer.options.size;
	}
	static create(device, bytes, access, label, indirect = false) {
		const usage = indirect ? [
			"storage",
			"copy_dst",
			"copy_src",
			"indirect"
		] : [
			"storage",
			"copy_dst",
			"copy_src"
		];
		const buffer = device.createBuffer({
			size: bytes,
			usage,
			label
		});
		return new RingStorageBuffer(buffer, access);
	}
	read() {
		return this.buffer.read(this.size);
	}
	write(data, offset = 0) {
		this.buffer.write(asWriteData(data), offset);
	}
	get gpu() {
		return this.buffer.gpu;
	}
	get resourceIdentity() {
		return this.buffer.resourceIdentity;
	}
	onDestroy(cb) {
		return this.buffer.onDestroy(cb);
	}
	/** Frees the GPU allocation. Idempotent; bind groups holding it are invalidated through the buffer's destroy signal. */
	destroy() {
		this.buffer.destroy();
	}
};
function createStorageBuffer(device, bytes, access, label, indirect = false) {
	return RingStorageBuffer.create(device, bytes, access, label, indirect);
}
function asWriteData(data) {
	if (data instanceof ArrayBuffer) return data;
	if (ArrayBuffer.isView(data)) return data;
	throw new TypeError("StorageBuffer.write() requires ArrayBuffer or ArrayBufferView.");
}
// node_modules/vgpu/dist/uniforms-layout.js
/** Builds the binary compatibility signature used by shared uniforms after first-bind adoption. */
function sharedUniformLayoutSignature(layout) {
	return JSON.stringify(signatureNode(layout));
}
/** Formats a reflected layout for Lane-E shared-uniform diagnostics. */
function formatSharedUniformLayout(layout, opts = {}) {
	if (layout.members?.length) return formatStructLayout(layout.members, opts.abbreviated === true);
	if (layout.element) return formatArrayLayout(layout);
	return formatType(layout.type);
}
function signatureNode(layout) {
	return {
		type: typeSignature(layout.type),
		align: layout.align,
		size: layout.size,
		stride: layout.stride,
		members: layout.members?.map(memberSignature),
		element: layout.element ? signatureNode(layout.element) : void 0
	};
}
function memberSignature(member) {
	return {
		name: member.name,
		offset: member.offset,
		align: member.align,
		size: member.size,
		explicitAlign: member.explicitAlign,
		explicitSize: member.explicitSize,
		type: typeSignature(member.type),
		layout: signatureNode(member.layout)
	};
}
function typeSignature(type) {
	switch (type.kind) {
		case "scalar": return { scalar: type.name };
		case "vector": return {
			vector: type.width,
			element: typeSignature(type.element)
		};
		case "matrix": return {
			matrix: [type.columns, type.rows],
			element: typeSignature(type.element)
		};
		case "array": return {
			array: typeSignature(type.element),
			count: type.count ?? type.countExpression
		};
		case "atomic": return { atomic: typeSignature(type.element) };
		default: return type.kind;
	}
}
function formatStructLayout(members, abbreviated) {
	const shown = abbreviated ? members.slice(0, 1) : members;
	const suffix = abbreviated && members.length > 1 ? ", ..." : "";
	return `{ ${shown.map(formatMember).join(", ")}${suffix} }`;
}
function formatArrayLayout(layout) {
	const count = arrayCount(layout.type);
	const suffix = count === void 0 ? "" : `, ${count}`;
	return `array<${formatSharedUniformLayout(layout.element)}${suffix}>`;
}
function formatMember(member) {
	return `${member.name}: ${formatSharedUniformLayout(member.layout)}`;
}
function formatType(type) {
	switch (type.kind) {
		case "scalar": return type.name;
		case "vector": return `vec${type.width}${scalarSuffix(type.element)}`;
		case "matrix": return `mat${type.columns}x${type.rows}${scalarSuffix(type.element)}`;
		case "array": return formatArrayType(type);
		case "identifier": return type.name;
		case "atomic": return `atomic<${formatType(type.element)}>`;
		default: return type.kind;
	}
}
function formatArrayType(type) {
	const count = type.count ?? type.countExpression;
	const suffix = count === void 0 ? "" : `, ${count}`;
	return `array<${formatType(type.element)}${suffix}>`;
}
function scalarSuffix(type) {
	if (type.kind !== "scalar") return "";
	if (type.name === "bool") return "b";
	return type.name.slice(0, 1);
}
function arrayCount(type) {
	return type.kind === "array" ? type.count ?? type.countExpression : void 0;
}
// node_modules/vgpu/dist/uniforms.js
/**
* Values-first shared uniform/storage buffer. The WGSL layout is adopted lazily from
* the first shader that binds this object, keeping the backing buffer identity stable.
*/
var SharedUniformsImpl = class {
	device;
	#values;
	#state;
	#bufferRef;
	constructor(device, initialValues) {
		this.device = device;
		this.#values = cloneRecord(initialValues);
	}
	get buffer() {
		return this.#bufferRef;
	}
	get gpu() {
		return this.#bufferRef?.gpu;
	}
	get size() {
		return this.#state?.layout.size;
	}
	set(values) {
		mergeInto(this.#values, values);
		this.#writeCurrentValues();
	}
	/**
	* Adopts or validates the reflected binding layout, then returns a user-owned resource.
	*
	* Keyed by the nominal protocol symbol so `set-resources.ts` recognizes a shared uniforms block
	* without importing this module: binding a plain buffer must not link the layout machinery.
	*/
	[BINDING_RESOURCE](binding, sourceHint) {
		ensureBufferBinding(binding);
		const adopted = this.#ensureLayout(binding, sourceHint);
		const buffer = this.#requiredBuffer();
		assertBufferUsable(buffer, `${sourceHint}.set`);
		return {
			resource: {
				buffer: buffer.gpu,
				offset: 0,
				size: adopted.layout.size
			},
			identity: buffer.resourceIdentity,
			unsubscribe: (cb) => buffer.onDestroy(cb)
		};
	}
	#ensureLayout(binding, sourceHint) {
		const layout = staticBindingLayout(binding);
		const addressSpace = normalizeAddressSpace(binding.addressSpace);
		if (!this.#state) return this.#adoptLayout(binding, layout, addressSpace, sourceHint);
		this.#assertCompatibleLayout(binding, layout, addressSpace, sourceHint);
		return this.#state;
	}
	#adoptLayout(binding, layout, addressSpace, sourceHint) {
		this.#state = {
			layout,
			layoutSignature: sharedUniformLayoutSignature(layout),
			layoutText: formatSharedUniformLayout(layout),
			sourceHint,
			bindingName: binding.name,
			addressSpace
		};
		this.#bufferRef = this.device.createBuffer({
			size: layout.size,
			usage: addressSpace === "storage" ? ["storage", "copy_dst"] : ["uniform", "copy_dst"],
			label: `${binding.name}.sharedUniform`
		});
		this.#writeCurrentValues();
		return this.#state;
	}
	#assertCompatibleLayout(binding, layout, addressSpace, sourceHint) {
		const state = this.#state;
		if (state.addressSpace !== addressSpace) throw unsupportedError("uniforms", `shared uniforms '${state.bindingName}' already adopted address space ${state.addressSpace}; '${binding.name}' uses ${addressSpace}.`);
		if (sharedUniformLayoutSignature(layout) === state.layoutSignature) return;
		throw sharedUniformLayoutMismatchError({
			bindingName: state.bindingName,
			adoptedLayout: state.layoutText,
			adoptedSource: state.sourceHint,
			incomingLayout: formatSharedUniformLayout(layout, { abbreviated: true }),
			incomingSource: sourceHint
		});
	}
	#writeCurrentValues() {
		if (!this.#state || !this.#bufferRef) return;
		this.#bufferRef.write(writeLayoutValue(this.#state.layout, this.#values), 0);
	}
	#requiredBuffer() {
		if (!this.#bufferRef) throw unsupportedError("uniforms", "shared uniforms have not adopted a layout yet.");
		return this.#bufferRef;
	}
	/**
	* Frees the backing buffer, if the layout was already adopted. Idempotent, and a no-op for an
	* object that no shader ever bound — the buffer only exists after adoption.
	*
	* @internal Lifetime is the gpu's: `gpu.dispose()` runs this in the resource phase.
	*/
	destroy() {
		this.#bufferRef?.destroy();
	}
};
/**
* Values-first shared uniform/storage block for this gpu. Bind the same object in several shaders:
* the WGSL layout is adopted from the first binding that uses it and validated against the rest, so
* one `set()` updates every consumer through a single buffer.
*
* The buffer (created on adoption) is freed by `gpu.dispose()`.
*/
function uniforms(gpu, values) {
	const kernel = liveKernel(gpu, "uniforms");
	return ownResource(kernel, new SharedUniformsImpl(kernel.device, values), (shared) => shared.destroy());
}
function ensureBufferBinding(binding) {
	if (binding.bindingLayout?.kind === "buffer") return;
	throw unsupportedError("uniforms", `Binding '${binding.name}' does not accept shared uniforms; the shader reflected ${binding.bindingLayout?.kind ?? "none"}.`);
}
function staticBindingLayout(binding) {
	if (!binding.layout) throw unsupportedError("uniforms", `Binding '${binding.name}' does not expose a host-shareable layout.`);
	if (binding.layout.size === void 0) throw unsupportedError("uniforms", `Binding '${binding.name}' has a runtime-sized layout; it cannot be shared.`);
	return binding.layout;
}
function mergeInto(target, patch) {
	for (const [key, value] of Object.entries(patch)) {
		if (isUnsafeKey(key)) continue;
		if (isPlainObject(value) && isPlainObject(target[key])) mergeInto(target[key], value);
		else target[key] = cloneValue(value);
	}
}
function cloneRecord(value) {
	const next = {};
	for (const [key, entry] of Object.entries(value)) {
		if (isUnsafeKey(key)) continue;
		next[key] = cloneValue(entry);
	}
	return next;
}
function isUnsafeKey(key) {
	return key === "__proto__" || key === "constructor" || key === "prototype";
}
function cloneValue(value) {
	if (Array.isArray(value)) return value.map(cloneValue);
	if (ArrayBuffer.isView(value)) return cloneTypedArray(value);
	if (isPlainObject(value)) return cloneRecord(value);
	return value;
}
function cloneTypedArray(value) {
	if (value instanceof Float32Array) return value.slice();
	if (value instanceof Uint32Array) return value.slice();
	if (value instanceof Int32Array) return value.slice();
	return value;
}
function isPlainObject(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value) && !ArrayBuffer.isView(value);
}
function normalizeAddressSpace(addressSpace) {
	return addressSpace === "storage" ? "storage" : "uniform";
}
// node_modules/vgpu/dist/index.js
/** Browser entrypoint. */
function init(options) {
	return createCoreGpu("browser", options);
}
export { frame as a, surface as c, target as i, uniforms as n, draw as o, storage as r, sampler as s, init as t };
