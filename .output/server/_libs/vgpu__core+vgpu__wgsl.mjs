// node_modules/@vgpu/core/dist/errors.js
var VGPUError = class extends Error {
	code;
	severity;
	fix;
	where;
	cause;
	detail;
	constructor(data) {
		super(data.message, { cause: data.cause });
		this.name = "VGPUError";
		this.code = data.code;
		this.severity = data.severity ?? "error";
		this.fix = data.fix;
		this.where = data.where;
		this.cause = data.cause;
		this.detail = data.detail;
	}
};
var ValidationError = class extends VGPUError {
	constructor(data) {
		super({
			...data,
			severity: "error"
		});
		this.name = "ValidationError";
	}
};
function unsupportedFeaturesError(missing) {
	return new VGPUError({
		code: "VGPU-FEATURE-UNSUPPORTED",
		message: `Adapter does not support requested feature(s): ${missing.map((name) => `"${name}"`).join(", ")}.`,
		fix: "Remove the unsupported name(s) from init({ requiredFeatures: [...] }) or run on an adapter that supports them; gate optional code paths on device.features after init.",
		where: "init"
	});
}
/** Adapters call this before requestDevice so an unsupported requiredFeatures entry fails init with VGPU-FEATURE-UNSUPPORTED instead of a native rejection. An adapter that reports no feature set cannot be pre-checked; native requestDevice validation still applies. */
function validateRequiredFeatures(supported, required) {
	if (!supported) return;
	const missing = (required ?? []).filter((feature) => !supported.has(feature));
	if (missing.length) throw unsupportedFeaturesError(missing);
}
// node_modules/@vgpu/core/dist/gpu-constants.js
var fallbackUsage = {
	map_read: 1,
	map_write: 2,
	copy_src: 4,
	copy_dst: 8,
	index: 16,
	vertex: 32,
	uniform: 64,
	storage: 128,
	indirect: 256,
	query_resolve: 512
};
function bufferUsageFlags(usages) {
	const constants = globalThis.GPUBufferUsage;
	return usages.reduce((flags, usage) => flags | usageFlag(usage, constants), 0);
}
function usageFlag(usage, constants) {
	const key = usage.toUpperCase();
	return constants?.[key] ?? fallbackUsage[usage];
}
function mapReadMode() {
	return globalThis.GPUMapMode?.READ ?? 1;
}
var fallbackTextureUsage = {
	copy_src: 1,
	copy_dst: 2,
	texture_binding: 4,
	storage_binding: 8,
	render_attachment: 16
};
function textureUsageFlags(usages) {
	const constants = globalThis.GPUTextureUsage;
	return usages.reduce((flags, usage) => flags | textureUsageFlag(usage, constants), 0);
}
function textureUsageFlag(usage, constants) {
	const key = usage.toUpperCase();
	return constants?.[key] ?? fallbackTextureUsage[usage];
}
// node_modules/@vgpu/core/dist/mock-gpu-storage.js
function isMockGPUBuffer(buffer) {
	return "__vgpuMockBytes" in buffer;
}
function isMockGPUTexture(texture) {
	return "__vgpuMockBytes" in texture;
}
// node_modules/@vgpu/core/dist/resource-lifecycle.js
var nextResourceId = 1;
function createResourceIdentity(kind) {
	return Object.freeze({
		kind,
		id: nextResourceId++
	});
}
var DestroySignal = class {
	callbacks = /* @__PURE__ */ new Set();
	destroyed = false;
	onDestroy(resource, cb) {
		if (this.destroyed) {
			cb(resource);
			return () => void 0;
		}
		this.callbacks.add(cb);
		return () => {
			this.callbacks.delete(cb);
		};
	}
	emit(resource) {
		if (this.destroyed) return false;
		this.destroyed = true;
		const callbacks = [...this.callbacks];
		this.callbacks.clear();
		for (const cb of callbacks) cb(resource);
		return true;
	}
};
// node_modules/@vgpu/core/dist/buffer.js
var Buffer = class {
	device;
	gpu;
	options;
	ownership;
	destroySignal = new DestroySignal();
	identity = createResourceIdentity("buffer");
	destroyed = false;
	constructor(device, gpu, options, ownership = "owned") {
		this.device = device;
		this.gpu = gpu;
		this.options = options;
		this.ownership = ownership;
		Object.defineProperty(this, "assertUsable", { value: (where) => this.#assertUsable(where) });
	}
	get resourceIdentity() {
		return this.identity;
	}
	onDestroy(cb) {
		return this.destroySignal.onDestroy(this, cb);
	}
	#assertUsable(where = "Buffer") {
		if (this.destroyed) throw new ValidationError({
			code: "VGPU-BUFFER-DISPOSED",
			message: "Buffer is destroyed.",
			where,
			fix: "Wrap or create a live GPUBuffer before using it."
		});
		this.device.assertUsable(where);
	}
	write(data, offset = 0) {
		this.#assertUsable("Buffer.write");
		if (this.ownership === "external") this.validateExternalOperation("write", offset, data.byteLength, "copy_dst");
		try {
			this.device.queue.writeBuffer(this.gpu, offset, data);
		} catch (cause) {
			if (this.ownership !== "external") throw cause;
			throw externalBufferValidation("Buffer.write", "The external GPUBuffer rejected the write operation.", cause);
		}
	}
	async read(byteLength, offset = 0) {
		this.#assertUsable("Buffer.read");
		if (this.ownership === "external") this.validateExternalOperation("read", offset, byteLength, "copy_src");
		try {
			const result = await this.device.readback.read(this.gpu, byteLength, offset);
			this.#assertUsable("Buffer.read");
			return result;
		} catch (cause) {
			if (cause instanceof ValidationError || this.ownership !== "external") throw cause;
			throw externalBufferValidation("Buffer.read", "The external GPUBuffer rejected the read operation.", cause);
		}
	}
	destroy() {
		if (this.destroyed) return;
		this.destroyed = true;
		this.destroySignal.emit(this);
		if (this.ownership === "owned" && !isMockGPUBuffer(this.gpu)) this.gpu.destroy();
	}
	dispose() {
		this.destroy();
	}
	validateExternalOperation(operation, offset, byteLength, requiredUsage) {
		if (!(Number.isSafeInteger(offset) && offset >= 0 && offset % 4 === 0 && Number.isSafeInteger(byteLength) && byteLength >= 0 && byteLength % 4 === 0 && offset <= this.options.size && byteLength <= this.options.size - offset)) throw externalBufferValidation(`Buffer.${operation}`, "External buffer offsets and lengths must be non-negative, 4-byte aligned, and within the buffer size.");
		if ((this.gpu.usage & bufferUsageFlags([requiredUsage])) === 0) throw externalBufferValidation(`Buffer.${operation}`, `External buffer is missing ${requiredUsage.toUpperCase()} usage.`);
	}
};
function externalBufferValidation(where, message, cause) {
	return new ValidationError({
		code: "VGPU-EXTERNAL-BUFFER-VALIDATION",
		message,
		where,
		cause,
		fix: "Use a buffer with the required usage flags and an aligned in-range operation."
	});
}
// node_modules/@vgpu/wgsl/dist/compile.js
function compile(wgsl) {
	if (hasTopLevelImport(wgsl)) throw runtimeImportError();
	const sourceMap = {
		version: 1,
		mappings: []
	};
	const ast = {
		version: 1,
		modules: [{
			path: "<runtime>",
			text: wgsl
		}],
		diagnostics: [],
		sourceMap,
		cacheKey: cacheKey(wgsl)
	};
	return {
		kind: "wgsl",
		wgsl,
		source: {
			text: wgsl,
			path: "<runtime>",
			imports: []
		},
		ast,
		sourceMap,
		diagnostics: [],
		cacheKey: ast.cacheKey,
		entryPoints: entryPoints(wgsl),
		stats: {
			lines: wgsl.split(/\r?\n/).length,
			bytes: new TextEncoder().encode(wgsl).byteLength,
			bindGroups: 0
		}
	};
}
function cacheKey(wgsl) {
	let hash = 0x811c9dc5;
	for (let i = 0; i < wgsl.length; i++) hash = Math.imul(hash ^ wgsl.charCodeAt(i), 16777619);
	return { default: `vgpu-wgsl-1:${(hash >>> 0).toString(16).padStart(8, "0")}` };
}
function entryPoints(wgsl) {
	const names = [];
	for (const match of wgsl.matchAll(/@(vertex|fragment|compute)\s+fn\s+([A-Za-z_][A-Za-z0-9_]*)/g)) names.push(match[2]);
	return names;
}
function hasTopLevelImport(wgsl) {
	const stripped = wgsl.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").trimStart();
	return stripped.startsWith("import ") || stripped.startsWith("import{");
}
function runtimeImportError() {
	const error = /* @__PURE__ */ new Error("Runtime WGSL strings cannot contain import statements. Use a build-time loader or @vgpu/wgsl/runtime.");
	error.name = "VGPUWGSLRuntimeImportError";
	error.code = "VGPU-WGSL-RUNTIME-IMPORT";
	error.severity = "error";
	error.source = "wgsl";
	return error;
}
// node_modules/@vgpu/core/dist/readback.js
var stagingUsage = bufferUsageFlags(["copy_dst", "map_read"]);
var Readback = class {
	device;
	constructor(device) {
		this.device = device;
	}
	async read(source, byteLength, offset) {
		if (isMockGPUBuffer(source)) return source.__vgpuMockBytes.slice(offset, offset + byteLength).buffer;
		const staging = this.device.createBuffer({
			size: byteLength,
			usage: stagingUsage
		});
		try {
			const encoder = this.device.createCommandEncoder();
			encoder.copyBufferToBuffer(source, offset, staging, 0, byteLength);
			this.device.queue.submit([encoder.finish()]);
			await staging.mapAsync(mapReadMode());
			const copy = staging.getMappedRange().slice(0);
			unmapQuietly(staging);
			return copy;
		} finally {
			destroyQuietly(staging);
		}
	}
	async readTexture(texture, size, format) {
		const [width, height] = size;
		const formatInfo = textureReadbackFormat(format, "Readback.readTexture");
		const bytesPerPixel = formatInfo.bytesPerPixel;
		const bytesPerRow = align(width * bytesPerPixel, 256);
		const byteLength = bytesPerRow * height;
		const staging = this.device.createBuffer({
			size: byteLength,
			usage: stagingUsage
		});
		let pixels;
		try {
			const encoder = this.device.createCommandEncoder();
			encoder.copyTextureToBuffer({ texture }, {
				buffer: staging,
				bytesPerRow,
				rowsPerImage: height
			}, {
				width,
				height
			});
			this.device.queue.submit([encoder.finish()]);
			await staging.mapAsync(mapReadMode());
			const padded = new Uint8Array(staging.getMappedRange());
			pixels = new Uint8Array(width * height * bytesPerPixel);
			for (let y = 0; y < height; y++) {
				const src = y * bytesPerRow;
				const dst = y * width * bytesPerPixel;
				pixels.set(padded.subarray(src, src + width * bytesPerPixel), dst);
			}
			unmapQuietly(staging);
		} finally {
			destroyQuietly(staging);
		}
		if (formatInfo.swizzle === "bgra-to-rgba") swizzleBgraToRgba(pixels);
		return pixels;
	}
	destroy() {}
};
/** Best-effort: a lost device rejects/throws on unmap, and the buffer is destroyed right after anyway. */
function unmapQuietly(buffer) {
	try {
		buffer.unmap();
	} catch {}
}
/** Guaranteed release: never let a cleanup failure replace the original error (or the returned data). */
function destroyQuietly(buffer) {
	try {
		buffer.destroy();
	} catch {}
}
function align(value, alignment) {
	return Math.ceil(value / alignment) * alignment;
}
/**
* Every color format `Texture.read()` / `Texture.readFloats()` can copy back. Depth/stencil,
* packed (`rgb10a2unorm`, `rg11b10ufloat`, ...), snorm/uint/sint, and compressed formats are
* intentionally absent: they need aspect selection or a decode that has no single obvious answer.
*/
var readbackFormats = {
	"r8unorm": {
		bytesPerPixel: 1,
		components: 1,
		componentType: "unorm8"
	},
	"rg8unorm": {
		bytesPerPixel: 2,
		components: 2,
		componentType: "unorm8"
	},
	"rgba8unorm": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8"
	},
	"rgba8unorm-srgb": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8"
	},
	"bgra8unorm": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8",
		swizzle: "bgra-to-rgba"
	},
	"bgra8unorm-srgb": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8",
		swizzle: "bgra-to-rgba"
	},
	"r16float": {
		bytesPerPixel: 2,
		components: 1,
		componentType: "float16"
	},
	"rg16float": {
		bytesPerPixel: 4,
		components: 2,
		componentType: "float16"
	},
	"rgba16float": {
		bytesPerPixel: 8,
		components: 4,
		componentType: "float16"
	},
	"r32float": {
		bytesPerPixel: 4,
		components: 1,
		componentType: "float32"
	},
	"rg32float": {
		bytesPerPixel: 8,
		components: 2,
		componentType: "float32"
	},
	"rgba32float": {
		bytesPerPixel: 16,
		components: 4,
		componentType: "float32"
	}
};
/** Readback layout for `format`, or `VGPU-CORE-UNSUPPORTED-FORMAT` when the format cannot be read back. */
function textureReadbackFormat(format, where) {
	const info = readbackFormats[format];
	if (info) return info;
	throw new ValidationError({
		code: "VGPU-CORE-UNSUPPORTED-FORMAT",
		message: `Texture.read does not support format ${format}. Supported formats: ${Object.keys(readbackFormats).join(", ")}.`,
		where
	});
}
/**
* Decodes readback bytes into one f32 per component, in the same row-major component order.
* `unorm8` components are normalized to `[0, 1]` (srgb formats keep their encoded value: no
* gamma conversion), `float16` components are widened to f32, `float32` components are copied.
*/
function decodeTextureFloats(bytes, format, where = "Texture.readFloats") {
	const info = textureReadbackFormat(format, where);
	const bytesPerComponent = info.bytesPerPixel / info.components;
	const count = Math.floor(bytes.byteLength / bytesPerComponent);
	const floats = new Float32Array(count);
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	for (let i = 0; i < count; i++) if (info.componentType === "unorm8") floats[i] = view.getUint8(i) / 255;
	else if (info.componentType === "float16") floats[i] = halfToFloat(view.getUint16(i * 2, true));
	else floats[i] = view.getFloat32(i * 4, true);
	return floats;
}
/** IEEE-754 binary16 -> binary32, including subnormals, infinities, and NaN. */
function halfToFloat(bits) {
	const sign = bits & 32768 ? -1 : 1;
	const exponent = bits >> 10 & 31;
	const mantissa = bits & 1023;
	if (exponent === 0) return sign * mantissa * 2 ** -24;
	if (exponent === 31) return mantissa === 0 ? sign * Number.POSITIVE_INFINITY : NaN;
	return sign * (mantissa + 1024) * 2 ** (exponent - 25);
}
/**
* Mock-texture equivalent of `readTexture`: mock storage is tightly packed in the texture's own
* format and holds every layer, so take layer 0 (what `copyTextureToBuffer` copies for a
* `[width, height]` extent) and apply the same channel swizzle a real copy does.
* Callers pass an already validated layout, so mock and real devices reject the same formats.
*/
function readMockTextureBytes(stored, size, info) {
	const pixels = stored.slice(0, size[0] * size[1] * info.bytesPerPixel);
	if (info.swizzle === "bgra-to-rgba") swizzleBgraToRgba(pixels);
	return pixels;
}
function swizzleBgraToRgba(pixels) {
	for (let i = 0; i < pixels.length; i += 4) {
		const b = pixels[i];
		pixels[i] = pixels[i + 2];
		pixels[i + 2] = b;
	}
}
// node_modules/@vgpu/core/dist/mock-gpu.js
function mockBufferDescriptor(size) {
	return {
		size,
		usage: bufferUsageFlags(["copy_src", "copy_dst"])
	};
}
// node_modules/@vgpu/core/dist/queue.js
var Queue = class {
	gpu;
	guard;
	constructor(gpu, guard = () => void 0) {
		this.gpu = gpu;
		this.guard = guard;
	}
	writeBuffer(buffer, offset, data) {
		this.guard("Queue.writeBuffer");
		this.gpu.writeBuffer(buffer, offset, data);
	}
	async flush() {
		this.guard("Queue.flush");
		await this.gpu.onSubmittedWorkDone?.();
		this.guard("Queue.flush");
	}
};
// node_modules/@vgpu/core/dist/shader.js
var Shader = class {
	gpu;
	resolved;
	constructor(gpu, resolved) {
		this.gpu = gpu;
		this.resolved = resolved;
	}
	dispose() {}
	get kind() {
		return this.resolved.kind;
	}
	get source() {
		return this.resolved.source;
	}
	get code() {
		return this.resolved.wgsl;
	}
	get entryPoints() {
		return this.resolved.entryPoints;
	}
	get stats() {
		return this.resolved.stats;
	}
};
// node_modules/@vgpu/core/dist/texture.js
var textureBrand = Symbol.for("vgpu/Texture");
var textureResizeLock = Symbol.for("vgpu/Texture/resizeLock");
var Texture = class {
	device;
	ownership;
	[textureBrand] = true;
	destroySignal = new DestroySignal();
	identity = createResourceIdentity("texture");
	currentGpu;
	currentOptions;
	defaultView = null;
	resizeLock;
	destroyed = false;
	constructor(device, gpu, options, ownership = "owned") {
		this.device = device;
		this.ownership = ownership;
		this.currentGpu = gpu;
		this.currentOptions = options;
		Object.defineProperty(this, textureResizeLock, { value: (reason) => {
			this.resizeLock = reason;
		} });
	}
	get gpu() {
		return this.currentGpu;
	}
	get options() {
		return this.currentOptions;
	}
	get size() {
		return this.options.size;
	}
	get format() {
		return this.options.format;
	}
	get usage() {
		return this.options.usage;
	}
	get mipLevelCount() {
		return this.options.mipLevelCount ?? 1;
	}
	get sampleCount() {
		return this.options.sampleCount ?? 1;
	}
	get dimension() {
		return this.options.dimension ?? "2d";
	}
	get viewFormats() {
		return this.options.viewFormats ?? [];
	}
	get label() {
		return this.options.label;
	}
	get resourceIdentity() {
		return this.identity;
	}
	onDestroy(cb) {
		return this.destroySignal.onDestroy(this, cb);
	}
	get view() {
		this.assertAlive();
		this.defaultView ??= this.createView();
		return this.defaultView;
	}
	createView(desc) {
		this.assertAlive("Texture.createView");
		return this.gpu.createView(desc);
	}
	resize(size) {
		this.assertAlive();
		if (this.ownership === "external") throw new ValidationError({
			code: "VGPU-CORE-EXTERNAL-TEXTURE",
			message: "Texture wraps an externally owned GPUTexture and cannot be resized.",
			where: "Texture.resize"
		});
		if (this.resizeLock) throw new ValidationError({
			code: "VGPU-CORE-TEXTURE-RESIZE-LOCKED",
			message: this.resizeLock,
			where: "Texture.resize"
		});
		const currentDepth = this.options.size[2] ?? 1;
		const nextDepth = size[2] ?? currentDepth;
		if (this.options.size[0] === size[0] && this.options.size[1] === size[1] && currentDepth === nextDepth) return false;
		const nextSize = size[2] === void 0 && this.options.size[2] === void 0 ? [size[0], size[1]] : [
			size[0],
			size[1],
			nextDepth
		];
		const nextOptions = {
			...this.options,
			size: nextSize
		};
		const oldGpu = this.gpu;
		this.currentGpu = this.device.gpu.createTexture(toGPUTextureDescriptor(nextOptions));
		this.currentOptions = nextOptions;
		this.defaultView = null;
		oldGpu.destroy();
		return true;
	}
	/**
	* Raw, unpadded texel bytes in this texture's own format (row stride padding removed).
	* `byteLength` is `width * height * bytesPerPixel(format)`; `bgra*` bytes are swizzled to RGBA order.
	* Use `readFloats()` for float formats to get decoded component values.
	*/
	async read() {
		this.assertAlive("Texture.read");
		const info = textureReadbackFormat(this.options.format, "Texture.read");
		if (isMockGPUTexture(this.gpu)) return readMockTextureBytes(this.gpu.__vgpuMockBytes, this.options.size, info);
		const result = await this.device.readback.readTexture(this.gpu, this.options.size, this.options.format);
		this.assertAlive("Texture.read");
		return result;
	}
	/**
	* Texel components decoded to f32, row-major, `width * height * components(format)` long.
	* `float16`/`float32` formats keep their HDR values (no clamping); `unorm8` formats are
	* normalized to `[0, 1]` without srgb gamma conversion.
	*/
	async readFloats() {
		textureReadbackFormat(this.options.format, "Texture.readFloats");
		return decodeTextureFloats(await this.read(), this.options.format);
	}
	destroy() {
		if (this.destroyed) return;
		this.destroyed = true;
		this.defaultView = null;
		this.destroySignal.emit(this);
		if (this.ownership === "external") return;
		if (!isMockGPUTexture(this.gpu)) this.gpu.destroy();
	}
	dispose() {
		this.destroy();
	}
	assertAlive(where = "Texture") {
		if (this.destroyed) throw new ValidationError({
			code: "VGPU-CORE-TEXTURE-DESTROYED",
			message: "Texture is destroyed",
			where
		});
		this.device.assertUsable?.(where);
	}
};
function toGPUTextureDescriptor(opts) {
	const desc = {
		label: opts.label,
		size: {
			width: opts.size[0],
			height: opts.size[1],
			depthOrArrayLayers: opts.size[2] ?? 1
		},
		format: opts.format,
		usage: textureUsageFlags(opts.usage)
	};
	if (opts.mipLevelCount !== void 0) desc.mipLevelCount = opts.mipLevelCount;
	if (opts.sampleCount !== void 0) desc.sampleCount = opts.sampleCount;
	if (opts.dimension !== void 0) desc.dimension = opts.dimension;
	if (opts.viewFormats !== void 0) desc.viewFormats = [...opts.viewFormats];
	return desc;
}
// node_modules/@vgpu/core/dist/device.js
var Device = class {
	gpu;
	adapterInfo;
	queue;
	/** @internal — use Buffer.read() and Texture.read() instead */
	readback;
	isCompatibilityMode;
	scopes = [];
	ownership;
	state = "alive";
	lossInfo;
	observeLoss = true;
	constructor(gpu, adapterInfo = null, ownershipOrOptions = "owned", options = {}) {
		this.gpu = gpu;
		this.adapterInfo = adapterInfo;
		Object.defineProperty(this, "assertUsable", { value: (where) => this.#assertUsable(where) });
		this.ownership = typeof ownershipOrOptions === "string" ? ownershipOrOptions : "owned";
		const opts = typeof ownershipOrOptions === "string" ? options : ownershipOrOptions;
		this.isCompatibilityMode = opts.isCompatibilityMode ?? false;
		this.queue = new Queue(gpu.queue, (where) => this.#assertUsable(where));
		this.readback = new Readback(gpu);
		const lost = gpu.lost;
		if (lost && typeof lost.then === "function") Promise.resolve(lost).then((info) => {
			if (!this.observeLoss || this.state !== "alive") return;
			this.lossInfo = info;
			this.state = "lost";
		}, () => void 0);
	}
	get limits() {
		this.#assertUsable("Device.limits");
		return this.gpu.limits;
	}
	get features() {
		this.#assertUsable("Device.features");
		return this.gpu.features;
	}
	createShader(input) {
		this.#assertUsable("Device.createShader");
		const resolved = typeof input === "string" ? compile(input) : input;
		return new Shader(this.gpu.createShaderModule({ code: resolved.wgsl }), resolved);
	}
	createTexture(opts) {
		this.#assertUsable("Device.createTexture");
		return new Texture(this, this.gpu.createTexture(toGPUTextureDescriptor(opts)), opts);
	}
	createBuffer(opts) {
		this.#assertUsable("Device.createBuffer");
		const error = validateBufferOptions(opts);
		if (error) this.captureError(error);
		const desc = error ? mockBufferDescriptor(Math.max(4, opts.size || 4)) : toGPUBufferDescriptor(opts);
		return new Buffer(this, this.gpu.createBuffer(desc), opts);
	}
	/** Wraps a caller-owned GPUBuffer without taking ownership of its native lifetime. */
	wrapBuffer(buffer) {
		this.#assertUsable("Device.wrapBuffer");
		if (!isExternalBufferShape(buffer)) throw new ValidationError({
			code: "VGPU-EXTERNAL-BUFFER-INVALID",
			message: "Device.wrapBuffer requires a GPUBuffer with finite size and usage properties.",
			where: "Device.wrapBuffer",
			fix: "Pass a live GPUBuffer created for this GPUDevice."
		});
		const options = {
			size: buffer.size,
			usage: bufferUsageNames(buffer.usage),
			...buffer.label ? { label: buffer.label } : {}
		};
		return new Buffer(this, buffer, options, "external");
	}
	pushErrorScope(filter) {
		this.#assertUsable("Device.pushErrorScope");
		this.scopes.push([]);
		this.gpu.pushErrorScope?.(filter);
	}
	async popErrorScope() {
		this.#assertUsable("Device.popErrorScope");
		const scope = this.scopes.pop();
		const nativeError = await this.gpu.popErrorScope?.();
		this.#assertUsable("Device.popErrorScope");
		return scope?.[0] ?? nativeErrorToVGPUError(nativeError) ?? null;
	}
	#assertUsable(where) {
		if (this.state === "alive") return;
		if (this.state === "disposed") throw new ValidationError({
			code: "VGPU-DEVICE-DISPOSED",
			message: "The GPU device wrapper has been disposed.",
			where,
			fix: "Create a new Gpu instance before performing more work."
		});
		const reason = this.lossInfo?.reason;
		const nativeMessage = this.lossInfo?.message;
		throw new ValidationError({
			code: "VGPU-DEVICE-LOST",
			message: `The GPU device was lost${reason ? ` (${reason})` : ""}${nativeMessage ? `: ${nativeMessage}` : "."}`,
			where,
			cause: this.lossInfo
		});
	}
	destroy() {
		if (this.state === "disposed") return;
		const wasLost = this.state === "lost";
		this.state = "disposed";
		this.observeLoss = false;
		this.scopes.length = 0;
		this.readback.destroy();
		if (this.ownership === "owned" && !wasLost) this.gpu.destroy();
	}
	dispose() {
		this.destroy();
	}
	captureError(error) {
		const scope = this.scopes.at(-1);
		if (scope) scope.push(error);
		else throw error;
	}
};
function validateBufferOptions(opts) {
	if (!Number.isFinite(opts.size) || opts.size <= 0) return invalidUsage("Buffer size must be greater than zero.");
	if (opts.usage.length === 0) return invalidUsage("Buffer usage must not be empty.");
	return null;
}
function invalidUsage(message) {
	return new ValidationError({
		code: "VGPU-CORE-INVALID-USAGE",
		message,
		where: "Device.createBuffer"
	});
}
function toGPUBufferDescriptor(opts) {
	return {
		label: opts.label,
		size: opts.size,
		usage: bufferUsageFlags(opts.usage)
	};
}
function nativeErrorToVGPUError(error) {
	if (!error) return null;
	return new ValidationError({
		code: "VGPU-CORE-VALIDATION",
		message: error.message,
		where: "GPUDevice.popErrorScope",
		cause: error
	});
}
function isExternalBufferShape(value) {
	if (typeof value !== "object" && typeof value !== "function" || value === null) return false;
	const buffer = value;
	return Number.isSafeInteger(buffer.size) && (buffer.size ?? -1) >= 0 && Number.isSafeInteger(buffer.usage) && (buffer.usage ?? -1) >= 0 && typeof buffer.destroy === "function";
}
var bufferUsages = [
	"map_read",
	"map_write",
	"copy_src",
	"copy_dst",
	"index",
	"vertex",
	"uniform",
	"storage",
	"indirect",
	"query_resolve"
];
function bufferUsageNames(flags) {
	return bufferUsages.filter((usage) => (flags & bufferUsageFlags([usage])) !== 0);
}
// node_modules/@vgpu/core/dist/bind-group-metadata.js
var layoutMetadata = /* @__PURE__ */ new WeakMap();
var bindGroupMetadata = /* @__PURE__ */ new WeakMap();
/**
* Associates descriptor metadata with a layout and returns the layout unchanged.
*
* The association is stored in a `WeakMap` so metadata follows object lifetime:
* keeping validation metadata must never keep GPU objects alive or alter their
* public shape.
*/
function attachBindGroupLayoutMetadata(layout, metadata) {
	layoutMetadata.set(layout, cloneLayoutMetadata(metadata));
	return layout;
}
/** Returns descriptor metadata previously attached to a layout, if vgpu knows it. */
function bindGroupLayoutMetadata(layout) {
	return layoutMetadata.get(layout);
}
/** Returns descriptor metadata previously attached to a bind group, if vgpu knows it. */
function bindGroupMetadataFor(bindGroup) {
	return bindGroupMetadata.get(bindGroup);
}
function cloneLayoutMetadata(metadata) {
	return { entries: metadata.entries.map((entry) => ({ ...entry })) };
}
export { Texture as a, createResourceIdentity as c, Device as i, VGPUError as l, bindGroupLayoutMetadata as n, Buffer as o, bindGroupMetadataFor as r, DestroySignal as s, attachBindGroupLayoutMetadata as t, validateRequiredFeatures as u };
