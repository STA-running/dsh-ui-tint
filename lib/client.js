window.__ModuleLoader__.load({
	id: "@deepseek-ai/dsh-client-ui-anime-theme",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_runtime_client = require("@deepseek-ai/dsh-client-runtime/client");
		//#region ../../../vendor/cosmokit/src/misc.ts
		/** Return true when a value is `null` or `undefined`. */
		function isNullable(value) {
			return value === null || value === void 0;
		}
		/** Return true for non-array object values. */
		function isPlainObject(data) {
			return data && typeof data === "object" && !Array.isArray(data);
		}
		/** Filter object entries and return a new object. */
		function filterKeys(object, filter) {
			return Object.fromEntries(Object.entries(object).filter(([key, value]) => filter(key, value)));
		}
		/** Map object values while preserving the original key set. */
		function mapValues(object, transform) {
			return Object.fromEntries(Object.entries(object).map(([key, value]) => [key, transform(value, key)]));
		}
		/** Pick selected keys from an object, optionally including `undefined` values. */
		function pick(source, keys, forced) {
			if (!keys) return { ...source };
			const result = {};
			for (const key of keys) if (forced || source[key] !== void 0) result[key] = source[key];
			return result;
		}
		//#endregion
		//#region ../../../vendor/cosmokit/src/types.ts
		/** Test values using `instanceof` with a `toStringTag` fallback. */
		function is(type, value) {
			if (arguments.length === 1) return (value) => is(type, value);
			return type in globalThis && value instanceof globalThis[type] || Object.prototype.toString.call(value).slice(8, -1) === type;
		}
		function isArrayBufferLike(value) {
			return is("ArrayBuffer", value) || is("SharedArrayBuffer", value);
		}
		function isArrayBufferSource(value) {
			return isArrayBufferLike(value) || ArrayBuffer.isView(value);
		}
		let Binary;
		(function(_Binary) {
			_Binary.is = isArrayBufferLike;
			_Binary.isSource = isArrayBufferSource;
			function fromSource(source) {
				if (ArrayBuffer.isView(source)) return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
				else return source;
			}
			_Binary.fromSource = fromSource;
			function toBase64(source) {
				source = fromSource(source);
				if (typeof Buffer !== "undefined") return Buffer.from(source).toString("base64");
				let binary = "";
				const bytes = new Uint8Array(source);
				for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
				return btoa(binary);
			}
			_Binary.toBase64 = toBase64;
			function fromBase64(source) {
				if (typeof Buffer !== "undefined") return fromSource(Buffer.from(source, "base64"));
				return Uint8Array.from(atob(source), (c) => c.charCodeAt(0));
			}
			_Binary.fromBase64 = fromBase64;
			function toHex(source) {
				source = fromSource(source);
				if (typeof Buffer !== "undefined") return Buffer.from(source).toString("hex");
				return Array.from(new Uint8Array(source), (byte) => byte.toString(16).padStart(2, "0")).join("");
			}
			_Binary.toHex = toHex;
			function fromHex(source) {
				if (typeof Buffer !== "undefined") return fromSource(Buffer.from(source, "hex"));
				const hex = source.length % 2 === 0 ? source : source.slice(0, source.length - 1);
				const buffer = [];
				for (let i = 0; i < hex.length; i += 2) buffer.push(parseInt(`${hex[i]}${hex[i + 1]}`, 16));
				return Uint8Array.from(buffer).buffer;
			}
			_Binary.fromHex = fromHex;
		})(Binary || (Binary = {}));
		Binary.fromBase64;
		Binary.toBase64;
		Binary.fromHex;
		Binary.toHex;
		/** Deep-clone common JavaScript values while preserving prototypes and cycles. */
		function clone(source, refs = /* @__PURE__ */ new Map()) {
			if (!source || typeof source !== "object") return source;
			if (is("Date", source)) return new Date(source.valueOf());
			if (is("RegExp", source)) return new RegExp(source.source, source.flags);
			if (isArrayBufferLike(source)) return source.slice(0);
			if (ArrayBuffer.isView(source)) return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
			const cached = refs.get(source);
			if (cached) return cached;
			if (Array.isArray(source)) {
				const result = [];
				refs.set(source, result);
				source.forEach((value, index) => {
					result[index] = Reflect.apply(clone, null, [value, refs]);
				});
				return result;
			}
			const result = Object.create(Object.getPrototypeOf(source));
			refs.set(source, result);
			for (const key of Reflect.ownKeys(source)) {
				const descriptor = { ...Reflect.getOwnPropertyDescriptor(source, key) };
				if ("value" in descriptor) descriptor.value = Reflect.apply(clone, null, [descriptor.value, refs]);
				Reflect.defineProperty(result, key, descriptor);
			}
			return result;
		}
		/** Deeply compare arrays, dates, regexps, buffers, and plain object fields. */
		function deepEqual(a, b, strict) {
			if (a === b) return true;
			if (!strict && isNullable(a) && isNullable(b)) return true;
			if (typeof a !== typeof b) return false;
			if (typeof a !== "object") return false;
			if (!a || !b) return false;
			function check(test, then) {
				return test(a) ? test(b) ? then(a, b) : false : test(b) ? false : void 0;
			}
			return check(Array.isArray, (a, b) => a.length === b.length && a.every((item, index) => deepEqual(item, b[index]))) ?? check(is("Date"), (a, b) => a.valueOf() === b.valueOf()) ?? check(is("RegExp"), (a, b) => a.source === b.source && a.flags === b.flags) ?? check(isArrayBufferLike, (a, b) => {
				if (a.byteLength !== b.byteLength) return false;
				const viewA = new Uint8Array(a);
				const viewB = new Uint8Array(b);
				for (let i = 0; i < viewA.length; i++) if (viewA[i] !== viewB[i]) return false;
				return true;
			}) ?? Object.keys({
				...a,
				...b
			}).every((key) => deepEqual(a[key], b[key], strict));
		}
		//#endregion
		//#region ../../../vendor/cosmokit/src/time.ts
		let Time;
		(function(_Time) {
			_Time.millisecond = 1;
			const second = _Time.second = 1e3;
			const minute = _Time.minute = second * 60;
			const hour = _Time.hour = minute * 60;
			const day = _Time.day = hour * 24;
			const week = _Time.week = day * 7;
			let timezoneOffset = (/* @__PURE__ */ new Date()).getTimezoneOffset();
			function setTimezoneOffset(offset) {
				timezoneOffset = offset;
			}
			_Time.setTimezoneOffset = setTimezoneOffset;
			function getTimezoneOffset() {
				return timezoneOffset;
			}
			_Time.getTimezoneOffset = getTimezoneOffset;
			function getDateNumber(date = /* @__PURE__ */ new Date(), offset) {
				if (typeof date === "number") date = new Date(date);
				if (offset === void 0) offset = timezoneOffset;
				return Math.floor((date.valueOf() / minute - offset) / 1440);
			}
			_Time.getDateNumber = getDateNumber;
			function fromDateNumber(value, offset) {
				const date = new Date(value * day);
				if (offset === void 0) offset = timezoneOffset;
				return new Date(+date + offset * minute);
			}
			_Time.fromDateNumber = fromDateNumber;
			const numeric = /\d+(?:\.\d+)?/.source;
			const timeRegExp = new RegExp(`^${[
				"w(?:eek(?:s)?)?",
				"d(?:ay(?:s)?)?",
				"h(?:our(?:s)?)?",
				"m(?:in(?:ute)?(?:s)?)?",
				"s(?:ec(?:ond)?(?:s)?)?"
			].map((unit) => `(${numeric}${unit})?`).join("")}$`);
			function parseTime(source) {
				const capture = timeRegExp.exec(source);
				if (!capture) return 0;
				return (parseFloat(capture[1]) * week || 0) + (parseFloat(capture[2]) * day || 0) + (parseFloat(capture[3]) * hour || 0) + (parseFloat(capture[4]) * minute || 0) + (parseFloat(capture[5]) * second || 0);
			}
			_Time.parseTime = parseTime;
			function parseDate(date) {
				const parsed = parseTime(date);
				if (parsed) date = Date.now() + parsed;
				else if (/^\d{1,2}(:\d{1,2}){1,2}$/.test(date)) date = `${(/* @__PURE__ */ new Date()).toLocaleDateString()}-${date}`;
				else if (/^\d{1,2}-\d{1,2}-\d{1,2}(:\d{1,2}){1,2}$/.test(date)) date = `${(/* @__PURE__ */ new Date()).getFullYear()}-${date}`;
				return date ? new Date(date) : /* @__PURE__ */ new Date();
			}
			_Time.parseDate = parseDate;
			function format(ms) {
				const abs = Math.abs(ms);
				if (abs >= day - hour / 2) return Math.round(ms / day) + "d";
				else if (abs >= hour - minute / 2) return Math.round(ms / hour) + "h";
				else if (abs >= minute - second / 2) return Math.round(ms / minute) + "m";
				else if (abs >= second) return Math.round(ms / second) + "s";
				return ms + "ms";
			}
			_Time.format = format;
			function toDigits(source, length = 2) {
				return source.toString().padStart(length, "0");
			}
			_Time.toDigits = toDigits;
			function template(template, time = /* @__PURE__ */ new Date()) {
				return template.replace("yyyy", time.getFullYear().toString()).replace("yy", time.getFullYear().toString().slice(2)).replace("MM", toDigits(time.getMonth() + 1)).replace("dd", toDigits(time.getDate())).replace("hh", toDigits(time.getHours())).replace("mm", toDigits(time.getMinutes())).replace("ss", toDigits(time.getSeconds())).replace("SSS", toDigits(time.getMilliseconds(), 3));
			}
			_Time.template = template;
		})(Time || (Time = {}));
		//#endregion
		//#region ../../../vendor/schemastery/src/index.ts
		const kSchema = Symbol.for("schemastery");
		const kValidationError = Symbol.for("ValidationError");
		globalThis.__schemastery_index__ ??= 0;
		globalThis.__schemastery_refs__ = void 0;
		var ValidationError = class extends TypeError {
			options;
			name = "ValidationError";
			constructor(message, options) {
				let prefix = "$";
				for (const segment of options.path || []) if (typeof segment === "string") prefix += "." + segment;
				else if (typeof segment === "number") prefix += "[" + segment + "]";
				else if (typeof segment === "symbol") prefix += `[Symbol(${segment.toString()})]`;
				if (prefix.startsWith(".")) prefix = prefix.slice(1);
				super((prefix === "$" ? "" : `${prefix} `) + message);
				this.options = options;
			}
			static is(error) {
				return !!error?.[kValidationError];
			}
		};
		Object.defineProperty(ValidationError.prototype, kValidationError, { value: true });
		const Schema = function(options) {
			const schema = function(data, options = {}) {
				return Schema.resolve(data, schema, options)[0];
			};
			if (options.refs) {
				const refs = mapValues(options.refs, (options) => new Schema(options));
				const getRef = (uid) => refs[uid];
				for (const key in refs) {
					const options = refs[key];
					options.sKey = getRef(options.sKey);
					options.inner = getRef(options.inner);
					options.list = options.list && options.list.map(getRef);
					options.dict = options.dict && mapValues(options.dict, getRef);
				}
				return refs[options.uid];
			}
			Object.assign(schema, options);
			if (typeof schema.callback === "string") try {
				schema.callback = new Function("return " + schema.callback)();
			} catch {}
			Object.defineProperty(schema, "uid", { value: globalThis.__schemastery_index__++ });
			Object.setPrototypeOf(schema, Schema.prototype);
			schema.meta ||= {};
			schema.toString = schema.toString.bind(schema);
			return schema;
		};
		Schema.prototype = Object.create(Function.prototype);
		Schema.prototype[kSchema] = true;
		Object.defineProperty(Schema.prototype, "~standard", { get() {
			return {
				version: 1,
				vendor: "schemastery",
				validate: (value) => {
					try {
						return { value: Schema.resolve(value, this, {})[0] };
					} catch (error) {
						if (ValidationError.is(error)) return { issues: [{
							message: error.message,
							path: error.options.path
						}] };
						throw error;
					}
				}
			};
		} });
		Schema.ValidationError = ValidationError;
		Schema.prototype.toJSON = function toJSON() {
			if (globalThis.__schemastery_refs__) {
				globalThis.__schemastery_refs__[this.uid] ??= JSON.parse(JSON.stringify({ ...this }));
				return this.uid;
			}
			globalThis.__schemastery_refs__ = { [this.uid]: { ...this } };
			globalThis.__schemastery_refs__[this.uid] = JSON.parse(JSON.stringify({ ...this }));
			const result = {
				uid: this.uid,
				refs: globalThis.__schemastery_refs__
			};
			globalThis.__schemastery_refs__ = void 0;
			return result;
		};
		Schema.prototype.set = function set(key, value) {
			this.dict[key] = value;
			return this;
		};
		Schema.prototype.push = function push(value) {
			this.list.push(value);
			return this;
		};
		function mergeDesc(original, messages) {
			const result = typeof original === "string" ? { "": original } : { ...original };
			for (const locale in messages) {
				const value = messages[locale];
				if (value?.$description || value?.$desc) result[locale] = value.$description || value.$desc;
				else if (typeof value === "string") result[locale] = value;
			}
			return result;
		}
		function getInner(value) {
			return value?.$value ?? value?.$inner;
		}
		function extractKeys(data) {
			return filterKeys(data ?? {}, (key) => !key.startsWith("$"));
		}
		Schema.prototype.i18n = function i18n(messages) {
			const schema = Schema(this);
			const desc = mergeDesc(schema.meta.description, messages);
			if (Object.keys(desc).length) schema.meta.description = desc;
			if (schema.dict) schema.dict = mapValues(schema.dict, (inner, key) => {
				return inner.i18n(mapValues(messages, (data) => getInner(data)?.[key] ?? data?.[key]));
			});
			if (schema.list) schema.list = schema.list.map((inner, index) => {
				return inner.i18n(mapValues(messages, (data = {}) => {
					if (Array.isArray(getInner(data))) return getInner(data)[index];
					if (Array.isArray(data)) return data[index];
					return extractKeys(data);
				}));
			});
			if (schema.inner) schema.inner = schema.inner.i18n(mapValues(messages, (data) => {
				if (getInner(data)) return getInner(data);
				return extractKeys(data);
			}));
			if (schema.sKey) schema.sKey = schema.sKey.i18n(mapValues(messages, (data) => data?.$key));
			return schema;
		};
		Schema.prototype.extra = function extra(key, value) {
			const schema = Schema(this);
			schema.meta = {
				...schema.meta,
				[key]: value
			};
			return schema;
		};
		for (const key of [
			"required",
			"disabled",
			"collapse",
			"hidden",
			"loose"
		]) Object.assign(Schema.prototype, { [key](value = true) {
			const schema = Schema(this);
			schema.meta = {
				...schema.meta,
				[key]: value
			};
			return schema;
		} });
		Schema.prototype.deprecated = function deprecated() {
			const schema = Schema(this);
			schema.meta.badges ||= [];
			schema.meta.badges.push({
				text: "deprecated",
				type: "danger"
			});
			return schema;
		};
		Schema.prototype.experimental = function experimental() {
			const schema = Schema(this);
			schema.meta.badges ||= [];
			schema.meta.badges.push({
				text: "experimental",
				type: "warning"
			});
			return schema;
		};
		Schema.prototype.pattern = function pattern(regexp) {
			const schema = Schema(this);
			const pattern = pick(regexp, ["source", "flags"]);
			schema.meta = {
				...schema.meta,
				pattern
			};
			return schema;
		};
		Schema.prototype.simplify = function simplify(value) {
			if (deepEqual(value, this.meta.default, this.type === "dict")) return null;
			if (isNullable(value)) return value;
			if (this.type === "object" || this.type === "dict") {
				const result = {};
				for (const key in value) {
					const item = (this.type === "object" ? this.dict[key] : this.inner)?.simplify(value[key]);
					if (this.type === "dict" || !isNullable(item)) result[key] = item;
				}
				if (deepEqual(result, this.meta.default, this.type === "dict")) return null;
				return result;
			} else if (this.type === "array" || this.type === "tuple") {
				const result = [];
				value.forEach((value, index) => {
					const schema = this.type === "array" ? this.inner : this.list[index];
					const item = schema ? schema.simplify(value) : value;
					result.push(item);
				});
				return result;
			} else if (this.type === "intersect") {
				const result = {};
				for (const item of this.list) Object.assign(result, item.simplify(value));
				return result;
			} else if (this.type === "union") for (const schema of this.list) try {
				Schema.resolve(value, schema, {});
				return schema.simplify(value);
			} catch {}
			return value;
		};
		Schema.prototype.toString = function toString(inline) {
			return formatters[this.type]?.(this, inline) ?? `Schema<${this.type}>`;
		};
		Schema.prototype.role = function role(role, extra) {
			const schema = Schema(this);
			schema.meta = {
				...schema.meta,
				role,
				extra
			};
			return schema;
		};
		for (const key of [
			"default",
			"link",
			"comment",
			"description",
			"max",
			"min",
			"step"
		]) Object.assign(Schema.prototype, { [key](value) {
			const schema = Schema(this);
			schema.meta = {
				...schema.meta,
				[key]: value
			};
			return schema;
		} });
		const resolvers = {};
		Schema.extend = function extend(type, resolve) {
			resolvers[type] = resolve;
		};
		Schema.resolve = function resolve(data, schema, options = {}, strict = false) {
			if (!schema) return [data];
			if (options.ignore?.(data, schema)) return [data];
			if (isNullable(data) && schema.type !== "lazy") {
				if (schema.meta.required) throw new ValidationError(`missing required value`, options);
				let current = schema;
				let fallback = schema.meta.default;
				while (current?.type === "intersect" && isNullable(fallback)) {
					current = current.list[0];
					fallback = current?.meta.default;
				}
				if (isNullable(fallback)) return [data];
				data = clone(fallback);
			}
			const callback = resolvers[schema.type];
			if (!callback) throw new ValidationError(`unsupported type "${schema.type}"`, options);
			try {
				return callback(data, schema, options, strict);
			} catch (error) {
				if (!schema.meta.loose) throw error;
				return [schema.meta.default];
			}
		};
		Schema.from = function from(source) {
			if (isNullable(source)) return Schema.any();
			else if ([
				"string",
				"number",
				"boolean"
			].includes(typeof source)) return Schema.const(source).required();
			else if (source[kSchema]) return source;
			else if (typeof source === "function") switch (source) {
				case String: return Schema.string().required();
				case Number: return Schema.number().required();
				case Boolean: return Schema.boolean().required();
				case Function: return Schema.function().required();
				default: return Schema.is(source).required();
			}
			else throw new TypeError(`cannot infer schema from ${source}`);
		};
		Schema.lazy = function lazy(builder) {
			const toJSON = () => {
				if (!schema.inner[kSchema]) {
					schema.inner = schema.builder();
					schema.inner.meta = {
						...schema.meta,
						...schema.inner.meta
					};
				}
				return schema.inner.toJSON();
			};
			const schema = new Schema({
				type: "lazy",
				builder,
				inner: { toJSON }
			});
			return schema;
		};
		Schema.natural = function natural() {
			return Schema.number().step(1).min(0);
		};
		Schema.percent = function percent() {
			return Schema.number().step(.01).min(0).max(1).role("slider");
		};
		Schema.date = function date() {
			return Schema.union([Schema.is(Date), Schema.transform(Schema.string().role("datetime"), (value, options) => {
				const date = new Date(value);
				if (isNaN(+date)) throw new ValidationError(`invalid date "${value}"`, options);
				return date;
			}, true)]);
		};
		Schema.regExp = function regExp(flag = "") {
			return Schema.union([Schema.is(RegExp), Schema.transform(Schema.string().role("regexp", { flag }), (value, options) => {
				try {
					return new RegExp(value, flag);
				} catch (e) {
					throw new ValidationError(e.message, options);
				}
			}, true)]);
		};
		Schema.arrayBuffer = function arrayBuffer(encoding) {
			return Schema.union([
				Schema.is(ArrayBuffer),
				Schema.is(SharedArrayBuffer),
				Schema.transform(Schema.any(), (value, options) => {
					if (Binary.isSource(value)) return Binary.fromSource(value);
					throw new ValidationError(`expected ArrayBufferSource but got ${value}`, options);
				}, true),
				...encoding ? [Schema.transform(Schema.string(), (value, options) => {
					try {
						return encoding === "base64" ? Binary.fromBase64(value) : Binary.fromHex(value);
					} catch (e) {
						throw new ValidationError(e.message, options);
					}
				}, true)] : []
			]);
		};
		Schema.extend("lazy", (data, schema, options, strict) => {
			if (!schema.inner[kSchema]) {
				schema.inner = schema.builder();
				schema.inner.meta = {
					...schema.meta,
					...schema.inner.meta
				};
			}
			return Schema.resolve(data, schema.inner, options, strict);
		});
		Schema.extend("any", (data) => {
			return [data];
		});
		Schema.extend("never", (data, _, options) => {
			throw new ValidationError(`expected nullable but got ${data}`, options);
		});
		Schema.extend("const", (data, { value }, options) => {
			if (deepEqual(data, value)) return [value];
			throw new ValidationError(`expected ${value} but got ${data}`, options);
		});
		function checkWithinRange(data, meta, description, options, skipMin = false) {
			const { max = Infinity, min = -Infinity } = meta;
			if (data > max) throw new ValidationError(`expected ${description} <= ${max} but got ${data}`, options);
			if (data < min && !skipMin) throw new ValidationError(`expected ${description} >= ${min} but got ${data}`, options);
		}
		Schema.extend("string", (data, { meta }, options) => {
			if (typeof data !== "string") throw new ValidationError(`expected string but got ${data}`, options);
			if (meta.pattern) {
				const regexp = new RegExp(meta.pattern.source, meta.pattern.flags);
				if (!regexp.test(data)) throw new ValidationError(`expect string to match regexp ${regexp}`, options);
			}
			checkWithinRange(data.length, meta, "string length", options);
			return [data];
		});
		function decimalShift(data, digits) {
			const str = data.toString();
			if (str.includes("e")) return data * Math.pow(10, digits);
			const index = str.indexOf(".");
			if (index === -1) return data * Math.pow(10, digits);
			const frac = str.slice(index + 1);
			const integer = str.slice(0, index);
			if (frac.length <= digits) return +(integer + frac.padEnd(digits, "0"));
			return +(integer + frac.slice(0, digits) + "." + frac.slice(digits));
		}
		function isMultipleOf(data, min, step) {
			step = Math.abs(step);
			if (!/^\d+\.\d+$/.test(step.toString())) return (data - min) % step === 0;
			const index = step.toString().indexOf(".");
			const digits = step.toString().slice(index + 1).length;
			return Math.abs(decimalShift(data, digits) - decimalShift(min, digits)) % decimalShift(step, digits) === 0;
		}
		Schema.extend("number", (data, { meta }, options) => {
			if (typeof data !== "number") throw new ValidationError(`expected number but got ${data}`, options);
			checkWithinRange(data, meta, "number", options);
			const { step } = meta;
			if (step && !isMultipleOf(data, meta.min ?? 0, step)) throw new ValidationError(`expected number multiple of ${step} but got ${data}`, options);
			return [data];
		});
		Schema.extend("boolean", (data, _, options) => {
			if (typeof data === "boolean") return [data];
			throw new ValidationError(`expected boolean but got ${data}`, options);
		});
		Schema.extend("bitset", (data, { bits, meta }, options) => {
			let value = 0, keys = [];
			if (typeof data === "number") {
				value = data;
				for (const key in bits) if (data & bits[key]) keys.push(key);
			} else if (Array.isArray(data)) {
				keys = data;
				for (const key of keys) {
					if (typeof key !== "string") throw new ValidationError(`expected string but got ${key}`, options);
					if (key in bits) value |= bits[key];
				}
			} else throw new ValidationError(`expected number or array but got ${data}`, options);
			if (value === meta.default) return [value];
			return [value, keys];
		});
		Schema.extend("function", (data, _, options) => {
			if (typeof data === "function") return [data];
			throw new ValidationError(`expected function but got ${data}`, options);
		});
		Schema.extend("is", (data, { constructor }, options) => {
			if (typeof constructor === "function") {
				if (data instanceof constructor) return [data];
				throw new ValidationError(`expected ${constructor.name} but got ${data}`, options);
			} else {
				if (isNullable(data)) throw new ValidationError(`expected ${constructor} but got ${data}`, options);
				let prototype = Object.getPrototypeOf(data);
				while (prototype) {
					if (prototype.constructor?.name === constructor) return [data];
					prototype = Object.getPrototypeOf(prototype);
				}
				throw new ValidationError(`expected ${constructor} but got ${data}`, options);
			}
		});
		function property(data, key, schema, options) {
			try {
				const [value, adapted] = Schema.resolve(data[key], schema, {
					...options,
					path: [...options.path || [], key]
				});
				if (adapted !== void 0) data[key] = adapted;
				return value;
			} catch (e) {
				if (!options?.autofix) throw e;
				delete data[key];
				return schema.meta.default;
			}
		}
		Schema.extend("array", (data, { inner, meta }, options) => {
			if (!Array.isArray(data)) throw new ValidationError(`expected array but got ${data}`, options);
			checkWithinRange(data.length, meta, "array length", options, !isNullable(inner.meta.default));
			return [data.map((_, index) => property(data, index, inner, options))];
		});
		Schema.extend("dict", (data, { inner, sKey }, options, strict) => {
			if (!isPlainObject(data)) throw new ValidationError(`expected object but got ${data}`, options);
			const result = {};
			for (const key in data) {
				let rKey;
				try {
					rKey = Schema.resolve(key, sKey, options)[0];
				} catch (error) {
					if (strict) continue;
					throw error;
				}
				result[rKey] = property(data, key, inner, options);
				data[rKey] = data[key];
				if (key !== rKey) delete data[key];
			}
			return [result];
		});
		Schema.extend("tuple", (data, { list }, options, strict) => {
			if (!Array.isArray(data)) throw new ValidationError(`expected array but got ${data}`, options);
			const result = list.map((inner, index) => property(data, index, inner, options));
			if (strict) return [result];
			result.push(...data.slice(list.length));
			return [result];
		});
		function merge(result, data) {
			for (const key in data) {
				if (key in result) continue;
				result[key] = data[key];
			}
		}
		Schema.extend("object", (data, { dict }, options, strict) => {
			if (!isPlainObject(data)) throw new ValidationError(`expected object but got ${data}`, options);
			const result = {};
			for (const key in dict) {
				const value = property(data, key, dict[key], options);
				if (!isNullable(value) || key in data) result[key] = value;
			}
			if (!strict) merge(result, data);
			return [result];
		});
		Schema.extend("union", (data, { list, toString }, options, strict) => {
			const messages = [];
			for (const inner of list) try {
				return Schema.resolve(data, inner, options, strict);
			} catch (error) {
				messages.push(error);
			}
			throw new ValidationError(`expected ${toString()} but got ${JSON.stringify(data)}`, options);
		});
		Schema.extend("intersect", (data, { list, toString }, options, strict) => {
			if (!list.length) return [data];
			let result;
			for (const inner of list) {
				const value = Schema.resolve(data, inner, options, true)[0];
				if (isNullable(value)) continue;
				if (isNullable(result)) result = value;
				else if (typeof result !== typeof value) throw new ValidationError(`expected ${toString()} but got ${JSON.stringify(data)}`, options);
				else if (typeof value === "object") merge(result ??= {}, value);
				else if (result !== value) throw new ValidationError(`expected ${toString()} but got ${JSON.stringify(data)}`, options);
			}
			if (!strict && isPlainObject(data)) merge(result, data);
			return [result];
		});
		Schema.extend("transform", (data, { inner, callback, preserve }, options) => {
			const [result, adapted = data] = Schema.resolve(data, inner, options, true);
			if (preserve) return [callback(result)];
			else return [callback(result), callback(adapted)];
		});
		const formatters = {};
		function defineMethod(name, keys, format) {
			formatters[name] = format;
			Object.assign(Schema, { [name](...args) {
				const schema = new Schema({ type: name });
				keys.forEach((key, index) => {
					switch (key) {
						case "sKey":
							schema.sKey = args[index] ?? Schema.string();
							break;
						case "inner":
							schema.inner = Schema.from(args[index]);
							break;
						case "list":
							schema.list = args[index].map(Schema.from);
							break;
						case "dict":
							schema.dict = mapValues(args[index], Schema.from);
							break;
						case "bits":
							schema.bits = {};
							for (const key in args[index]) {
								if (typeof args[index][key] !== "number") continue;
								schema.bits[key] = args[index][key];
							}
							break;
						case "callback": {
							const callback = schema.callback = args[index];
							callback["toJSON"] ||= () => callback.toString();
							break;
						}
						case "constructor": {
							const constructor = schema.constructor = args[index];
							if (typeof constructor === "function") constructor["toJSON"] ||= () => constructor["name"];
							break;
						}
						default: schema[key] = args[index];
					}
				});
				if (name === "object" || name === "dict") schema.meta.default = {};
				else if (name === "array" || name === "tuple") schema.meta.default = [];
				else if (name === "bitset") schema.meta.default = 0;
				return schema;
			} });
		}
		defineMethod("is", ["constructor"], ({ constructor }) => {
			if (typeof constructor === "function") return constructor.name;
			else return constructor;
		});
		defineMethod("any", [], () => "any");
		defineMethod("never", [], () => "never");
		defineMethod("const", ["value"], ({ value }) => typeof value === "string" ? JSON.stringify(value) : value);
		defineMethod("string", [], () => "string");
		defineMethod("number", [], () => "number");
		defineMethod("boolean", [], () => "boolean");
		defineMethod("bitset", ["bits"], () => "bitset");
		defineMethod("function", [], () => "function");
		defineMethod("array", ["inner"], ({ inner }) => `${inner.toString(true)}[]`);
		defineMethod("dict", ["inner", "sKey"], ({ inner, sKey }) => `{ [key: ${sKey.toString()}]: ${inner.toString()} }`);
		defineMethod("tuple", ["list"], ({ list }) => `[${list.map((inner) => inner.toString()).join(", ")}]`);
		defineMethod("object", ["dict"], ({ dict }) => {
			if (Object.keys(dict).length === 0) return "{}";
			return `{ ${Object.entries(dict).map(([key, inner]) => {
				return `${key}${inner.meta.required ? "" : "?"}: ${inner.toString()}`;
			}).join(", ")} }`;
		});
		defineMethod("union", ["list"], ({ list }, inline) => {
			const result = list.map(({ toString: format }) => format()).join(" | ");
			return inline ? `(${result})` : result;
		});
		defineMethod("intersect", ["list"], ({ list }) => {
			return `${list.map((inner) => inner.toString(true)).join(" & ")}`;
		});
		defineMethod("transform", [
			"inner",
			"callback",
			"preserve"
		], ({ inner }, isInner) => inner.toString(isInner));
		//#endregion
		//#region src/theme-settings.ts
		/** Durable ui-anime-theme settings shared by the Host section and the browser scope. */
		/** The three main-frame regions the surface can tint independently. */
		const THEME_REGIONS = [
			"sidebar",
			"chat",
			"input"
		];
		/** Default section value; also the composition `base` layer. */
		const DEFAULT_ANIME_THEME_SETTINGS = {
			enabled: true,
			sidebarColor: "#eef1f5",
			sidebarAlpha: 0,
			sidebarBrightness: 100,
			chatColor: "#ffffff",
			chatAlpha: 0,
			chatBrightness: 100,
			inputColor: "#ffffff",
			inputAlpha: 0,
			inputBrightness: 100,
			tintDepth: 0,
			depth: 20
		};
		/** CSS color values the row color pickers produce (#rrggbb). */
		const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
		Schema.object({
			enabled: Schema.boolean().default(true),
			sidebarColor: Schema.string().pattern(COLOR_PATTERN).default("#eef1f5"),
			sidebarAlpha: Schema.number().min(0).max(100).default(0),
			sidebarBrightness: Schema.number().min(80).max(130).default(100),
			chatColor: Schema.string().pattern(COLOR_PATTERN).default("#ffffff"),
			chatAlpha: Schema.number().min(0).max(100).default(0),
			chatBrightness: Schema.number().min(80).max(130).default(100),
			inputColor: Schema.string().pattern(COLOR_PATTERN).default("#ffffff"),
			inputAlpha: Schema.number().min(0).max(100).default(0),
			inputBrightness: Schema.number().min(80).max(130).default(100),
			tintDepth: Schema.number().min(0).max(100).default(0),
			depth: Schema.number().min(0).max(100).default(20)
		});
		//#endregion
		//#region ../../../node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
		function r(e) {
			var t, f, n = "";
			if ("string" == typeof e || "number" == typeof e) n += e;
			else if ("object" == typeof e) if (Array.isArray(e)) {
				var o = e.length;
				for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
			} else for (f in e) e[f] && (n && (n += " "), n += f);
			return n;
		}
		function clsx() {
			for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
			return n;
		}
		//#endregion
		//#region src/client/theme-presets.ts
		/** Shipped presets in button order. */
		const THEME_PRESETS = [
			{
				id: "pink",
				labelKey: "preset.pink",
				sidebarColor: "#ffe9ef",
				chatColor: "#fff5f8",
				inputColor: "#ffffff",
				tintDepth: 0
			},
			{
				id: "mint",
				labelKey: "preset.mint",
				sidebarColor: "#e2f6ed",
				chatColor: "#f1fbf6",
				inputColor: "#ffffff",
				tintDepth: 0
			},
			{
				id: "coder",
				labelKey: "preset.coder",
				sidebarColor: "#1e2228",
				chatColor: "#14171b",
				inputColor: "#23272d",
				tintDepth: 70
			}
		];
		//#endregion
		//#region \0dsh-css:F:\deepseek-harness\packages\client\ui-anime-theme\src\client\AnimeThemeRow.module.css.mjs
		const css = ".-mT-ha_group{flex-direction:column;gap:10px;padding:4px 0;display:flex}.-mT-ha_head{justify-content:space-between;align-items:center;gap:12px;display:flex}.-mT-ha_title{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600}.-mT-ha_enable{color:var(--dsw-alias-label-secondary);cursor:pointer;align-items:center;gap:6px;font-size:13px;display:flex}.-mT-ha_hint{color:var(--dsw-alias-label-secondary);font-size:12px}.-mT-ha_presetRow{flex-wrap:wrap;align-items:center;gap:6px;display:flex}.-mT-ha_presetLabel{color:var(--dsw-alias-label-secondary);font-size:13px}.-mT-ha_presetPill{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer;border-radius:999px;padding:4px 10px;font-size:12px}.-mT-ha_presetPill:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}.-mT-ha_region{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:10px;flex-direction:column;gap:6px;padding:8px;display:flex}.-mT-ha_regionHead{justify-content:space-between;align-items:center;gap:10px;display:flex}.-mT-ha_regionTitle{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600}.-mT-ha_colorInput{border:1px solid var(--dsw-alias-border-l1);cursor:pointer;background:0 0;border-radius:6px;width:40px;height:24px;padding:0}.-mT-ha_sliderRow{align-items:center;gap:10px;display:flex}.-mT-ha_sliderLabel{color:var(--dsw-alias-label-secondary);flex:0 0 96px;font-size:13px}.-mT-ha_sliderRow input[type=range]{flex:1}.-mT-ha_sliderValue{text-align:right;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;flex:0 0 32px;font-size:12px}.-mT-ha_resetButton{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);cursor:pointer;border-radius:8px;align-self:flex-start;padding:5px 14px;font-size:12px}.-mT-ha_resetButton:hover{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}";
		const tagId = "@deepseek-ai/dsh-client-ui-anime-theme/AnimeThemeRow.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@deepseek-ai/dsh-client-ui-anime-theme";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var AnimeThemeRow_module_css_default = {
			"region": "-mT-ha_region",
			"regionHead": "-mT-ha_regionHead",
			"sliderRow": "-mT-ha_sliderRow",
			"presetLabel": "-mT-ha_presetLabel",
			"resetButton": "-mT-ha_resetButton",
			"title": "-mT-ha_title",
			"sliderValue": "-mT-ha_sliderValue",
			"presetRow": "-mT-ha_presetRow",
			"group": "-mT-ha_group",
			"enable": "-mT-ha_enable",
			"sliderLabel": "-mT-ha_sliderLabel",
			"regionTitle": "-mT-ha_regionTitle",
			"hint": "-mT-ha_hint",
			"head": "-mT-ha_head",
			"colorInput": "-mT-ha_colorInput",
			"presetPill": "-mT-ha_presetPill"
		};
		//#endregion
		//#region src/client/AnimeThemeRow.tsx
		/**
		* Custom theme settings row registered into the General section item slot:
		* a master switch that expands the tuning surface, ready-made tint presets,
		* one tintable region per main-frame area (sidebar / chat / input), each with
		* a color picker, a translucency slider, and a brightness slider, plus the
		* global panel depth slider and a reset button. Selection reads the mirrored
		* durable section; every action writes the section.
		*/
		/** Region rows in display order. */
		const REGION_ROWS = [
			{
				titleKey: "region.sidebar",
				colorField: "sidebarColor",
				alphaField: "sidebarAlpha",
				brightnessField: "sidebarBrightness"
			},
			{
				titleKey: "region.chat",
				colorField: "chatColor",
				alphaField: "chatAlpha",
				brightnessField: "chatBrightness"
			},
			{
				titleKey: "region.input",
				colorField: "inputColor",
				alphaField: "inputAlpha",
				brightnessField: "inputBrightness"
			}
		];
		/** Translucency slider bounds (percent). */
		const ALPHA_MIN = 0;
		const ALPHA_MAX = 100;
		/** Brightness slider bounds (percent of the picked color). */
		const BRIGHTNESS_MIN = 80;
		const BRIGHTNESS_MAX = 130;
		/**
		* Render the custom theme row. The tuning surface expands only while the
		* master switch is on; off shows the title + switch alone.
		* @param props - composed slot props.
		* @returns the row element tree.
		*/
		function AnimeThemeRow({ t, useStore, setField, applyPreset, reset }) {
			const { section } = useStore((state) => state);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: AnimeThemeRow_module_css_default.group,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AnimeThemeRow_module_css_default.head,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: AnimeThemeRow_module_css_default.title,
							children: t("settings.title")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: AnimeThemeRow_module_css_default.enable,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: section.enabled,
								onChange: (event) => {
									setField("enabled", event.target.checked);
								}
							}), t("row.enabled")]
						})]
					}),
					!section.enabled && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: AnimeThemeRow_module_css_default.hint,
						children: t("row.hint")
					}),
					section.enabled && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: AnimeThemeRow_module_css_default.presetRow,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: AnimeThemeRow_module_css_default.presetLabel,
								children: t("row.presets")
							}), THEME_PRESETS.map((preset) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: AnimeThemeRow_module_css_default.presetPill,
								onClick: () => {
									applyPreset(preset);
								},
								children: t(preset.labelKey)
							}, preset.id))]
						}),
						REGION_ROWS.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: AnimeThemeRow_module_css_default.region,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: AnimeThemeRow_module_css_default.regionHead,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: AnimeThemeRow_module_css_default.regionTitle,
										children: t(row.titleKey)
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "color",
										className: AnimeThemeRow_module_css_default.colorInput,
										value: section[row.colorField],
										onChange: (event) => {
											setField(row.colorField, event.target.value);
										},
										"aria-label": t(row.titleKey)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: AnimeThemeRow_module_css_default.sliderRow,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: AnimeThemeRow_module_css_default.sliderLabel,
											children: t("row.transparency")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "range",
											min: ALPHA_MIN,
											max: ALPHA_MAX,
											step: 1,
											value: section[row.alphaField],
											onChange: (event) => {
												setField(row.alphaField, Number(event.target.value));
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: AnimeThemeRow_module_css_default.sliderValue,
											children: String(section[row.alphaField])
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: AnimeThemeRow_module_css_default.sliderRow,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: AnimeThemeRow_module_css_default.sliderLabel,
											children: t("row.brightness")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "range",
											min: BRIGHTNESS_MIN,
											max: BRIGHTNESS_MAX,
											step: 1,
											value: section[row.brightnessField],
											onChange: (event) => {
												setField(row.brightnessField, Number(event.target.value));
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: AnimeThemeRow_module_css_default.sliderValue,
											children: String(section[row.brightnessField])
										})
									]
								})
							]
						}, row.colorField)),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: AnimeThemeRow_module_css_default.sliderRow,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: AnimeThemeRow_module_css_default.sliderLabel,
									children: t("row.tintDepth")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 100,
									step: 1,
									value: section.tintDepth,
									onChange: (event) => {
										setField("tintDepth", Number(event.target.value));
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: AnimeThemeRow_module_css_default.sliderValue,
									children: String(section.tintDepth)
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: AnimeThemeRow_module_css_default.sliderRow,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: AnimeThemeRow_module_css_default.sliderLabel,
									children: t("row.depth")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 100,
									step: 1,
									value: section.depth,
									onChange: (event) => {
										setField("depth", Number(event.target.value));
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: AnimeThemeRow_module_css_default.sliderValue,
									children: String(section.depth)
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: clsx(AnimeThemeRow_module_css_default.resetButton),
							onClick: () => {
								reset();
							},
							children: t("row.reset")
						})
					] })
				]
			});
		}
		//#endregion
		//#region src/client/theme-store.ts
		/**
		* Custom theme settings-row store: a mirror of the durable section. The
		* plugin's apply-world poll listener is the only writer; the row component
		* reads via props.useStore.
		*/
		/**
		* Declares the custom theme row state and write surface.
		* @returns the store handle.
		*/
		function createAnimeThemeRowStore() {
			return (0, _deepseek_ai_dsh_client_runtime_client.defineStore)({
				init: () => ({
					section: { ...DEFAULT_ANIME_THEME_SETTINGS },
					revision: -1
				}),
				actions: { sync: (draft, section, revision) => {
					if (revision <= draft.revision) return;
					draft.section = section;
					draft.revision = revision;
				} }
			});
		}
		//#endregion
		//#region src/client/theme-engine.ts
		/** The alias token each region paints (light and dark share the tint). */
		const REGION_TOKENS = {
			sidebar: "--dsw-specific-sidebar-fill",
			chat: "--dsw-alias-bg-base",
			input: "--dsw-specific-input-major"
		};
		/** Parse a #rgb / #rrggbb / rgb() / rgba() color into channels.
		* @param color - the CSS color to parse.
		* @returns the channels, or undefined when unparseable.
		*/
		function parseColor(color) {
			const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
			if (hex !== null) {
				const raw = hex[1];
				/* v8 ignore next -- the regex guarantees capture group 1 exists */
				if (raw === void 0) return void 0;
				const full = raw.length === 3 ? raw.split("").map((ch) => ch + ch).join("") : raw;
				return {
					r: Number.parseInt(full.slice(0, 2), 16),
					g: Number.parseInt(full.slice(2, 4), 16),
					b: Number.parseInt(full.slice(4, 6), 16)
				};
			}
			const rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*[\d.]+)?\s*\)$/i.exec(color.trim());
			if (rgb !== null)
 /* v8 ignore next 3 -- regex-matched groups always exist */
			return {
				r: clampChannel(Number.parseInt(rgb[1] ?? "0", 10)),
				g: clampChannel(Number.parseInt(rgb[2] ?? "0", 10)),
				b: clampChannel(Number.parseInt(rgb[3] ?? "0", 10))
			};
		}
		/** Clamp one channel to 0–255.
		* @param value - the raw channel value.
		* @returns the clamped channel.
		*/
		function clampChannel(value) {
			if (!Number.isFinite(value)) return 0;
			return Math.min(255, Math.max(0, Math.round(value)));
		}
		/** Clamp a percent alpha to [0, 1], defaulting invalid values to 1.
		* @param alpha - the alpha to clamp.
		* @returns the clamped alpha in [0, 1].
		*/
		function clampAlpha(alpha) {
			return Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 1;
		}
		/**
		* Derive one region's painted value from its tuning: parse the color, scale
		* each channel by the brightness percent, and apply the translucency alpha
		* (alpha percent maps to `1 - alpha/100`). Unparseable colors fall back to the
		* untouched string so the UI never renders a blank region.
		* @param color - the region color (#rrggbb, #rgb, rgb(), or rgba()).
		* @param alphaPercent - translucency, 0–100 (0 = opaque).
		* @param brightnessPercent - brightness, 80–130.
		* @returns the painted CSS color.
		*/
		function tinted(color, alphaPercent, brightnessPercent) {
			const parsed = parseColor(color);
			if (parsed === void 0) return color;
			const brightnessScale = Number.isFinite(brightnessPercent) ? brightnessPercent / 100 : 1;
			const r = clampChannel(parsed.r * brightnessScale);
			const g = clampChannel(parsed.g * brightnessScale);
			const b = clampChannel(parsed.b * brightnessScale);
			const alpha = clampAlpha(1 - alphaPercent / 100);
			return `rgba(${String(r)}, ${String(g)}, ${String(b)}, ${String(alpha)})`;
		}
		/**
		* Adapt one region color to a color scheme and the tint-depth (vividness)
		* strength so text stays readable and the tint stays vivid. A dark color on
		* the light scheme is lifted to a pale tint of the same hue, a light color on
		* the dark scheme is dropped to a deep tint of the same hue; higher
		* vividness raises the saturation and pulls the tint back toward the user's
		* original color, so the tint reads richer and more pronounced instead of
		* fading to gray. Colors already readable on the scheme only gain saturation
		* and a slight deepening.
		* @param color - the user-picked region color.
		* @param scheme - the target color scheme.
		* @param vividPercent - tint depth (vividness), 0–100 (0 = scheme baseline, 100 = most vivid).
		* @returns the adapted CSS color (or the input when unparseable).
		*/
		function adaptiveColor(color, scheme, vividPercent = 0) {
			const parsed = parseColor(color);
			if (parsed === void 0) return color;
			const { h, s, l } = rgbToHsl(parsed.r, parsed.g, parsed.b);
			const v = Number.isFinite(vividPercent) ? clampAlpha(vividPercent / 100) : 0;
			if (scheme === "light" && l >= .6 || scheme === "dark" && l <= .35) return hslToCss(h, Math.min(1, s * (1 + .8 * v)), l * (1 - .12 * v));
			if (scheme === "light") return hslToCss(h, s * .35 + s * .65 * v, .93 + (l - .93) * .5 * v);
			return hslToCss(h, s * .4 + s * .6 * v, .16 + (l - .16) * .5 * v);
		}
		/** Convert RGB channels to HSL (h in degrees, s/l in [0, 1]).
		* @param r - red channel.
		* @param g - green channel.
		* @param b - blue channel.
		* @returns the HSL triple.
		*/
		function rgbToHsl(r, g, b) {
			const rn = r / 255;
			const gn = g / 255;
			const bn = b / 255;
			const max = Math.max(rn, gn, bn);
			const min = Math.min(rn, gn, bn);
			const l = (max + min) / 2;
			if (max === min) return {
				h: 0,
				s: 0,
				l
			};
			const d = max - min;
			const s = l > .5 ? d / (2 - max - min) : d / (max + min);
			let h;
			if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
			else if (max === gn) h = ((bn - rn) / d + 2) * 60;
			else h = ((rn - gn) / d + 4) * 60;
			return {
				h,
				s,
				l
			};
		}
		/** Convert an HSL triple to a CSS rgb() string (s/l in [0, 1]).
		* @param h - hue in degrees.
		* @param s - saturation.
		* @param l - lightness.
		* @returns the CSS color.
		*/
		function hslToCss(h, s, l) {
			const c = (1 - Math.abs(2 * l - 1)) * s;
			const x = c * (1 - Math.abs(h / 60 % 2 - 1));
			const m = l - c / 2;
			let r = 0;
			let g = 0;
			let b = 0;
			if (h < 60) {
				r = c;
				g = x;
			} else if (h < 120) {
				r = x;
				g = c;
			} else if (h < 180) {
				g = c;
				b = x;
			} else if (h < 240) {
				g = x;
				b = c;
			} else if (h < 300) {
				r = x;
				b = c;
			} else {
				r = c;
				b = x;
			}
			return `rgb(${String(Math.round((r + m) * 255))}, ${String(Math.round((g + m) * 255))}, ${String(Math.round((b + m) * 255))})`;
		}
		/**
		* Build the `overrideTokens` layer for one section: each region's painted tint
		* on its alias token, adapted per color scheme so the scheme's own text stays
		* readable on the tint (light scheme lifts dark colors, dark scheme drops
		* light colors).
		* @param section - the durable custom-theme section.
		* @returns the override layer; one token per region.
		*/
		function buildOverrides(section) {
			const overrides = {};
			for (const region of THEME_REGIONS) {
				const token = REGION_TOKENS[region];
				const color = section[`${region}Color`];
				const alpha = section[`${region}Alpha`];
				const brightness = section[`${region}Brightness`];
				const tintDepth = section.tintDepth;
				overrides[token] = {
					light: tinted(adaptiveColor(color, "light", tintDepth), alpha, brightness),
					dark: tinted(adaptiveColor(color, "dark", tintDepth), alpha, brightness)
				};
			}
			return overrides;
		}
		//#endregion
		//#region src/client/background.ts
		/**
		* Depth surface DOM: the rule element owning the `#root` backdrop-filter.
		* Pure DOM writes; the engine computes the blur, this module owns the element.
		* Dispose removes exactly what was created.
		* @module @deepseek-ai/dsh-client-ui-anime-theme/client/background
		*/
		/** Depth intensity to backdrop blur, px (0–100 → 0–32px).
		* @param depth - the depth slider value.
		* @returns the blur radius in px.
		*/
		function depthBlur(depth) {
			return Math.round(Math.min(100, Math.max(0, depth)) / 100 * 32);
		}
		/** Depth intensity to backdrop saturation, percent (0–100 → 100–140%).
		* @param depth - the depth slider value.
		* @returns the saturation percent.
		*/
		function depthSaturation(depth) {
			return Math.round(100 + Math.min(100, Math.max(0, depth)) / 100 * 40);
		}
		/** The depth style element's data attribute (for specs and debugging). */
		const DEPTH_STYLE_ATTR = "data-ui-anime-depth";
		/** Create the depth rule element owning the `#root` backdrop-filter.
		* @returns the depth style element.
		*/
		function createDepthStyle() {
			const style = document.createElement("style");
			style.setAttribute(DEPTH_STYLE_ATTR, "");
			return style;
		}
		/**
		* Paint one depth value onto the depth style element (empty rule at 0).
		* @param style - the depth style element.
		* @param depth - the depth slider value.
		*/
		function applyDepth(style, depth) {
			if (depth <= 0) {
				style.textContent = "";
				return;
			}
			style.textContent = `#root{backdrop-filter:blur(${String(depthBlur(depth))}px) saturate(${String(depthSaturation(depth))}%)}`;
		}
		//#endregion
		//#region src/client/locales.ts
		/** `ui-anime-theme` namespace dictionaries (the custom theme settings surface copy). */
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"settings.title": "自定义主题",
			"row.enabled": "启用主题插件",
			"row.hint": "分别调整侧边栏、聊天区与对话框的色调",
			"row.presets": "预设色调",
			"preset.pink": "二次元粉",
			"preset.mint": "薄荷绿",
			"preset.coder": "程序员灰黑",
			"region.sidebar": "侧边栏区域",
			"region.chat": "聊天区域",
			"region.input": "对话框区域",
			"row.color": "色调",
			"row.transparency": "透明度",
			"row.brightness": "亮度",
			"row.tintDepth": "颜色深度",
			"row.depth": "面板深度",
			"row.reset": "恢复默认"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"settings.title": "Custom Theme",
			"row.enabled": "Enable theme plugin",
			"row.hint": "Tint the sidebar, the chat area, and the input box independently",
			"row.presets": "Preset tints",
			"preset.pink": "Anime Pink",
			"preset.mint": "Mint Green",
			"preset.coder": "Coder Dark",
			"region.sidebar": "Sidebar",
			"region.chat": "Chat area",
			"region.input": "Input box",
			"row.color": "Color",
			"row.transparency": "Transparency",
			"row.brightness": "Brightness",
			"row.tintDepth": "Tint depth",
			"row.depth": "Panel depth",
			"row.reset": "Reset to default"
		};
		/** Locale namespace of the custom theme surface. */
		const NS = "ui-anime-theme";
		//#endregion
		//#region src/client/index.ts
		/** Override-layer source identity (one layer, replaced on every re-apply). */
		const OVERRIDE_SOURCE = "ui-anime-theme";
		/** Same-origin API prefix (spelled here: the host half owns the routes module). */
		const THEME_API_PREFIX = "/api/ui-anime-theme";
		/** Poll interval for the host section snapshot. */
		const POLL_MS = 800;
		/** Debounce window before pending slider writes flush to the host. */
		const FLUSH_MS = 250;
		/** Required services: the theme service, the locale surface, and the row slot. */
		const inject = [
			"slots",
			"theme",
			"locale"
		];
		/**
		* Persist one section field through the host write route. The API gateway
		* refuses both reads and writes of non-whitelisted namespaces to the Web
		* client, so this section rides the host's own route family instead of
		* `settingsScope`; the host calls the settings service in-process.
		* @param field - the section field to write.
		* @param value - the JSON value to store.
		* @returns settlement after the write request completes.
		*/
		function writeSection(field, value) {
			return fetch(`${THEME_API_PREFIX}/set-section`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					field,
					value
				})
			}).then(() => {});
		}
		/**
		* Client plugin body: drive the tints + depth from the polled section
		* snapshot, and seat the settings row.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "ui-anime-theme: dictionaries");
			let section = { ...DEFAULT_ANIME_THEME_SETTINGS };
			let pending = {};
			const depthStyle = createDepthStyle();
			ctx.effect(() => {
				document.head.append(depthStyle);
				return () => {
					depthStyle.remove();
				};
			}, "ui-anime-theme: depth surface");
			const store = createAnimeThemeRowStore();
			let bound;
			let overrideDispose;
			let revision = 0;
			let rafId;
			const applySection = () => {
				const current = section;
				revision += 1;
				overrideDispose?.();
				overrideDispose = void 0;
				if (current.enabled) {
					overrideDispose = ctx.theme.overrideTokens(OVERRIDE_SOURCE, buildOverrides(current));
					applyDepth(depthStyle, current.depth);
				} else depthStyle.textContent = "";
				bound?.sync({ ...current }, revision);
			};
			const scheduleApply = () => {
				if (rafId !== void 0) return;
				rafId = requestAnimationFrame(() => {
					rafId = void 0;
					applySection();
				});
			};
			let flushTimer;
			const flushPending = () => {
				flushTimer = void 0;
				const patch = pending;
				pending = {};
				const writes = Object.entries(patch).map(([field, value]) => writeSection(field, value));
				Promise.all(writes).then(() => {
					pollNow();
				}, () => {});
			};
			let sectionSnapshot = JSON.stringify(DEFAULT_ANIME_THEME_SETTINGS);
			const pollNow = () => {
				fetch(`${THEME_API_PREFIX}/state`).then(async (response) => {
					if (!response.ok) return;
					const body = await response.json();
					if (!body.ok || body.section === void 0) return;
					const merged = {
						...body.section,
						...pending
					};
					const encoded = JSON.stringify(merged);
					if (encoded === sectionSnapshot) return;
					sectionSnapshot = encoded;
					section = merged;
					scheduleApply();
				}, () => {});
			};
			ctx.effect(() => {
				let timer;
				const stop = () => {
					if (timer !== void 0) {
						window.clearInterval(timer);
						timer = void 0;
					}
				};
				const start = () => {
					if (timer === void 0 && document.visibilityState === "visible") timer = window.setInterval(pollNow, POLL_MS);
				};
				const onVisibility = () => {
					if (document.visibilityState === "visible") {
						pollNow();
						start();
					} else stop();
				};
				start();
				document.addEventListener("visibilitychange", onVisibility);
				return () => {
					stop();
					document.removeEventListener("visibilitychange", onVisibility);
					if (flushTimer !== void 0) window.clearTimeout(flushTimer);
					if (rafId !== void 0) cancelAnimationFrame(rafId);
				};
			}, "ui-anime-theme: poll");
			pollNow();
			applySection();
			const injected = (actions) => {
				bound = actions;
				applySection();
				const writeField = (field, value) => {
					pending[field] = value;
					section = {
						...section,
						[field]: value
					};
					const encoded = JSON.stringify(section);
					if (encoded !== sectionSnapshot) {
						sectionSnapshot = encoded;
						scheduleApply();
					}
					if (flushTimer !== void 0) window.clearTimeout(flushTimer);
					flushTimer = window.setTimeout(flushPending, FLUSH_MS);
				};
				return {
					setField: (field, value) => {
						writeField(field, value);
					},
					applyPreset: (preset) => {
						writeField("sidebarColor", preset.sidebarColor);
						writeField("chatColor", preset.chatColor);
						writeField("inputColor", preset.inputColor);
						writeField("tintDepth", preset.tintDepth);
					},
					reset: () => {
						for (const [field, value] of Object.entries(DEFAULT_ANIME_THEME_SETTINGS)) writeField(field, value);
					}
				};
			};
			ctx.slots.inject("settings.general.item", () => ctx.slots.register({
				name: "settings.general.item",
				id: "anime-theme",
				order: 20,
				store,
				locale: NS,
				inject: injected
			}, AnimeThemeRow));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map