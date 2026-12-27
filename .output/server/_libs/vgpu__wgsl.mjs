// node_modules/@vgpu/wgsl/dist/runtime/errors.js
var VGPUError = class extends Error {
	code;
	line;
	column;
	severity;
	metadata;
	relatedDiagnostics;
	/** Actionable remediation text. Forwarded verbatim from the underlying error when there is one. */
	fix;
	/** Coarse origin of the failure (e.g. `"resolveShader"`), mirroring `@vgpu/core`'s `VGPUError`. */
	where;
	cause;
	constructor(code, message, line = 1, column = 1, severity = "error") {
		super(message);
		this.name = "VGPUError";
		this.code = code;
		this.line = line;
		this.column = column;
		this.severity = severity;
	}
};
/**
* Builds a `WGSLError` carrying remediation metadata (`fix`/`where`/`cause`). Kept separate from
* `wgslError` so the ~15 existing positional call sites stay untouched.
*/
function wgslErrorWithFix(code, message, data = {}) {
	const error = new VGPUError(code, message, data.line ?? 1, data.column ?? 1, data.severity ?? "error");
	if (data.fix !== void 0) error.fix = data.fix;
	if (data.where !== void 0) error.where = data.where;
	if (data.cause !== void 0) error.cause = data.cause;
	if (data.metadata !== void 0) error.metadata = data.metadata;
	return error;
}
function wgslError(code, message, line = 1, column = 1) {
	return new VGPUError(code, message, line, column);
}
// node_modules/@vgpu/wgsl/dist/runtime/parser.js
var declKinds = /* @__PURE__ */ new Set([
	"fn",
	"struct",
	"const",
	"alias",
	"var",
	"override"
]);
function parseModule(tokens) {
	const imports = [];
	const locals = [];
	const exports = [];
	let i = 0;
	let sawDecl = false;
	let depth = 0;
	while (i < tokens.length) {
		const token = tokens[i];
		if (token.text === "{") {
			depth++;
			i++;
			continue;
		}
		if (token.text === "}") {
			depth = Math.max(0, depth - 1);
			i++;
			continue;
		}
		if (isComment(token)) {
			i++;
			continue;
		}
		if (depth > 0) {
			i++;
			continue;
		}
		if (token.text === "import") {
			if (sawDecl) throw wgslError("VGPU-WGSL-IMP-ORDER", "Imports must precede declarations", token.line, token.column);
			const [decl, next] = parseImport(tokens, i);
			imports.push(decl);
			i = next;
			continue;
		}
		if (token.text === "export" && tokens[i + 1]?.text === "{") throw wgslError("VGPU-WGSL-EXP-REEXPORT-CYCLE", "Re-export cycles are not supported", token.line, token.column);
		if (token.text === "@" && tokens[i + 2]?.text === "export" && tokens[i + 3]?.text === "@") throw wgslError("VGPU-WGSL-EXP-NOTDECL", "Repeated export attributes", token.line, token.column);
		const exported = token.text === "export" || token.text === "@" && tokens[i + 2]?.text === "export";
		const kindIndex = exported ? skipAttrs(tokens, token.text === "export" ? i + 1 : i + 3) : i;
		const kind = tokens[kindIndex];
		if (kind && declKinds.has(kind.text)) {
			const name = findDeclName(tokens, kindIndex);
			locals.push({
				name,
				localName: name,
				kind: kind.text
			});
			if (exported) exports.push({
				name,
				localName: name,
				kind: kind.text
			});
			sawDecl = true;
		}
		i++;
	}
	return {
		imports,
		exports,
		locals
	};
}
function parseImport(tokens, start) {
	let i = start + 1;
	const bindings = [];
	if (tokens[i]?.text === "{") {
		i++;
		while (tokens[i] && tokens[i].text !== "}") {
			if (isComment(tokens[i])) {
				i++;
				continue;
			}
			const imported = expectIdent$1(tokens[i]);
			let local = imported;
			i++;
			if (tokens[i]?.text === "as") {
				local = expectIdent$1(tokens[i + 1]);
				i += 2;
			}
			bindings.push({
				imported,
				local
			});
			if (tokens[i]?.text === ",") i++;
		}
		i++;
		expectText(tokens[i], "from");
		i++;
	} else if (tokens[i]?.text === "*") {
		expectText(tokens[i + 1], "as");
		bindings.push({
			imported: "*",
			local: expectIdent$1(tokens[i + 2]),
			namespace: true
		});
		i += 3;
		expectText(tokens[i], "from");
		i++;
	} else if (tokens[i]?.kind === "string") throw wgslError("VGPU-WGSL-IMP-SIDEEFFECT", "Side-effect imports are not supported", tokens[i].line, tokens[i].column);
	else throw wgslError("VGPU-WGSL-IMP-DEFAULT", "Default imports are not supported", tokens[i]?.line, tokens[i]?.column);
	const fromToken = tokens[i];
	if (fromToken?.kind !== "string") throw wgslError("VGPU-WGSL-RES-NOTFOUND", "Import path must be a string", fromToken?.line, fromToken?.column);
	const from = fromToken.text.slice(1, -1);
	i++;
	if (tokens[i]?.text === ";") i++;
	return [{
		from,
		bindings,
		start: tokens[start].start,
		end: tokens[i - 1].end
	}, i];
}
function skipAttrs(tokens, i) {
	while (tokens[i]?.text === "@") {
		i += 2;
		if (tokens[i]?.text === "(") while (tokens[i] && tokens[i].text !== ")") i++;
		if (tokens[i]?.text === ")") i++;
	}
	return i;
}
function findDeclName(tokens, kindIndex) {
	let i = kindIndex + 1;
	if (tokens[kindIndex]?.text === "var" && tokens[i]?.text === "<") while (tokens[i] && tokens[i].text !== ">") i++;
	for (; i < tokens.length; i++) if (tokens[i].kind === "ident") return tokens[i].text;
	throw wgslError("VGPU-WGSL-EXP-NOTDECL", "Exported declaration has no name", tokens[kindIndex]?.line, tokens[kindIndex]?.column);
}
function expectText(token, text) {
	if (token?.text !== text) throw wgslError("VGPU-WGSL-IMP-DEFAULT", `Expected ${text}`, token?.line, token?.column);
}
function expectIdent$1(token) {
	if (token?.kind !== "ident") throw wgslError("VGPU-WGSL-IMP-DEFAULT", "Expected identifier", token?.line, token?.column);
	return token.text;
}
function isComment(token) {
	return token.kind === "lineComment" || token.kind === "blockComment";
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-bind-layout.js
function bindingKind(type, addressSpace) {
	if (addressSpace === "uniform" || addressSpace === "storage") return "buffer";
	if (type.kind === "sampler") return "sampler";
	if (type.kind === "texture") return type.textureKind === "texture_external" ? "externalTexture" : "texture";
	return "unknown";
}
function reflectedBindingLayout(kind, addressSpace, access, type, layout) {
	if (kind === "buffer") return reflectedBufferLayout(addressSpace, access, layout);
	if (type.kind === "sampler") return reflectedSamplerLayout(type);
	if (type.kind !== "texture") return void 0;
	if (type.textureKind === "texture_external") return {
		kind: "externalTexture",
		externalTexture: {}
	};
	if (type.textureKind.startsWith("texture_storage_")) return reflectedStorageTextureLayout(type);
	return reflectedSampledTextureLayout(type);
}
function reflectedBufferLayout(addressSpace, access, layout) {
	return {
		kind: "buffer",
		buffer: {
			type: addressSpace === "uniform" ? "uniform" : access === "read" ? "read-only-storage" : "storage",
			hasDynamicOffset: false,
			minBindingSize: layout?.size
		}
	};
}
function reflectedSamplerLayout(type) {
	return {
		kind: "sampler",
		sampler: { type: type.comparison ? "comparison" : "filtering" }
	};
}
function reflectedStorageTextureLayout(type) {
	return {
		kind: "storageTexture",
		storageTexture: {
			access: storageTextureAccess(type.access),
			format: type.texelFormat ?? "rgba8unorm",
			viewDimension: textureViewDimension(type.dimension)
		}
	};
}
function reflectedSampledTextureLayout(type) {
	return {
		kind: "texture",
		texture: {
			sampleType: textureSampleType(type),
			viewDimension: textureViewDimension(type.dimension),
			multisampled: type.dimension === "multisampled_2d" || type.dimension === "depth_multisampled_2d"
		}
	};
}
function textureSampleType(type) {
	if (type.textureKind.startsWith("texture_depth_")) return "depth";
	const sample = type.sampleType;
	if (sample?.kind === "scalar" && sample.name === "i32") return "sint";
	if (sample?.kind === "scalar" && sample.name === "u32") return "uint";
	return "unfilterable-float";
}
function textureViewDimension(dimension) {
	switch (dimension) {
		case "1d": return "1d";
		case "2d_array":
		case "depth_2d_array": return "2d-array";
		case "cube":
		case "depth_cube": return "cube";
		case "cube_array":
		case "depth_cube_array": return "cube-array";
		case "3d": return "3d";
		default: return "2d";
	}
}
function storageTextureAccess(access) {
	if (access === "read") return "read-only";
	if (access === "read_write") return "read-write";
	return "write-only";
}
// node_modules/@vgpu/wgsl/dist/runtime/xxh64.js
var mask = (1n << 64n) - 1n;
var p1 = 11400714785074694791n, p2 = 14029467366897019727n, p3 = 1609587929392839161n;
var p4 = 9650029242287828579n, p5 = 2870177450012600261n;
function xxh64(text, seed = 0n) {
	const input = new TextEncoder().encode(text);
	let index = 0;
	let h;
	if (input.length >= 32) {
		let v1 = seed + p1 + p2, v2 = seed + p2, v3 = seed, v4 = seed - p1;
		const limit = input.length - 32;
		do {
			v1 = round(v1, lane(input, index));
			index += 8;
			v2 = round(v2, lane(input, index));
			index += 8;
			v3 = round(v3, lane(input, index));
			index += 8;
			v4 = round(v4, lane(input, index));
			index += 8;
		} while (index <= limit);
		h = rotl(v1, 1n) + rotl(v2, 7n) + rotl(v3, 12n) + rotl(v4, 18n);
		h = merge(h, v1);
		h = merge(h, v2);
		h = merge(h, v3);
		h = merge(h, v4);
	} else h = seed + p5;
	h = h + BigInt(input.length) & mask;
	while (index + 8 <= input.length) {
		h ^= round(0n, lane(input, index));
		h = rotl(h, 27n) * p1 + p4 & mask;
		index += 8;
	}
	if (index + 4 <= input.length) {
		h ^= u32(input, index) * p1 & mask;
		h = rotl(h, 23n) * p2 + p3 & mask;
		index += 4;
	}
	while (index < input.length) {
		h ^= BigInt(input[index]) * p5 & mask;
		h = rotl(h, 11n) * p1 & mask;
		index++;
	}
	h ^= h >> 33n;
	h = h * p2 & mask;
	h ^= h >> 29n;
	h = h * p3 & mask;
	h ^= h >> 32n;
	return h.toString(16).padStart(16, "0");
}
function round(acc, laneValue) {
	return rotl(acc + laneValue * p2 & mask, 31n) * p1 & mask;
}
function merge(acc, value) {
	acc ^= round(0n, value);
	return acc * p1 + p4 & mask;
}
function rotl(x, bits) {
	return (x << bits | x >> 64n - bits) & mask;
}
function lane(input, index) {
	let v = 0n;
	for (let i = 7; i >= 0; i--) v = (v << 8n) + BigInt(input[index + i]);
	return v;
}
function u32(input, index) {
	return BigInt(input[index]) | BigInt(input[index + 1]) << 8n | BigInt(input[index + 2]) << 16n | BigInt(input[index + 3]) << 24n;
}
// node_modules/@vgpu/wgsl/dist/runtime/mangler.js
function hash64(text) {
	return xxh64(text);
}
function hash8(path) {
	return hash64(path).slice(0, 8);
}
function mangle(path, name) {
	return `_vgsl_${hash8(path)}__${name}`;
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-utils.js
function numericAttr(attrs, name) {
	const attr = attrs.find((item) => item.name === name);
	if (!attr) return void 0;
	const text = attr.args.map((token) => token.text).join("");
	const value = Number(text.replace(/[ui]$/, ""));
	return Number.isFinite(value) ? value : void 0;
}
function splitGeneric(tokens) {
	const parts = [[]];
	let angle = 0;
	let paren = 0;
	for (const token of tokens) {
		if (token.text === "<") angle++;
		else if (token.text === ">") angle = Math.max(0, angle - 1);
		else if (token.text === "(") paren++;
		else if (token.text === ")") paren = Math.max(0, paren - 1);
		if (token.text === "," && angle === 0 && paren === 0) {
			parts.push([]);
			continue;
		}
		parts[parts.length - 1].push(token);
	}
	return parts.map(trim).filter((part) => part.length > 0);
}
function trim(tokens) {
	let start = 0;
	let end = tokens.length;
	while (start < end && tokens[start].text === ",") start++;
	while (end > start && tokens[end - 1].text === ",") end--;
	return tokens.slice(start, end);
}
function literalArrayCount(text) {
	if (text === void 0) return void 0;
	if (!isLiteralArrayCount(text)) return void 0;
	return Number(text.replace(/[ui]$/, ""));
}
function isLiteralArrayCount(text) {
	return /^(0|[1-9][0-9]*)([ui])?$/.test(text);
}
function normalizeAccess(value) {
	if (value === "read" || value === "write" || value === "read_write") return value;
}
function scalarName(text) {
	return [
		"f32",
		"f16",
		"i32",
		"u32",
		"bool"
	].find((name) => name === text);
}
function suffixScalar(suffix) {
	return {
		kind: "scalar",
		name: suffix === "f" ? "f32" : suffix === "h" ? "f16" : suffix === "i" ? "i32" : "u32"
	};
}
function scalarSize(name) {
	return name === "f16" ? 2 : 4;
}
function roundUp(align, value) {
	return Math.ceil(value / align) * align;
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-type-parser.js
function parseType(tokens) {
	const trimmed = trim(tokens);
	if (trimmed.length === 0) throw wgslError("VGPU-WGSL-REFLECT-TYPE", "Expected WGSL type");
	const text = trimmed.map((token) => token.text).join("");
	const scalar = parseScalarOrShorthandType(text);
	if (scalar) return scalar;
	if (trimmed[1]?.text === "<") {
		const generic = parseGenericType(trimmed[0].text, splitGeneric(trimmed.slice(2, -1)));
		if (generic) return generic;
	}
	const texture = parseTextureIdentifier(text);
	if (texture) return texture;
	return parseIdentifierType(text);
}
function parseScalarOrShorthandType(text) {
	const scalar = scalarName(text);
	if (scalar) return {
		kind: "scalar",
		name: scalar
	};
	const vec = text.match(/^vec([234])([fiuh])$/);
	if (vec) return {
		kind: "vector",
		width: Number(vec[1]),
		element: suffixScalar(vec[2])
	};
	const mat = text.match(/^mat([234])x([234])([fh])$/);
	if (mat) {
		const element = mat[3] === "h" ? {
			kind: "scalar",
			name: "f16"
		} : {
			kind: "scalar",
			name: "f32"
		};
		return {
			kind: "matrix",
			columns: Number(mat[1]),
			rows: Number(mat[2]),
			element
		};
	}
}
function parseGenericType(head, inner) {
	if (head === "array") {
		const countExpression = inner[1]?.map((t) => t.text).join("");
		const count = countExpression === void 0 ? void 0 : literalArrayCount(countExpression);
		return {
			kind: "array",
			element: parseType(inner[0] ?? []),
			count,
			countExpression
		};
	}
	if (head === "atomic") return {
		kind: "atomic",
		element: parseType(inner[0] ?? [])
	};
	if (head === "vec2" || head === "vec3" || head === "vec4") return {
		kind: "vector",
		width: Number(head.slice(3)),
		element: parseType(inner[0] ?? [])
	};
	if (/^mat[234]x[234]$/.test(head)) return {
		kind: "matrix",
		columns: Number(head[3]),
		rows: Number(head[5]),
		element: parseType(inner[0] ?? [])
	};
	if (head === "ptr") return {
		kind: "ptr",
		addressSpace: inner[0]?.map((t) => t.text).join("") ?? "",
		element: parseType(inner[1] ?? []),
		access: inner[2]?.map((t) => t.text).join("")
	};
	if (head === "sampler") return {
		kind: "sampler",
		comparison: false
	};
	if (head.startsWith("texture_storage_")) return {
		kind: "texture",
		textureKind: head,
		dimension: head.slice(16),
		texelFormat: inner[0]?.map((t) => t.text).join(""),
		access: normalizeAccess(inner[1]?.map((t) => t.text).join(""))
	};
	if (head.startsWith("texture_")) return {
		kind: "texture",
		textureKind: head,
		dimension: head.slice(8),
		sampleType: inner[0] ? parseType(inner[0]) : void 0
	};
}
function parseTextureIdentifier(text) {
	if (text === "sampler" || text === "sampler_comparison") return {
		kind: "sampler",
		comparison: text === "sampler_comparison"
	};
	if (text === "texture_external") return {
		kind: "texture",
		textureKind: text
	};
	if (text.startsWith("texture_depth_")) return {
		kind: "texture",
		textureKind: text,
		dimension: text.slice(8)
	};
	if (text.startsWith("texture_")) return {
		kind: "texture",
		textureKind: text,
		dimension: text.slice(8)
	};
}
function parseIdentifierType(text) {
	return {
		kind: "identifier",
		name: text
	};
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-token-utils.js
function expectIdent(token) {
	if (token?.kind !== "ident" && token?.kind !== "keyword") throw wgslError("VGPU-WGSL-REFLECT-PARSE", "Expected identifier", token?.line, token?.column);
	return token.text;
}
function findNext(tokens, start, text) {
	for (let i = start; i < tokens.length; i++) if (tokens[i].text === text) return i;
	throw wgslError("VGPU-WGSL-REFLECT-PARSE", `Expected ${text}`, tokens[start]?.line, tokens[start]?.column);
}
function findToken(tokens, start, end, text) {
	for (let i = start; i < end; i++) if (tokens[i].text === text) return i;
}
function skipUntil(tokens, start, text) {
	let depth = 0;
	for (let i = start; i < tokens.length; i++) {
		if (tokens[i].text === "{" || tokens[i].text === "(") depth++;
		if (tokens[i].text === "}" || tokens[i].text === ")") depth = Math.max(0, depth - 1);
		if (depth === 0 && tokens[i].text === text) return i;
	}
	return tokens.length;
}
function matching(tokens, open) {
	const start = tokens[open].text;
	const end = start === "(" ? ")" : start === "{" ? "}" : ">";
	let depth = 0;
	for (let i = open; i < tokens.length; i++) {
		if (tokens[i].text === start) depth++;
		if (tokens[i].text === end) {
			depth--;
			if (depth === 0) return i;
		}
	}
	throw wgslError("VGPU-WGSL-REFLECT-PARSE", `Unclosed ${start}`, tokens[open]?.line, tokens[open]?.column);
}
function readAttrs(tokens, start) {
	const attrs = [];
	let i = start;
	while (tokens[i]?.text === "@") {
		const token = tokens[i];
		const name = expectIdent(tokens[i + 1]);
		i += 2;
		let args = [];
		if (tokens[i]?.text === "(") {
			const close = matching(tokens, i);
			args = tokens.slice(i + 1, close);
			i = close + 1;
		}
		attrs.push({
			name,
			args,
			token
		});
	}
	return [attrs, i];
}
function typeName(type) {
	switch (type.kind) {
		case "scalar": return type.name;
		case "identifier": return type.name;
		case "vector": return `vec${type.width}<${typeName(type.element)}>`;
		case "matrix": return `mat${type.columns}x${type.rows}<${typeName(type.element)}>`;
		case "array": return `array<${typeName(type.element)}${type.count === void 0 ? "" : `,${type.count}`}>`;
		default: return type.kind;
	}
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-entry-points.js
function parseWorkgroupSize(attrs) {
	const attr = attrs.find((item) => item.name === "workgroup_size");
	if (!attr) return void 0;
	const values = splitGeneric(attr.args).map((part) => Number(part.map((token) => token.text).join("")));
	return [
		values[0] ?? 1,
		values[1] ?? 1,
		values[2] ?? 1
	];
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-vars.js
function parseVarTemplate(tokens, index) {
	if (tokens[index]?.text !== "<") return { after: index };
	const close = findNext(tokens, index, ">");
	const parts = splitGeneric(tokens.slice(index + 1, close)).map((part) => part.map((t) => t.text).join(""));
	return {
		addressSpace: parts[0],
		access: normalizeAccess(parts[1]),
		after: close + 1
	};
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-declarations.js
function parseDeclarations(module) {
	const structs = [];
	const aliases = [];
	const vars = [];
	const entries = [];
	const overrides = [];
	const features = [];
	const tokens = module.tokens.filter((token) => token.kind !== "lineComment" && token.kind !== "blockComment");
	let i = 0;
	let depth = 0;
	while (i < tokens.length) {
		const token = tokens[i];
		if (token.text === "{") {
			depth++;
			i++;
			continue;
		}
		if (token.text === "}") {
			depth = Math.max(0, depth - 1);
			i++;
			continue;
		}
		if (depth > 0) {
			i++;
			continue;
		}
		const start = i;
		const [attrs, afterAttrs] = readAttrs(tokens, i);
		i = afterAttrs;
		if (tokens[i]?.text === "export") i++;
		const kind = tokens[i]?.text;
		if (kind === "enable") {
			if (tokens[i + 1]?.kind === "ident") features.push(tokens[i + 1].text);
			i = skipUntil(tokens, i, ";") + 1;
			continue;
		}
		if (kind === "struct") {
			const result = parseStructDecl(module, tokens, i, attrs);
			if (result.item) structs.push(result.item);
			i = result.next;
			continue;
		}
		if (kind === "alias") {
			const result = parseAliasDecl(module, tokens, i, attrs);
			if (result.item) aliases.push(result.item);
			i = result.next;
			continue;
		}
		if (kind === "var") {
			const result = parseVarDecl(module, tokens, i, attrs);
			if (result.item) vars.push(result.item);
			i = result.next;
			continue;
		}
		if (kind === "fn") {
			const result = parseEntryPointDecl(module, tokens, i, attrs);
			if (result.item) entries.push(result.item);
			i = result.next;
			continue;
		}
		if (kind === "override") {
			const result = parseOverrideDecl(tokens, i, attrs);
			if (result.item) overrides.push(result.item);
			i = result.next;
			continue;
		}
		i = Math.max(start + 1, i + 1);
	}
	return {
		structs,
		aliases,
		vars,
		entries,
		overrides,
		features
	};
}
function parseStructDecl(module, tokens, index, attrs) {
	const name = expectIdent(tokens[index + 1]);
	const open = findNext(tokens, index + 2, "{");
	const close = matching(tokens, open);
	return {
		item: {
			name,
			originalName: name,
			mangledName: mangledDeclName(module, name, "struct"),
			members: parseMembers(tokens.slice(open + 1, close)),
			path: module.path
		},
		next: close + 1
	};
}
function parseAliasDecl(module, tokens, index, attrs) {
	const name = expectIdent(tokens[index + 1]);
	const eq = findNext(tokens, index + 2, "=");
	const end = skipUntil(tokens, eq + 1, ";");
	return {
		item: {
			name,
			originalName: name,
			mangledName: mangledDeclName(module, name, "alias"),
			target: parseType(tokens.slice(eq + 1, end)),
			path: module.path
		},
		next: end + 1
	};
}
function parseVarDecl(module, tokens, index, attrs) {
	const { addressSpace, access, after } = parseVarTemplate(tokens, index + 1);
	const name = expectIdent(tokens[after]);
	const colon = findNext(tokens, after + 1, ":");
	const end = skipUntil(tokens, colon + 1, ";");
	return {
		item: {
			path: module.path,
			name,
			mangledName: isBindingVar(attrs) ? name : mangledDeclName(module, name, "var"),
			attrs,
			addressSpace,
			access,
			type: parseType(tokens.slice(colon + 1, end))
		},
		next: end + 1
	};
}
function parseEntryPointDecl(module, tokens, index, attrs) {
	const name = expectIdent(tokens[index + 1]);
	const stage = attrs.find((attr) => attr.name === "vertex" || attr.name === "fragment" || attr.name === "compute")?.name;
	if (!stage) return {
		item: void 0,
		next: index + 1
	};
	const open = findNext(tokens, index + 2, "(");
	const close = matching(tokens, open);
	return {
		item: {
			name,
			mangledName: name,
			stage,
			workgroupSize: parseWorkgroupSize(attrs),
			path: module.path,
			params: parseEntryPointParams(tokens.slice(open + 1, close))
		},
		next: close + 1
	};
}
function parseEntryPointParams(tokens) {
	const params = [];
	let i = 0;
	while (i < tokens.length) {
		const [attrs, afterAttrs] = readAttrs(tokens, i);
		i = afterAttrs;
		if (!tokens[i] || tokens[i].text === ",") {
			i++;
			continue;
		}
		const name = expectIdent(tokens[i]);
		const colon = findNext(tokens, i + 1, ":");
		let end = colon + 1;
		let angle = 0;
		while (end < tokens.length) {
			if (tokens[end].text === "<") angle++;
			if (tokens[end].text === ">") angle = Math.max(0, angle - 1);
			if (angle === 0 && tokens[end].text === ",") break;
			end++;
		}
		params.push({
			name,
			attrs,
			type: parseType(tokens.slice(colon + 1, end))
		});
		i = end + 1;
	}
	return params;
}
function parseOverrideDecl(tokens, index, attrs) {
	const name = expectIdent(tokens[index + 1]);
	const end = skipUntil(tokens, index + 1, ";");
	const eq = findToken(tokens, index + 2, end, "=");
	return {
		item: {
			name,
			mangledName: name,
			id: numericAttr(attrs, "id"),
			defaultValue: eq === void 0 ? void 0 : tokens.slice(eq + 1, end).map((t) => t.text).join("")
		},
		next: end + 1
	};
}
function parseMembers(tokens) {
	const members = [];
	let i = 0;
	while (i < tokens.length) {
		const [attrs, afterAttrs] = readAttrs(tokens, i);
		i = afterAttrs;
		if (!tokens[i] || tokens[i].text === "," || tokens[i].text === ";") {
			i++;
			continue;
		}
		const name = expectIdent(tokens[i]);
		const colon = findNext(tokens, i + 1, ":");
		let end = colon + 1;
		let angle = 0;
		while (end < tokens.length) {
			if (tokens[end].text === "<") angle++;
			if (tokens[end].text === ">") angle = Math.max(0, angle - 1);
			if (angle === 0 && (tokens[end].text === "," || tokens[end].text === ";")) break;
			end++;
		}
		members.push({
			name,
			attrs,
			type: parseType(tokens.slice(colon + 1, end)),
			align: numericAttr(attrs, "align"),
			size: numericAttr(attrs, "size")
		});
		i = end + 1;
	}
	return members;
}
function mangledDeclName(module, name, kind) {
	return kind === "override" ? name : mangle(module.path, name);
}
function isBindingVar(attrs) {
	return numericAttr(attrs, "group") !== void 0 || numericAttr(attrs, "binding") !== void 0;
}
// node_modules/@vgpu/wgsl/dist/runtime/diagnostics.js
var ARRAY_LENGTH_FIXIT = "literal length required for auto layout; use draw.group(n, bg) manual binding";
var BOOL_HOST_SHAREABLE_FIXIT = "VGPUError: `bool` is not host-shareable in uniform/storage. Fix: use `u32` (0 | 1) → struct Params { enabled: u32 }";
var MANUAL_GROUP_FIXIT = "use a manual group claim (`draw.group(n, bg)`)";
function arrayLengthError(line = 1, column = 1) {
	return wgslError("VGPU-WGSL-REFLECT-ARRAY-LENGTH", ARRAY_LENGTH_FIXIT, line, column);
}
function boolHostShareableError(line = 1, column = 1) {
	return wgslError("VGPU-WGSL-REFLECT-BOOL-HOST-SHAREABLE", BOOL_HOST_SHAREABLE_FIXIT, line, column);
}
function unknownTypeError(name, file, line = 1, column = 1) {
	return wgslError("VGPU-WGSL-REFLECT-UNKNOWN-TYPE", `type '${name}' is unknown in ${file}; ${MANUAL_GROUP_FIXIT}`, line, column);
}
function namespaceTypeError(name, file, line = 1, column = 1) {
	return wgslError("VGPU-WGSL-REFLECT-NS-TYPE", `type '${name}' is a namespace-member import; use a named import or manual @group(1+) binding`, line, column);
}
function unsupportedTypeError(name, line = 1, column = 1) {
	return wgslError("VGPU-WGSL-REFLECT-NON-HOST-SHAREABLE", `Type ${name} is not host-shareable; ${MANUAL_GROUP_FIXIT}`, line, column);
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-types.js
/** Default layout mode used whenever a layout calculation is requested. */
var DEFAULT_LAYOUT_MODE = "naga-standard";
// node_modules/@vgpu/wgsl/dist/runtime/reflect-symbols.js
function buildModuleSymbols(modules, parsed, resolveImport) {
	const own = /* @__PURE__ */ new Map();
	for (const decls of parsed) {
		const map = /* @__PURE__ */ new Map();
		for (const item of [...decls.structs, ...decls.aliases]) map.set(item.originalName, {
			path: item.path,
			name: item.originalName,
			mangledName: item.mangledName,
			kind: "members" in item ? "struct" : "alias"
		});
		own.set(decls.structs[0]?.path ?? decls.aliases[0]?.path ?? decls.vars[0]?.path ?? "", map);
	}
	const byPath = new Map(modules.map((module) => [module.path, own.get(module.path) ?? /* @__PURE__ */ new Map()]));
	const result = /* @__PURE__ */ new Map();
	for (const module of modules) {
		const map = new Map(byPath.get(module.path));
		for (const imp of module.parsed.imports) addImportedSymbols(module, imp, map, modules, byPath, resolveImport);
		result.set(module.path, map);
	}
	return result;
}
function addImportedSymbols(module, imp, map, modules, byPath, resolveImport) {
	const targetPath = resolveImportPath(imp, module.path, modules, resolveImport);
	const exports = byPath.get(targetPath);
	for (const binding of imp.bindings) {
		if (binding.namespace) {
			map.set(binding.local, {
				path: targetPath,
				name: binding.local,
				mangledName: binding.local,
				kind: "namespace"
			});
			continue;
		}
		const target = exports?.get(binding.imported);
		if (target) map.set(binding.local, target);
	}
}
function buildRegistry(parsed, symbols) {
	const structs = /* @__PURE__ */ new Map();
	const aliases = /* @__PURE__ */ new Map();
	const byMangled = /* @__PURE__ */ new Map();
	const empty = {
		structs,
		aliases,
		byMangled
	};
	for (const decls of parsed) {
		for (const item of decls.structs) {
			const value = {
				name: item.name,
				mangledName: item.mangledName,
				members: item.members.map((member) => ({
					name: member.name,
					type: resolveType(member.type, item.path, symbols, empty),
					align: member.align,
					size: member.size
				}))
			};
			structs.set(item.mangledName, value);
			byMangled.set(item.mangledName, value);
		}
		for (const item of decls.aliases) {
			const value = {
				name: item.name,
				mangledName: item.mangledName,
				target: resolveType(item.target, item.path, symbols, empty)
			};
			aliases.set(item.mangledName, value);
			byMangled.set(item.mangledName, value);
		}
	}
	return {
		structs,
		aliases,
		byMangled
	};
}
function resolveType(type, path, symbols, registry) {
	switch (type.kind) {
		case "identifier": {
			const dot = type.name.indexOf(".");
			if (dot > 0) {
				const ns = type.name.slice(0, dot);
				if ((symbols.get(path)?.get(ns))?.kind === "namespace") throw namespaceTypeError(type.name, path);
			}
			const target = symbols.get(path)?.get(type.name);
			if (target?.kind === "namespace") throw namespaceTypeError(type.name, path);
			if (!target) throw unknownTypeError(type.name, path);
			return {
				kind: "identifier",
				name: target.name,
				mangledName: target.mangledName
			};
		}
		case "array":
		case "atomic":
		case "vector":
		case "matrix":
		case "ptr": return {
			...type,
			element: resolveType(type.element, path, symbols, registry)
		};
		case "texture": return {
			...type,
			sampleType: type.sampleType ? resolveType(type.sampleType, path, symbols, registry) : void 0
		};
		default: return type;
	}
}
function unwrapAlias(type, registry) {
	if (!registry || type.kind !== "identifier") return type;
	const alias = registry.aliases.get(type.mangledName ?? type.name);
	return alias ? unwrapAlias(alias.target, registry) : type;
}
function resolveAliasesDeep(type, registry) {
	const unwrapped = unwrapAlias(type, registry);
	switch (unwrapped.kind) {
		case "array":
		case "atomic":
		case "vector":
		case "matrix":
		case "ptr": return {
			...unwrapped,
			element: resolveAliasesDeep(unwrapped.element, registry)
		};
		case "texture": return {
			...unwrapped,
			sampleType: unwrapped.sampleType ? resolveAliasesDeep(unwrapped.sampleType, registry) : void 0
		};
		default: return unwrapped;
	}
}
function resolveImportPath(imp, owner, modules, resolveImport) {
	const resolved = tryResolveImport(imp, owner, resolveImport);
	if (resolved !== void 0 && modules.some((module) => module.path === resolved)) return resolved;
	const from = imp.from;
	const base = owner.slice(0, owner.lastIndexOf("/") + 1);
	const joined = from.startsWith("/") ? from : normalizeVirtualPath(`${base}${from}`);
	return [from, joined].find((candidate) => modules.some((module) => module.path === candidate)) ?? resolved ?? joined;
}
/**
* Bare specifiers (`@vgpu/wgsl-std/scene`) only resolve through the graph resolver, so failures
* fall back to the relative/absolute heuristic below instead of aborting reflection.
*/
function tryResolveImport(imp, owner, resolveImport) {
	if (!resolveImport) return void 0;
	try {
		return resolveImport(owner, imp);
	} catch {
		return;
	}
}
function normalizeVirtualPath(path) {
	const absolute = path.startsWith("/");
	const parts = [];
	for (const part of path.split("/")) {
		if (!part || part === ".") continue;
		if (part === "..") parts.pop();
		else parts.push(part);
	}
	return `${absolute ? "/" : ""}${parts.join("/")}`;
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-layout.js
/**
* Calculates naga-standard host-shareable layout metadata for uniform/storage values.
* `bool` is rejected because WGSL booleans are not host-shareable, and runtime arrays report
* `runtimeSized` with no fixed byte size so callers can provide the final binding size manually.
*/
function layoutOf(type, addressSpace, name = typeName(type), mangledName = name, registry) {
	return layoutResolvedType(registry ? resolveAliasesDeep(type, registry) : type, addressSpace, name, mangledName, registry);
}
function layoutResolvedType(type, addressSpace, name, mangledName, registry) {
	switch (type.kind) {
		case "scalar": return layoutScalar(type, addressSpace, name, mangledName);
		case "atomic": return layoutAtomic(type, addressSpace, name, mangledName);
		case "vector": return layoutVector(type, addressSpace, name, mangledName, registry);
		case "matrix": return layoutMatrix(type, addressSpace, name, mangledName, registry);
		case "array": return layoutArray(type, addressSpace, name, mangledName, registry);
		case "identifier": return layoutStruct(type, addressSpace, name, mangledName, registry);
		default: throw unsupportedTypeError(typeName(type));
	}
}
function layoutScalar(type, addressSpace, name, mangledName) {
	const size = scalarSize(type.name);
	if (type.name === "bool") throw boolHostShareableError();
	return {
		name,
		mangledName,
		addressSpace,
		layoutMode: DEFAULT_LAYOUT_MODE,
		type,
		align: size,
		size
	};
}
function layoutAtomic(type, addressSpace, name, mangledName) {
	return {
		name,
		mangledName,
		addressSpace,
		layoutMode: DEFAULT_LAYOUT_MODE,
		type,
		align: 4,
		size: 4
	};
}
function layoutVector(type, addressSpace, name, mangledName, registry) {
	const scalar = layoutOf(type.element, addressSpace, name, mangledName, registry).size ?? 4;
	return {
		name,
		mangledName,
		addressSpace,
		layoutMode: DEFAULT_LAYOUT_MODE,
		type,
		align: type.width === 2 ? scalar * 2 : scalar * 4,
		size: scalar * type.width
	};
}
function layoutMatrix(type, addressSpace, name, mangledName, registry) {
	const columnLayout = layoutOf({
		kind: "vector",
		width: type.rows,
		element: type.element
	}, addressSpace, `${name}[]`, `${mangledName}[]`, registry);
	const stride = roundUp(columnLayout.align, columnLayout.size ?? 0);
	return {
		name,
		mangledName,
		addressSpace,
		layoutMode: DEFAULT_LAYOUT_MODE,
		type,
		align: columnLayout.align,
		size: stride * type.columns,
		stride,
		element: columnLayout
	};
}
function layoutArray(type, addressSpace, name, mangledName, registry) {
	validateArrayCount(type.countExpression);
	const element = layoutOf(type.element, addressSpace, `${name}[]`, `${mangledName}[]`, registry);
	const stride = roundUp(requiredAlign(type.element, addressSpace, registry), element.size ?? 0);
	return {
		name,
		mangledName,
		addressSpace,
		layoutMode: DEFAULT_LAYOUT_MODE,
		type,
		align: requiredAlign(type, addressSpace, registry),
		size: type.count === void 0 ? void 0 : stride * type.count,
		stride,
		element,
		runtimeSized: type.count === void 0
	};
}
function validateArrayCount(countExpression) {
	if (countExpression !== void 0 && !isLiteralArrayCount(countExpression)) throw arrayLengthError();
}
function layoutStruct(type, addressSpace, name, mangledName, registry) {
	if (!registry) throw unknownTypeError(type.name, "<unknown>");
	const struct = registry.structs.get(type.mangledName ?? type.name);
	if (!struct) throw unknownTypeError(type.name, "<unknown>");
	const members = [];
	let offset = 0;
	let maxAlign = 1;
	for (const member of struct.members) {
		const laidOut = layoutStructMember(member, addressSpace, offset, registry);
		members.push(laidOut.member);
		offset = advanceStructOffset(addressSpace, member.type, laidOut.offset, laidOut.member.size ?? 0, registry);
		maxAlign = Math.max(maxAlign, laidOut.member.align);
	}
	const align = structAlign(addressSpace, maxAlign);
	return {
		name,
		mangledName,
		addressSpace,
		layoutMode: DEFAULT_LAYOUT_MODE,
		type,
		align,
		size: roundUp(align, offset),
		members
	};
}
function layoutStructMember(member, addressSpace, currentOffset, registry) {
	const memberLayout = layoutOf(member.type, addressSpace, member.name, member.name, registry);
	const align = Math.max(requiredAlign(member.type, addressSpace, registry), member.align ?? 1);
	const size = Math.max(memberLayout.size ?? 0, member.size ?? 0);
	const offset = roundUp(align, currentOffset);
	return {
		member: {
			name: member.name,
			offset,
			align,
			size,
			type: member.type,
			layout: memberLayout,
			explicitAlign: member.align,
			explicitSize: member.size
		},
		offset
	};
}
function advanceStructOffset(addressSpace, memberType, offset, size, registry) {
	return offset + (addressSpace === "uniform" && isStructType(memberType, registry) ? roundUp(16, size) : size);
}
function isStructType(type, registry) {
	const unwrapped = unwrapAlias(type, registry);
	return unwrapped.kind === "identifier" && registry.structs.has(unwrapped.mangledName ?? unwrapped.name);
}
function structAlign(addressSpace, maxNaturalAlign) {
	return addressSpace === "uniform" ? roundUp(16, maxNaturalAlign) : maxNaturalAlign;
}
function requiredAlign(type, addressSpace, registry) {
	const resolved = registry ? unwrapAlias(type, registry) : type;
	const natural = naturalAlign(resolved, addressSpace, registry);
	return addressSpace === "uniform" && requiresUniformSixteenByteAlign(resolved, registry) ? roundUp(16, natural) : natural;
}
function requiresUniformSixteenByteAlign(type, registry) {
	return type.kind === "array" || type.kind === "identifier" && !!registry?.structs.get(type.mangledName ?? type.name);
}
function naturalAlign(type, addressSpace, registry) {
	const resolved = registry ? unwrapAlias(type, registry) : type;
	switch (resolved.kind) {
		case "scalar": return naturalScalarAlign(resolved.name);
		case "atomic": return 4;
		case "vector": return resolved.width === 2 ? naturalAlign(resolved.element, addressSpace, registry) * 2 : naturalAlign(resolved.element, addressSpace, registry) * 4;
		case "matrix": return naturalAlign({
			kind: "vector",
			width: resolved.rows,
			element: resolved.element
		}, addressSpace, registry);
		case "array": return requiredAlign(resolved.element, addressSpace, registry);
		case "identifier": return naturalStructAlign(resolved, addressSpace, registry);
		default: throw unsupportedTypeError(typeName(resolved));
	}
}
function naturalScalarAlign(name) {
	if (name === "bool") throw boolHostShareableError();
	return scalarSize(name);
}
function naturalStructAlign(type, addressSpace, registry) {
	const struct = registry?.structs.get(type.mangledName ?? type.name);
	if (!struct) throw unknownTypeError(type.name, "<unknown>");
	return Math.max(1, ...struct.members.map((member) => Math.max(requiredAlign(member.type, addressSpace, registry), member.align ?? 1)));
}
// node_modules/@vgpu/wgsl/dist/runtime/wgsl-identifiers.js
/** WGSL keywords, verbatim from the spec keyword summary (https://www.w3.org/TR/WGSL/#keyword-summary). */
var WGSL_SPEC_KEYWORDS = /* @__PURE__ */ new Set([
	"alias",
	"break",
	"case",
	"const",
	"const_assert",
	"continue",
	"continuing",
	"default",
	"diagnostic",
	"discard",
	"else",
	"enable",
	"false",
	"fn",
	"for",
	"if",
	"let",
	"loop",
	"override",
	"requires",
	"return",
	"struct",
	"switch",
	"true",
	"var",
	"while"
]);
/** vgpu module syntax extensions accepted by this package before WGSL emission. */
var VGPU_MODULE_KEYWORDS = /* @__PURE__ */ new Set([
	"import",
	"export",
	"from",
	"as"
]);
var WGSL_KEYWORDS = /* @__PURE__ */ new Set([...WGSL_SPEC_KEYWORDS, ...VGPU_MODULE_KEYWORDS]);
/** WGSL reserved words, verbatim from the spec (https://www.w3.org/TR/WGSL/#reserved-words). */
var WGSL_RESERVED_WORDS = /* @__PURE__ */ new Set([
	"NULL",
	"Self",
	"abstract",
	"active",
	"alignas",
	"alignof",
	"as",
	"asm",
	"asm_fragment",
	"async",
	"attribute",
	"auto",
	"await",
	"become",
	"cast",
	"catch",
	"class",
	"co_await",
	"co_return",
	"co_yield",
	"coherent",
	"column_major",
	"common",
	"compile",
	"compile_fragment",
	"concept",
	"const_cast",
	"consteval",
	"constexpr",
	"constinit",
	"crate",
	"debugger",
	"decltype",
	"delete",
	"demote",
	"demote_to_helper",
	"do",
	"dynamic_cast",
	"enum",
	"explicit",
	"export",
	"extends",
	"extern",
	"external",
	"fallthrough",
	"filter",
	"final",
	"finally",
	"friend",
	"from",
	"fxgroup",
	"get",
	"goto",
	"groupshared",
	"highp",
	"impl",
	"implements",
	"import",
	"inline",
	"instanceof",
	"interface",
	"layout",
	"lowp",
	"macro",
	"macro_rules",
	"match",
	"mediump",
	"meta",
	"mod",
	"module",
	"move",
	"mut",
	"mutable",
	"namespace",
	"new",
	"nil",
	"noexcept",
	"noinline",
	"nointerpolation",
	"non_coherent",
	"noncoherent",
	"noperspective",
	"null",
	"nullptr",
	"of",
	"operator",
	"package",
	"packoffset",
	"partition",
	"pass",
	"patch",
	"pixelfragment",
	"precise",
	"precision",
	"premerge",
	"priv",
	"protected",
	"pub",
	"public",
	"readonly",
	"ref",
	"regardless",
	"register",
	"reinterpret_cast",
	"require",
	"resource",
	"restrict",
	"self",
	"set",
	"shared",
	"sizeof",
	"smooth",
	"snorm",
	"static",
	"static_assert",
	"static_cast",
	"std",
	"subroutine",
	"super",
	"target",
	"template",
	"this",
	"thread_local",
	"throw",
	"trait",
	"try",
	"type",
	"typedef",
	"typeid",
	"typename",
	"typeof",
	"union",
	"unless",
	"unorm",
	"unsafe",
	"unsized",
	"use",
	"using",
	"varying",
	"virtual",
	"volatile",
	"wgsl",
	"where",
	"with",
	"writeonly",
	"yield"
]);
/** Reserved by earlier WGSL drafts and by shipping implementations; never safe to generate. */
var WGSL_LEGACY_RESERVED_WORDS = /* @__PURE__ */ new Set(["binding_array"]);
var WGSL_PREDECLARED_TYPES = /* @__PURE__ */ new Set([
	"array",
	"atomic",
	"bool",
	"f16",
	"f32",
	"i32",
	"mat2x2",
	"mat2x3",
	"mat2x4",
	"mat3x2",
	"mat3x3",
	"mat3x4",
	"mat4x2",
	"mat4x3",
	"mat4x4",
	"ptr",
	"sampler",
	"sampler_comparison",
	"texture_1d",
	"texture_2d",
	"texture_2d_array",
	"texture_3d",
	"texture_cube",
	"texture_cube_array",
	"texture_depth_2d",
	"texture_depth_2d_array",
	"texture_depth_cube",
	"texture_depth_cube_array",
	"texture_depth_multisampled_2d",
	"texture_external",
	"texture_multisampled_2d",
	"texture_storage_1d",
	"texture_storage_2d",
	"texture_storage_2d_array",
	"texture_storage_3d",
	"u32",
	"vec2",
	"vec2f",
	"vec2h",
	"vec2i",
	"vec2u",
	"vec3",
	"vec3f",
	"vec3h",
	"vec3i",
	"vec3u",
	"vec4",
	"vec4f",
	"vec4h",
	"vec4i",
	"vec4u"
]);
var WGSL_PREDECLARED_VALUES = /* @__PURE__ */ new Set([
	"abs",
	"acos",
	"acosh",
	"all",
	"any",
	"arrayLength",
	"asin",
	"asinh",
	"atan",
	"atan2",
	"atanh",
	"ceil",
	"clamp",
	"cos",
	"cosh",
	"countLeadingZeros",
	"countOneBits",
	"countTrailingZeros",
	"cross",
	"degrees",
	"determinant",
	"distance",
	"dot",
	"dot4I8Packed",
	"dot4U8Packed",
	"dpdx",
	"dpdxCoarse",
	"dpdxFine",
	"dpdy",
	"dpdyCoarse",
	"dpdyFine",
	"exp",
	"exp2",
	"extractBits",
	"faceForward",
	"firstLeadingBit",
	"firstTrailingBit",
	"floor",
	"fma",
	"fract",
	"frexp",
	"fwidth",
	"fwidthCoarse",
	"fwidthFine",
	"insertBits",
	"inverseSqrt",
	"ldexp",
	"length",
	"log",
	"log2",
	"max",
	"min",
	"mix",
	"modf",
	"normalize",
	"pack2x16float",
	"pack2x16snorm",
	"pack2x16unorm",
	"pack4x8snorm",
	"pack4x8unorm",
	"pack4xI8",
	"pack4xU8",
	"pack4xI8Clamp",
	"pack4xU8Clamp",
	"pow",
	"quantizeToF16",
	"radians",
	"reflect",
	"refract",
	"reverseBits",
	"round",
	"saturate",
	"select",
	"sign",
	"sin",
	"sinh",
	"smoothstep",
	"sqrt",
	"step",
	"storageBarrier",
	"tan",
	"tanh",
	"textureBarrier",
	"textureDimensions",
	"textureGather",
	"textureGatherCompare",
	"textureLoad",
	"textureNumLayers",
	"textureNumLevels",
	"textureNumSamples",
	"textureSample",
	"textureSampleBaseClampToEdge",
	"textureSampleBias",
	"textureSampleCompare",
	"textureSampleCompareLevel",
	"textureSampleGrad",
	"textureSampleLevel",
	"textureStore",
	"transpose",
	"trunc",
	"unpack2x16float",
	"unpack2x16snorm",
	"unpack2x16unorm",
	"unpack4x8snorm",
	"unpack4x8unorm",
	"unpack4xI8",
	"unpack4xU8",
	"workgroupBarrier"
]);
var WGSL_BUILTIN_VALUES = /* @__PURE__ */ new Set([
	"frag_depth",
	"front_facing",
	"global_invocation_id",
	"instance_index",
	"local_invocation_id",
	"local_invocation_index",
	"num_workgroups",
	"position",
	"sample_index",
	"sample_mask",
	"subgroup_invocation_id",
	"subgroup_size",
	"vertex_index",
	"workgroup_id"
]);
var WGSL_ATTRIBUTE_NAMES = /* @__PURE__ */ new Set([
	"align",
	"binding",
	"blend_src",
	"builtin",
	"compute",
	"diagnostic",
	"fragment",
	"group",
	"id",
	"interpolate",
	"invariant",
	"location",
	"must_use",
	"size",
	"vertex",
	"workgroup_size"
]);
var WGSL_ADDRESS_SPACE_NAMES = /* @__PURE__ */ new Set([
	"function",
	"private",
	"storage",
	"uniform",
	"workgroup"
]);
var WGSL_ACCESS_MODE_NAMES = /* @__PURE__ */ new Set([
	"read",
	"read_write",
	"write"
]);
var WGSL_TEXEL_FORMAT_NAMES = /* @__PURE__ */ new Set([
	"bgra8unorm",
	"r32float",
	"r32sint",
	"r32uint",
	"rg32float",
	"rg32sint",
	"rg32uint",
	"rgba16float",
	"rgba16sint",
	"rgba16uint",
	"rgba32float",
	"rgba32sint",
	"rgba32uint",
	"rgba8sint",
	"rgba8snorm",
	"rgba8uint",
	"rgba8unorm"
]);
[
	...WGSL_KEYWORDS,
	...WGSL_RESERVED_WORDS,
	...WGSL_LEGACY_RESERVED_WORDS,
	...WGSL_PREDECLARED_TYPES,
	...WGSL_PREDECLARED_VALUES,
	...WGSL_BUILTIN_VALUES,
	...WGSL_ATTRIBUTE_NAMES,
	...WGSL_ADDRESS_SPACE_NAMES,
	...WGSL_ACCESS_MODE_NAMES,
	...WGSL_TEXEL_FORMAT_NAMES
];
// node_modules/@vgpu/wgsl/dist/runtime/scanner.js
var NON_ASCII_IDENTIFIER_CODE = "VGPU-WGSL-IDENT-NONASCII";
var XID_ISSUE_URL = "https://github.com/vercel-labs/vgpu/issues/294";
/**
* Tokenizes WGSL. `path` is only used to attribute diagnostics to a file; pass it whenever the
* caller knows which module the source came from.
*/
function scan(source, path) {
	const tokens = [];
	let i = 0;
	let line = 1;
	let column = 1;
	const push = (kind, start, end, atLine, atColumn) => tokens.push({
		kind,
		text: source.slice(start, end),
		start,
		end,
		line: atLine,
		column: atColumn
	});
	const step = () => {
		if (source[i] === "\n") {
			line++;
			column = 1;
		} else column++;
		i++;
	};
	while (i < source.length) {
		const ch = source[i];
		if (/\s/.test(ch)) {
			step();
			continue;
		}
		const start = i, atLine = line, atColumn = column;
		if (ch === "/" && source[i + 1] === "/") {
			while (i < source.length && source[i] !== "\n") step();
			push("lineComment", start, i, atLine, atColumn);
			continue;
		}
		if (ch === "/" && source[i + 1] === "*") {
			let depth = 0;
			while (i < source.length) {
				if (source[i] === "/" && source[i + 1] === "*") {
					depth++;
					step();
					step();
					continue;
				}
				if (source[i] === "*" && source[i + 1] === "/") {
					depth--;
					step();
					step();
					if (depth === 0) {
						push("blockComment", start, i, atLine, atColumn);
						break;
					}
					continue;
				}
				step();
			}
			if (depth !== 0) throw wgslError("VGPU-WGSL-LEX-UNTERM-COMMENT", "Unterminated block comment", atLine, atColumn);
			continue;
		}
		if (ch === "\"" || ch === "'") {
			const quote = ch;
			step();
			while (i < source.length && source[i] !== quote) {
				if (source[i] === "\n") throw wgslError("VGPU-WGSL-LEX-UNTERM-STRING", "Unterminated string", atLine, atColumn);
				if (source[i] === "\\") step();
				step();
			}
			if (i >= source.length) throw wgslError("VGPU-WGSL-LEX-UNTERM-STRING", "Unterminated string", atLine, atColumn);
			step();
			push("string", start, i, atLine, atColumn);
			continue;
		}
		if (/[A-Za-z_]/.test(ch)) {
			while (i < source.length && /[A-Za-z0-9_]/.test(source[i])) step();
			const text = source.slice(start, i);
			push(WGSL_KEYWORDS.has(text) ? "keyword" : "ident", start, i, atLine, atColumn);
			continue;
		}
		if (/[0-9]/.test(ch) || ch === "." && /[0-9]/.test(source[i + 1] ?? "")) {
			if (ch === ".") step();
			while (i < source.length) {
				const current = source[i];
				if (/[A-Za-z0-9_.]/.test(current)) {
					step();
					continue;
				}
				if ((current === "+" || current === "-") && isExponentMarker(source[i - 1]) && /[0-9]/.test(source[i + 1] ?? "")) {
					step();
					continue;
				}
				break;
			}
			push("number", start, i, atLine, atColumn);
			continue;
		}
		if (ch.charCodeAt(0) > 127) throw nonAsciiIdentifierError(source, i, line, column, path);
		step();
		push("punct", start, i, atLine, atColumn);
	}
	return tokens;
}
/**
* Names the whole offending identifier, not just the character that tripped the scan: `café` is
* reached at `é` (after `ident:caf`) and `Ω` at its first character, and both read better reported
* as one name anchored at the identifier's own line/column.
*/
function nonAsciiIdentifierError(source, index, line, column, path) {
	let start = index;
	while (start > 0 && isIdentByte(source[start - 1])) start--;
	let end = index + 1;
	while (end < source.length && isIdentByte(source[end])) end++;
	const text = source.slice(start, end);
	const atColumn = column - (index - start);
	const error = wgslErrorWithFix(NON_ASCII_IDENTIFIER_CODE, `Non-ASCII identifier '${text}'${path === void 0 ? "" : ` in ${path}`} at line ${line} column ${atColumn}; vgpu's WGSL pipeline supports ASCII identifiers only`, {
		fix: `Rename '${text}' using ASCII letters, digits and '_'. Unicode (XID) identifiers are tracked in ${XID_ISSUE_URL}`,
		line,
		column: atColumn
	});
	error.range = {
		file: path,
		start: {
			line,
			column: atColumn
		}
	};
	return error;
}
/** Identifier bytes for error reporting: ASCII word characters plus anything non-ASCII. */
function isIdentByte(char) {
	return char.charCodeAt(0) > 127 || /[A-Za-z0-9_]/.test(char);
}
function isExponentMarker(char) {
	return char === "e" || char === "E" || char === "p" || char === "P";
}
// node_modules/@vgpu/wgsl/dist/runtime/scope-walker.js
var helperFunctionPattern = /^_vgsl_[0-9a-f]{8,16}__[A-Za-z_][A-Za-z0-9_]*$/;
var topLevelDeclarations = /* @__PURE__ */ new Set([
	"fn",
	"struct",
	"const",
	"alias",
	"var",
	"override"
]);
function analyzeWgslTokens(tokens) {
	return new ScopeWalker(tokens).analyze();
}
var ScopeWalker = class {
	tokens;
	scopes = [];
	declarations = [];
	references = [];
	functions = [];
	preserved = /* @__PURE__ */ new Map();
	symbolsByScope = /* @__PURE__ */ new Map();
	moduleFallbackReasons = [];
	pendingSymbols = [];
	moduleScopeId;
	constructor(tokens) {
		this.tokens = tokens;
		this.moduleScopeId = this.createScope("module", void 0, void 0, 0);
	}
	analyze() {
		this.collectTopLevel();
		for (const fn of this.functions) this.walkFunction(fn);
		return {
			tokens: this.tokens,
			scopes: this.scopes,
			declarations: this.declarations,
			references: this.references,
			functions: this.functions,
			preservedTokens: [...this.preserved.entries()].map(([tokenIndex, reason]) => ({
				tokenIndex,
				reason
			})),
			fallback: {
				wholeModule: this.moduleFallbackReasons.length > 0,
				reasons: this.moduleFallbackReasons
			}
		};
	}
	collectTopLevel() {
		let depth = 0;
		for (let i = 0; i < this.tokens.length; i++) {
			const token = this.tokens[i];
			if (isTrivia(token)) continue;
			if (token.text === "{") {
				depth++;
				continue;
			}
			if (token.text === "}") {
				depth--;
				if (depth < 0) {
					this.moduleFallback("unmatched top-level closing brace", i);
					depth = 0;
				}
				continue;
			}
			if (depth !== 0) continue;
			if (token.text === "@") {
				i = this.preserveAttribute(i);
				continue;
			}
			if (token.text === "enable" || token.text === "requires" || token.text === "diagnostic" || token.text === "const_assert") {
				i = this.preserveStatement(i, "directive");
				continue;
			}
			if (token.text === "export") continue;
			if (token.text === "struct") {
				i = this.collectStruct(i);
				continue;
			}
			if (token.text === "fn") {
				i = this.collectFunction(i);
				continue;
			}
			if (token.text === "const" || token.text === "alias" || token.text === "var" || token.text === "override") {
				i = this.preserveGlobalDeclaration(i);
				continue;
			}
			if (token.kind === "keyword" && !topLevelDeclarations.has(token.text)) this.moduleFallback(`unexpected top-level keyword '${token.text}'`, i);
		}
		if (depth !== 0) this.moduleFallback("unclosed top-level brace", this.tokens.length - 1);
		this.scopes[this.moduleScopeId].endToken = Math.max(0, this.tokens.length - 1);
	}
	collectStruct(index) {
		const name = this.nextSig(index);
		if (name === void 0 || this.tokens[name]?.kind !== "ident") {
			this.moduleFallback("struct without name", index);
			return index;
		}
		this.preserveToken(name, "global");
		const open = this.nextSig(name);
		if (open === void 0 || this.tokens[open]?.text !== "{") {
			this.moduleFallback("struct without body", index);
			return name;
		}
		const close = this.findMatching(open, "{", "}");
		if (close === void 0) {
			this.moduleFallback("unclosed struct body", open);
			return open;
		}
		for (let i = open; i <= close; i++) if (this.tokens[i]?.kind === "ident") this.preserveToken(i, "struct");
		return close;
	}
	collectFunction(index) {
		const nameIndex = this.nextSig(index);
		if (nameIndex === void 0 || this.tokens[nameIndex]?.kind !== "ident") {
			this.moduleFallback("function without name", index);
			return index;
		}
		const name = this.tokens[nameIndex].text;
		const safeHelper = helperFunctionPattern.test(name) && !this.hasEntryAttributeBefore(index);
		this.addDeclaration(name, "function", nameIndex, this.moduleScopeId, void 0, safeHelper);
		if (!safeHelper) this.preserveToken(nameIndex, "global");
		const paramsOpen = this.nextSig(nameIndex);
		if (paramsOpen === void 0 || this.tokens[paramsOpen]?.text !== "(") {
			this.moduleFallback("function without parameter list", nameIndex);
			return nameIndex;
		}
		const paramsClose = this.findMatching(paramsOpen, "(", ")");
		if (paramsClose === void 0) {
			this.moduleFallback("unclosed function parameter list", paramsOpen);
			return paramsOpen;
		}
		const bodyOpen = this.findNextText(paramsClose + 1, "{");
		if (bodyOpen === void 0) {
			this.moduleFallback("function without body", paramsClose);
			return paramsClose;
		}
		this.preserveFunctionSignatureTail(paramsClose + 1, bodyOpen);
		const bodyClose = this.findMatching(bodyOpen, "{", "}");
		if (bodyClose === void 0) {
			this.moduleFallback("unclosed function body", bodyOpen);
			return bodyOpen;
		}
		const fnScopeId = this.createScope("function", this.moduleScopeId, this.functions.length, paramsOpen);
		this.functions.push({
			id: this.functions.length,
			name,
			nameTokenIndex: nameIndex,
			scopeId: fnScopeId,
			bodyStartToken: bodyOpen,
			bodyEndToken: bodyClose,
			skipped: false,
			fallbackReasons: []
		});
		this.collectParams(paramsOpen, paramsClose, fnScopeId, this.functions.length - 1);
		this.scopes[fnScopeId].endToken = bodyClose;
		return bodyClose;
	}
	collectParams(open, close, scopeId, functionId) {
		for (let i = open + 1; i < close; i++) {
			const token = this.tokens[i];
			if (isTrivia(token)) continue;
			if (token.text === "@") {
				i = this.preserveAttribute(i);
				continue;
			}
			if (token.kind === "ident" && this.nextSig(i) !== void 0 && this.tokens[this.nextSig(i)]?.text === ":") {
				this.addDeclaration(token.text, "param", i, scopeId, functionId, true);
				const colon = this.nextSig(i);
				i = this.preserveTypeFrom(colon + 1, [",", ")"], close);
			}
		}
	}
	preserveFunctionSignatureTail(start, bodyOpen) {
		for (let i = start; i < bodyOpen; i++) {
			const token = this.tokens[i];
			if (isTrivia(token)) continue;
			if (token.text === "@") {
				i = this.preserveAttribute(i);
				continue;
			}
			if (token.kind === "ident") this.preserveToken(i, "type");
		}
	}
	preserveGlobalDeclaration(index) {
		let i = index + 1;
		if (this.tokens[index]?.text === "var") {
			const next = this.nextSig(index);
			if (next !== void 0 && this.tokens[next]?.text === "<") {
				const end = this.findMatching(next, "<", ">");
				if (end === void 0) {
					this.moduleFallback("unparseable top-level var template", next);
					return next;
				}
				this.preserveRange(next, end, "type");
				i = end + 1;
			}
		}
		const name = this.findNextIdent(i);
		if (name !== void 0) {
			this.preserveToken(name, "global");
			this.addDeclaration(this.tokens[name].text, "global", name, this.moduleScopeId, void 0, false);
		}
		const end = this.findStatementEnd(index);
		for (let j = index; j <= end; j++) if (this.tokens[j]?.kind === "ident") this.preserveToken(j, "global");
		return end;
	}
	walkFunction(fn) {
		const scopeStack = [this.moduleScopeId, fn.scopeId];
		const forStates = [];
		const pushScope = (kind, start) => {
			const id = this.createScope(kind, scopeStack[scopeStack.length - 1], fn.id, start);
			scopeStack.push(id);
			return id;
		};
		const popScope = (end) => {
			if (scopeStack.length <= 2) {
				this.functionFallback(fn, "scope frame underflow", end);
				return;
			}
			const id = scopeStack.pop();
			this.scopes[id].endToken = end;
			return id;
		};
		pushScope("block", fn.bodyStartToken);
		let blockDepth = 1;
		for (let i = fn.bodyStartToken + 1; i < fn.bodyEndToken; i++) {
			this.activatePendingSymbols(i);
			const token = this.tokens[i];
			if (isTrivia(token)) continue;
			if (token.text === "@") {
				i = this.preserveAttribute(i);
				continue;
			}
			if (token.text === ".") {
				const member = this.nextSig(i);
				if (member !== void 0 && this.tokens[member]?.kind === "ident") this.preserveToken(member, "member");
				continue;
			}
			if (token.text === "enable" || token.text === "requires" || token.text === "diagnostic") {
				i = this.preserveStatement(i, "directive");
				continue;
			}
			if (token.text === "for") {
				const forScopeId = pushScope("for-init", i);
				const paren = this.nextSig(i);
				if (paren === void 0 || this.tokens[paren]?.text !== "(") this.functionFallback(fn, "for without parenthesized header", i);
				forStates.push({
					scopeId: forScopeId,
					headerDepth: 0,
					awaitingBody: false
				});
				continue;
			}
			const currentFor = forStates[forStates.length - 1];
			if (currentFor && currentFor.bodyDepth === void 0) {
				if (token.text === "(") currentFor.headerDepth++;
				if (token.text === ")") {
					currentFor.headerDepth--;
					if (currentFor.headerDepth <= 0) currentFor.awaitingBody = true;
				}
			}
			if (token.text === "{") {
				blockDepth++;
				const waitingFor = findLast(forStates, (item) => item.awaitingBody && item.bodyDepth === void 0);
				if (waitingFor) waitingFor.bodyDepth = blockDepth;
				pushScope("block", i);
				continue;
			}
			if (token.text === "}") {
				const closedDepth = blockDepth;
				popScope(i);
				blockDepth--;
				while (forStates.length > 0 && forStates[forStates.length - 1].bodyDepth === closedDepth) {
					popScope(i);
					forStates.pop();
				}
				if (blockDepth < 0) this.functionFallback(fn, "unmatched closing brace", i);
				continue;
			}
			if (token.text === ":") {
				i = this.preserveTypeFrom(i + 1, [
					"=",
					";",
					",",
					")",
					"{"
				], fn.bodyEndToken);
				continue;
			}
			if (token.text === "-" && this.tokens[this.nextSig(i) ?? -1]?.text === ">") {
				i = this.preserveTypeFrom((this.nextSig(i) ?? i) + 1, ["{"], fn.bodyEndToken);
				continue;
			}
			if (token.text === "let" || token.text === "const" || token.text === "var") {
				i = this.collectLocalDeclaration(i, scopeStack[scopeStack.length - 1], fn);
				continue;
			}
			if (token.kind === "ident" && !this.preserved.has(i)) {
				const declId = this.resolve(token.text, scopeStack);
				if (declId !== void 0) this.references.push({
					name: token.text,
					tokenIndex: i,
					declarationId: declId,
					scopeId: scopeStack[scopeStack.length - 1],
					functionId: fn.id
				});
				else this.preserveToken(i, "unknown");
			}
		}
		while (scopeStack.length > 2) popScope(fn.bodyEndToken);
	}
	collectLocalDeclaration(index, scopeId, fn) {
		const kind = this.tokens[index].text;
		let cursor = index + 1;
		if (kind === "var") {
			const next = this.nextSig(index);
			if (next !== void 0 && this.tokens[next]?.text === "<") {
				const end = this.findMatching(next, "<", ">");
				if (end === void 0) {
					this.functionFallback(fn, "unparseable var template", next);
					return next;
				}
				this.preserveRange(next, end, "type");
				cursor = end + 1;
			}
		}
		const nameIndex = this.findNextIdent(cursor);
		if (nameIndex === void 0 || nameIndex >= fn.bodyEndToken) {
			this.functionFallback(fn, `${kind} without identifier`, index);
			return index;
		}
		this.addDeclaration(this.tokens[nameIndex].text, kind, nameIndex, scopeId, fn.id, true, this.findStatementEnd(index));
		const afterName = this.nextSig(nameIndex);
		if (afterName !== void 0 && this.tokens[afterName]?.text === ":") return this.preserveTypeFrom(afterName + 1, [
			"=",
			";",
			",",
			")"
		], fn.bodyEndToken);
		return nameIndex;
	}
	addDeclaration(name, kind, tokenIndex, scopeId, functionId, safeToRename, activateAfter) {
		const id = this.declarations.length;
		this.declarations.push({
			id,
			name,
			kind,
			tokenIndex,
			scopeId,
			functionId,
			safeToRename
		});
		if (activateAfter !== void 0) this.pendingSymbols.push({
			name,
			id,
			scopeId,
			activateAfter
		});
		else this.activateSymbol(name, id, scopeId);
		return id;
	}
	activatePendingSymbols(tokenIndex) {
		for (let i = this.pendingSymbols.length - 1; i >= 0; i--) {
			const pending = this.pendingSymbols[i];
			if (pending.activateAfter >= tokenIndex) continue;
			this.activateSymbol(pending.name, pending.id, pending.scopeId);
			this.pendingSymbols.splice(i, 1);
		}
	}
	activateSymbol(name, id, scopeId) {
		let symbols = this.symbolsByScope.get(scopeId);
		if (!symbols) {
			symbols = /* @__PURE__ */ new Map();
			this.symbolsByScope.set(scopeId, symbols);
		}
		if (!symbols.has(name)) symbols.set(name, id);
	}
	resolve(name, scopeStack) {
		for (let i = scopeStack.length - 1; i >= 0; i--) {
			const found = this.symbolsByScope.get(scopeStack[i])?.get(name);
			if (found !== void 0) return found;
		}
	}
	preserveAttribute(index) {
		this.preserveToken(index, "attribute");
		const name = this.nextSig(index);
		if (name === void 0) return index;
		this.preserveToken(name, "attribute");
		const next = this.nextSig(name);
		if (next === void 0 || this.tokens[next]?.text !== "(") return name;
		const close = this.findMatching(next, "(", ")");
		if (close === void 0) {
			this.preserveRange(next, next, "attribute");
			return next;
		}
		this.preserveRange(next, close, "attribute");
		return close;
	}
	preserveTypeFrom(start, terminators, hardEnd) {
		let angle = 0;
		let paren = 0;
		let bracket = 0;
		let last = start - 1;
		for (let i = start; i < hardEnd; i++) {
			const token = this.tokens[i];
			if (isTrivia(token)) continue;
			if (angle === 0 && paren === 0 && bracket === 0 && terminators.includes(token.text)) return Math.max(start - 1, i - 1);
			if (token.text === "<") angle++;
			else if (token.text === ">") angle = Math.max(0, angle - 1);
			else if (token.text === "(") paren++;
			else if (token.text === ")") {
				if (paren === 0 && terminators.includes(")")) return Math.max(start - 1, i - 1);
				paren = Math.max(0, paren - 1);
			} else if (token.text === "[") bracket++;
			else if (token.text === "]") bracket = Math.max(0, bracket - 1);
			if (token.kind === "ident") this.preserveToken(i, "type");
			last = i;
		}
		return last;
	}
	preserveStatement(index, reason) {
		const end = this.findStatementEnd(index);
		this.preserveRange(index, end, reason);
		return end;
	}
	preserveRange(start, end, reason) {
		for (let i = start; i <= end; i++) if (this.tokens[i] && this.tokens[i].kind !== "lineComment" && this.tokens[i].kind !== "blockComment") this.preserveToken(i, reason);
	}
	preserveToken(index, reason) {
		if (!this.preserved.has(index)) this.preserved.set(index, reason);
	}
	createScope(kind, parentId, functionId, startToken) {
		const id = this.scopes.length;
		this.scopes.push({
			id,
			kind,
			parentId,
			functionId,
			startToken
		});
		return id;
	}
	nextSig(index) {
		for (let i = index + 1; i < this.tokens.length; i++) if (!isTrivia(this.tokens[i])) return i;
	}
	findNextIdent(index) {
		for (let i = index; i < this.tokens.length; i++) {
			const token = this.tokens[i];
			if (isTrivia(token)) continue;
			if (token.kind === "ident") return i;
			if (token.text !== "@") return void 0;
		}
	}
	findNextText(index, text) {
		for (let i = index; i < this.tokens.length; i++) if (!isTrivia(this.tokens[i]) && this.tokens[i].text === text) return i;
	}
	findStatementEnd(index) {
		let paren = 0;
		for (let i = index; i < this.tokens.length; i++) {
			const text = this.tokens[i].text;
			if (text === "(") paren++;
			else if (text === ")") paren = Math.max(0, paren - 1);
			else if (paren === 0 && (text === ";" || text === "{" || text === "}")) return i;
		}
		return this.tokens.length - 1;
	}
	findMatching(openIndex, open, close) {
		let depth = 0;
		for (let i = openIndex; i < this.tokens.length; i++) {
			const text = this.tokens[i].text;
			if (text === open) depth++;
			if (text === close) {
				depth--;
				if (depth === 0) return i;
			}
		}
	}
	hasEntryAttributeBefore(fnIndex) {
		for (let i = fnIndex - 1; i >= 0; i--) {
			const token = this.tokens[i];
			if (isTrivia(token)) continue;
			if (token.text === ")" || token.kind === "ident" || token.text === "@") {
				const text = token.text;
				if (text === "compute" || text === "vertex" || text === "fragment") return true;
				continue;
			}
			break;
		}
		return false;
	}
	moduleFallback(reason, tokenIndex) {
		this.moduleFallbackReasons.push(`${reason} at token ${tokenIndex}`);
	}
	functionFallback(fn, reason, tokenIndex) {
		fn.skipped = true;
		fn.fallbackReasons.push(`${reason} at token ${tokenIndex}`);
	}
};
function findLast(items, predicate) {
	for (let i = items.length - 1; i >= 0; i--) if (predicate(items[i])) return items[i];
}
function isTrivia(token) {
	return token.kind === "lineComment" || token.kind === "blockComment";
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-sampling.js
var filteringCalls = /* @__PURE__ */ new Set([
	"textureSample",
	"textureSampleBias",
	"textureSampleLevel",
	"textureSampleGrad",
	"textureGather",
	"textureSampleBaseClampToEdge"
]);
var comparisonCalls = /* @__PURE__ */ new Set([
	"textureSampleCompare",
	"textureSampleCompareLevel",
	"textureGatherCompare"
]);
/** Finds the sampler/texture capability relations which affect auto-layout-like inference. */
function entrySamplingPairs(modules, raw, bindings) {
	const result = /* @__PURE__ */ new Map();
	for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex++) {
		const module = modules[moduleIndex];
		const decls = raw[moduleIndex];
		const analysis = analyzeWgslTokens(module.tokens);
		const bindingDeclarations = /* @__PURE__ */ new Map();
		for (const variable of decls.vars) {
			const group = numericAttr(variable.attrs, "group"), binding = numericAttr(variable.attrs, "binding");
			const declaration = analysis.declarations.find((item) => item.kind === "global" && item.name === variable.name);
			if (group !== void 0 && binding !== void 0 && declaration) bindingDeclarations.set(declaration.id, {
				group,
				binding
			});
		}
		const functionDeclarations = /* @__PURE__ */ new Map();
		for (const declaration of analysis.declarations) {
			if (declaration.kind !== "function") continue;
			const fn = analysis.functions.find((item) => item.nameTokenIndex === declaration.tokenIndex);
			if (fn) functionDeclarations.set(declaration.id, fn.id);
		}
		for (const entry of decls.entries) {
			const root = analysis.functions.find((fn) => fn.name === entry.name);
			const pairs = [];
			let fallback = analysis.fallback.wholeModule || !root;
			if (!fallback && root) fallback = !walk(root.id, /* @__PURE__ */ new Map(), /* @__PURE__ */ new Set(), analysis, bindingDeclarations, functionDeclarations, pairs);
			const used = root ? staticallyUsedBindings(root.id, analysis, bindingDeclarations, functionDeclarations) : bindings.map(ref);
			result.set(entry, fallback ? conservativePairs(bindings, used) : dedupe(pairs));
		}
	}
	return result;
}
function walk(functionId, env, visited, analysis, globals, functions, output) {
	const fn = analysis.functions[functionId];
	if (!fn || fn.skipped) return false;
	const key = `${functionId}|${[...env].map(([id, ref]) => `${id}:${ref.group}:${ref.binding}`).join(",")}`;
	if (visited.has(key)) return true;
	visited.add(key);
	const refs = analysis.references.filter((ref) => ref.functionId === functionId);
	const refAt = new Map(refs.map((ref) => [ref.tokenIndex, ref]));
	for (let i = fn.bodyStartToken + 1; i < fn.bodyEndToken; i++) {
		const name = analysis.tokens[i]?.text;
		const mode = filteringCalls.has(name ?? "") ? "filtering" : comparisonCalls.has(name ?? "") ? "comparison" : void 0;
		const reference = refAt.get(i);
		const callee = reference && functions.get(reference.declarationId);
		if (!mode && callee === void 0) continue;
		const open = nextSignificant(analysis, i);
		if (open === void 0 || analysis.tokens[open]?.text !== "(") continue;
		const ranges = argumentRanges(analysis, open);
		if (!ranges) return false;
		const origins = ranges.map(([start, end]) => resolveOrigin(start, end, analysis, globals, env));
		if (mode) {
			const offset = name === "textureGather" && !directOrigin(ranges[0], analysis, globals, env) ? 1 : 0;
			const texture = origins[offset], sampler = origins[offset + 1];
			if (!texture || !sampler) return false;
			output.push({
				texture,
				sampler,
				mode
			});
		} else {
			const params = analysis.declarations.filter((decl) => decl.kind === "param" && decl.functionId === callee).sort((a, b) => a.tokenIndex - b.tokenIndex);
			const nextEnv = /* @__PURE__ */ new Map();
			for (let p = 0; p < params.length; p++) if (origins[p]) nextEnv.set(params[p].id, origins[p]);
			if (!walk(callee, nextEnv, visited, analysis, globals, functions, output)) return false;
		}
	}
	return true;
}
function resolveOrigin(start, end, analysis, globals, env) {
	for (const ref of analysis.references) {
		if (ref.tokenIndex < start || ref.tokenIndex > end) continue;
		const origin = globals.get(ref.declarationId) ?? env.get(ref.declarationId);
		if (origin) return origin;
	}
}
function directOrigin(range, analysis, globals, env) {
	const first = analysis.references.find((ref) => ref.tokenIndex >= range[0] && ref.tokenIndex <= range[1]);
	return first?.tokenIndex === range[0] ? globals.get(first.declarationId) ?? env.get(first.declarationId) : void 0;
}
function argumentRanges(analysis, open) {
	const ranges = [];
	let paren = 1, bracket = 0, brace = 0, angle = 0, start = open + 1;
	for (let i = open + 1; i < analysis.tokens.length; i++) {
		const text = analysis.tokens[i].text;
		if (text === "(") paren++;
		else if (text === ")") {
			paren--;
			if (paren === 0) {
				ranges.push([start, i - 1]);
				return ranges;
			}
		} else if (text === "[") bracket++;
		else if (text === "]") bracket--;
		else if (text === "{") brace++;
		else if (text === "}") brace--;
		else if (text === "<") angle++;
		else if (text === ">") angle--;
		else if (text === "," && paren === 1 && bracket === 0 && brace === 0 && angle === 0) {
			ranges.push([start, i - 1]);
			start = i + 1;
		}
	}
}
function nextSignificant(analysis, index) {
	for (let i = index + 1; i < analysis.tokens.length; i++) if (analysis.tokens[i].kind !== "lineComment" && analysis.tokens[i].kind !== "blockComment") return i;
}
function staticallyUsedBindings(root, analysis, globals, functions) {
	const pending = [root], visited = /* @__PURE__ */ new Set(), used = /* @__PURE__ */ new Map();
	while (pending.length) {
		const functionId = pending.pop();
		if (visited.has(functionId)) continue;
		visited.add(functionId);
		for (const reference of analysis.references) {
			if (reference.functionId !== functionId) continue;
			const binding = globals.get(reference.declarationId);
			if (binding) used.set(`${binding.group}:${binding.binding}`, binding);
			const callee = functions.get(reference.declarationId);
			if (callee !== void 0) pending.push(callee);
		}
	}
	return [...used.values()];
}
function conservativePairs(bindings, usedBindings) {
	const used = new Set(usedBindings.map((item) => `${item.group}:${item.binding}`));
	const active = bindings.filter((item) => used.has(`${item.group}:${item.binding}`));
	const textures = active.filter((item) => item.bindingLayout?.kind === "texture" && item.bindingLayout.texture.sampleType === "unfilterable-float" && !item.bindingLayout.texture.multisampled);
	const samplers = active.filter((item) => item.bindingLayout?.kind === "sampler" && item.bindingLayout.sampler.type === "filtering");
	return textures.flatMap((texture) => samplers.map((sampler) => ({
		texture: ref(texture),
		sampler: ref(sampler),
		mode: "filtering"
	})));
}
function ref(binding) {
	return {
		group: binding.group,
		binding: binding.binding
	};
}
function dedupe(pairs) {
	const seen = /* @__PURE__ */ new Set();
	return pairs.filter((pair) => {
		const key = `${pair.texture.group}:${pair.texture.binding}:${pair.sampler.group}:${pair.sampler.binding}:${pair.mode}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect.js
/**
* Reflects mangled WGSL modules into the frozen ReflectionFacade contract.
* The returned names preserve source-facing identifiers while `mangledName` points at emitted WGSL.
* `resolveImport` is the graph resolver that loaded the modules; passing it lets imported nominal
* types (binding/struct-member types) resolve through bare package specifiers, `packageMap`
* entries and root aliases instead of relative/absolute paths only.
*/
function reflect(modules, resolveImport) {
	const raw = modules.map(parseDeclarations);
	const moduleSymbols = buildModuleSymbols(modules, raw, resolveImport);
	const registry = buildRegistry(raw, moduleSymbols);
	const bindings = [];
	const hostShareableLayouts = [];
	for (const decls of raw) for (const variable of decls.vars) {
		const group = numericAttr(variable.attrs, "group");
		const binding = numericAttr(variable.attrs, "binding");
		if (group === void 0 || binding === void 0) continue;
		const type = resolveType(variable.type, variable.path, moduleSymbols, registry);
		const kind = bindingKind(type, variable.addressSpace);
		const layout = variable.addressSpace === "uniform" || variable.addressSpace === "storage" ? layoutOf(type, variable.addressSpace, variable.name, variable.mangledName, registry) : void 0;
		if (layout) hostShareableLayouts.push(layout);
		bindings.push({
			group,
			binding,
			name: variable.name,
			mangledName: variable.mangledName,
			type,
			kind,
			addressSpace: variable.addressSpace,
			access: variable.access,
			struct: type.kind === "identifier" ? registry.structs.get(type.mangledName ?? type.name) : void 0,
			layout,
			bindingLayout: reflectedBindingLayout(kind, variable.addressSpace, variable.access, type, layout)
		});
	}
	bindings.sort((a, b) => a.group - b.group || a.binding - b.binding);
	const uses = entryBindingUses(modules, raw, bindings);
	const pairs = entrySamplingPairs(modules, raw, bindings);
	return {
		bindings,
		entryPoints: raw.flatMap((item) => item.entries.map((entry) => publicEntryPoint(entry, raw.flatMap((decls) => decls.structs), moduleSymbols, registry, uses.get(entry) ?? bindings, pairs.get(entry) ?? []))),
		overrides: raw.flatMap((item) => item.overrides),
		featuresRequired: [...new Set(raw.flatMap((item) => item.features))],
		aliases: [...registry.aliases.values()],
		structs: [...registry.structs.values()],
		hostShareableLayouts
	};
}
function entryBindingUses(modules, raw, all) {
	const result = /* @__PURE__ */ new Map();
	for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex++) {
		const module = modules[moduleIndex];
		const decls = raw[moduleIndex];
		const analysis = analyzeWgslTokens(module.tokens);
		const conservative = analysis.fallback.wholeModule;
		const functionDeclarations = /* @__PURE__ */ new Map();
		for (const declaration of analysis.declarations) {
			if (declaration.kind !== "function") continue;
			const fn = analysis.functions.find((item) => item.nameTokenIndex === declaration.tokenIndex);
			if (fn) functionDeclarations.set(declaration.id, fn.id);
		}
		const bindingDeclarations = /* @__PURE__ */ new Map();
		for (const variable of decls.vars) {
			const group = numericAttr(variable.attrs, "group");
			const binding = numericAttr(variable.attrs, "binding");
			if (group === void 0 || binding === void 0) continue;
			const declaration = analysis.declarations.find((item) => item.kind === "global" && item.name === variable.name);
			if (declaration) bindingDeclarations.set(declaration.id, {
				group,
				binding
			});
		}
		for (const entry of decls.entries) {
			const root = analysis.functions.find((fn) => fn.name === entry.name);
			if (conservative || !root) {
				result.set(entry, all);
				continue;
			}
			const pending = [root.id];
			const visited = /* @__PURE__ */ new Set();
			const used = /* @__PURE__ */ new Map();
			while (pending.length) {
				const functionId = pending.pop();
				if (visited.has(functionId)) continue;
				visited.add(functionId);
				if (!analysis.functions[functionId]) continue;
				for (const reference of analysis.references) {
					if (reference.functionId !== functionId) continue;
					const binding = bindingDeclarations.get(reference.declarationId);
					if (binding) used.set(`${binding.group}:${binding.binding}`, binding);
					const callee = functionDeclarations.get(reference.declarationId);
					if (callee !== void 0) pending.push(callee);
				}
			}
			result.set(entry, [...used.values()].sort((a, b) => a.group - b.group || a.binding - b.binding));
		}
	}
	return result;
}
function publicEntryPoint(entry, structs, symbols, registry, bindings, samplingPairs) {
	return {
		name: entry.name,
		mangledName: entry.mangledName,
		stage: entry.stage,
		...entry.workgroupSize ? { workgroupSize: entry.workgroupSize } : {},
		bindings: bindings.map(({ group, binding }) => ({
			group,
			binding
		})),
		samplingPairs,
		...entry.stage === "vertex" ? { inputs: vertexInputs(entry, structs, symbols, registry) } : {}
	};
}
function vertexInputs(entry, structs, symbols, registry) {
	const inputs = [];
	for (const param of entry.params) {
		if (hasAttr(param.attrs, "builtin")) continue;
		const type = resolveType(param.type, entry.path, symbols, registry);
		const location = numericAttr(param.attrs, "location");
		if (location !== void 0) {
			inputs.push({
				name: param.name,
				location,
				type
			});
			continue;
		}
		const unwrapped = unwrapAlias(type, registry);
		if (unwrapped.kind !== "identifier") continue;
		const parsed = structs.find((item) => item.mangledName === (unwrapped.mangledName ?? unwrapped.name));
		const reflected = registry.structs.get(unwrapped.mangledName ?? unwrapped.name);
		if (!parsed) continue;
		for (let i = 0; i < parsed.members.length; i++) {
			const member = parsed.members[i];
			if (hasAttr(member.attrs, "builtin")) continue;
			const memberLocation = numericAttr(member.attrs, "location");
			if (memberLocation === void 0) continue;
			inputs.push({
				name: member.name,
				location: memberLocation,
				type: reflected?.members[i]?.type ?? resolveType(member.type, parsed.path, symbols, registry)
			});
		}
	}
	return inputs;
}
function hasAttr(attrs, name) {
	return attrs.some((attr) => attr.name === name);
}
// node_modules/@vgpu/wgsl/dist/runtime/reflect-source.js
/**
* Reflects one raw WGSL string through the same scanner/parser/ReflectionFacade path as resolveShader().
* This intentionally rejects WGSL import graphs; use resolveShader() when imports must be loaded/mangled.
*/
function reflectSource(wgsl, path = "<runtime>") {
	const tokens = scan(wgsl, path);
	const parsed = parseModule(tokens);
	if (parsed.imports.length > 0) throw wgslError("VGPU-WGSL-REFLECT-SOURCE-IMPORT", "reflectSource() accepts a single raw WGSL string; use resolveShader() for WGSL import graphs.");
	return reflect([{
		path,
		source: wgsl,
		tokens,
		parsed
	}]);
}
export { reflectSource as t };
