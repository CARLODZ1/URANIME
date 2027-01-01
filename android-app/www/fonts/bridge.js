(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // node_modules/base64-js/index.js
  var require_base64_js = __commonJS({
    "node_modules/base64-js/index.js"(exports) {
      "use strict";
      exports.byteLength = byteLength;
      exports.toByteArray = toByteArray;
      exports.fromByteArray = fromByteArray;
      var lookup = [];
      var revLookup = [];
      var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
      var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (i = 0, len = code.length; i < len; ++i) {
        lookup[i] = code[i];
        revLookup[code.charCodeAt(i)] = i;
      }
      var i;
      var len;
      revLookup["-".charCodeAt(0)] = 62;
      revLookup["_".charCodeAt(0)] = 63;
      function getLens(b64) {
        var len2 = b64.length;
        if (len2 % 4 > 0) {
          throw new Error("Invalid string. Length must be a multiple of 4");
        }
        var validLen = b64.indexOf("=");
        if (validLen === -1) validLen = len2;
        var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
        return [validLen, placeHoldersLen];
      }
      function byteLength(b64) {
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function _byteLength(b64, validLen, placeHoldersLen) {
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function toByteArray(b64) {
        var tmp;
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
        var curByte = 0;
        var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
        var i2;
        for (i2 = 0; i2 < len2; i2 += 4) {
          tmp = revLookup[b64.charCodeAt(i2)] << 18 | revLookup[b64.charCodeAt(i2 + 1)] << 12 | revLookup[b64.charCodeAt(i2 + 2)] << 6 | revLookup[b64.charCodeAt(i2 + 3)];
          arr[curByte++] = tmp >> 16 & 255;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 2) {
          tmp = revLookup[b64.charCodeAt(i2)] << 2 | revLookup[b64.charCodeAt(i2 + 1)] >> 4;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 1) {
          tmp = revLookup[b64.charCodeAt(i2)] << 10 | revLookup[b64.charCodeAt(i2 + 1)] << 4 | revLookup[b64.charCodeAt(i2 + 2)] >> 2;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        return arr;
      }
      function tripletToBase64(num) {
        return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
      }
      function encodeChunk(uint8, start, end) {
        var tmp;
        var output = [];
        for (var i2 = start; i2 < end; i2 += 3) {
          tmp = (uint8[i2] << 16 & 16711680) + (uint8[i2 + 1] << 8 & 65280) + (uint8[i2 + 2] & 255);
          output.push(tripletToBase64(tmp));
        }
        return output.join("");
      }
      function fromByteArray(uint8) {
        var tmp;
        var len2 = uint8.length;
        var extraBytes = len2 % 3;
        var parts = [];
        var maxChunkLength = 16383;
        for (var i2 = 0, len22 = len2 - extraBytes; i2 < len22; i2 += maxChunkLength) {
          parts.push(encodeChunk(uint8, i2, i2 + maxChunkLength > len22 ? len22 : i2 + maxChunkLength));
        }
        if (extraBytes === 1) {
          tmp = uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
          );
        } else if (extraBytes === 2) {
          tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
          );
        }
        return parts.join("");
      }
    }
  });

  // node_modules/ieee754/index.js
  var require_ieee754 = __commonJS({
    "node_modules/ieee754/index.js"(exports) {
      exports.read = function(buffer, offset, isLE, mLen, nBytes) {
        var e, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i = isLE ? nBytes - 1 : 0;
        var d = isLE ? -1 : 1;
        var s = buffer[offset + i];
        i += d;
        e = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        m = e & (1 << -nBits) - 1;
        e >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        if (e === 0) {
          e = 1 - eBias;
        } else if (e === eMax) {
          return m ? NaN : (s ? -1 : 1) * Infinity;
        } else {
          m = m + Math.pow(2, mLen);
          e = e - eBias;
        }
        return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
      };
      exports.write = function(buffer, value, offset, isLE, mLen, nBytes) {
        var e, m, c;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
        var i = isLE ? 0 : nBytes - 1;
        var d = isLE ? 1 : -1;
        var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
        value = Math.abs(value);
        if (isNaN(value) || value === Infinity) {
          m = isNaN(value) ? 1 : 0;
          e = eMax;
        } else {
          e = Math.floor(Math.log(value) / Math.LN2);
          if (value * (c = Math.pow(2, -e)) < 1) {
            e--;
            c *= 2;
          }
          if (e + eBias >= 1) {
            value += rt / c;
          } else {
            value += rt * Math.pow(2, 1 - eBias);
          }
          if (value * c >= 2) {
            e++;
            c /= 2;
          }
          if (e + eBias >= eMax) {
            m = 0;
            e = eMax;
          } else if (e + eBias >= 1) {
            m = (value * c - 1) * Math.pow(2, mLen);
            e = e + eBias;
          } else {
            m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
            e = 0;
          }
        }
        for (; mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
        }
        e = e << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
        }
        buffer[offset + i - d] |= s * 128;
      };
    }
  });

  // node_modules/buffer/index.js
  var require_buffer = __commonJS({
    "node_modules/buffer/index.js"(exports) {
      "use strict";
      var base64 = require_base64_js();
      var ieee754 = require_ieee754();
      var customInspectSymbol = typeof Symbol === "function" && typeof Symbol["for"] === "function" ? Symbol["for"]("nodejs.util.inspect.custom") : null;
      exports.Buffer = Buffer3;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer3.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer3.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
        console.error(
          "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
        );
      }
      function typedArraySupport() {
        try {
          const arr = new Uint8Array(1);
          const proto = { foo: function() {
            return 42;
          } };
          Object.setPrototypeOf(proto, Uint8Array.prototype);
          Object.setPrototypeOf(arr, proto);
          return arr.foo() === 42;
        } catch (e) {
          return false;
        }
      }
      Object.defineProperty(Buffer3.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer3.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer3.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer3.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer3.prototype);
        return buf;
      }
      function Buffer3(arg, encodingOrOffset, length) {
        if (typeof arg === "number") {
          if (typeof encodingOrOffset === "string") {
            throw new TypeError(
              'The "string" argument must be of type string. Received type number'
            );
          }
          return allocUnsafe(arg);
        }
        return from(arg, encodingOrOffset, length);
      }
      Buffer3.poolSize = 8192;
      function from(value, encodingOrOffset, length) {
        if (typeof value === "string") {
          return fromString(value, encodingOrOffset);
        }
        if (ArrayBuffer.isView(value)) {
          return fromArrayView(value);
        }
        if (value == null) {
          throw new TypeError(
            "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
          );
        }
        if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer)) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof SharedArrayBuffer !== "undefined" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer))) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof value === "number") {
          throw new TypeError(
            'The "value" argument must not be of type number. Received type number'
          );
        }
        const valueOf = value.valueOf && value.valueOf();
        if (valueOf != null && valueOf !== value) {
          return Buffer3.from(valueOf, encodingOrOffset, length);
        }
        const b = fromObject(value);
        if (b) return b;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer3.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer3.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer3.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer3, Uint8Array);
      function assertSize(size) {
        if (typeof size !== "number") {
          throw new TypeError('"size" argument must be of type number');
        } else if (size < 0) {
          throw new RangeError('The value "' + size + '" is invalid for option "size"');
        }
      }
      function alloc(size, fill, encoding) {
        assertSize(size);
        if (size <= 0) {
          return createBuffer(size);
        }
        if (fill !== void 0) {
          return typeof encoding === "string" ? createBuffer(size).fill(fill, encoding) : createBuffer(size).fill(fill);
        }
        return createBuffer(size);
      }
      Buffer3.alloc = function(size, fill, encoding) {
        return alloc(size, fill, encoding);
      };
      function allocUnsafe(size) {
        assertSize(size);
        return createBuffer(size < 0 ? 0 : checked(size) | 0);
      }
      Buffer3.allocUnsafe = function(size) {
        return allocUnsafe(size);
      };
      Buffer3.allocUnsafeSlow = function(size) {
        return allocUnsafe(size);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer3.isEncoding(encoding)) {
          throw new TypeError("Unknown encoding: " + encoding);
        }
        const length = byteLength(string, encoding) | 0;
        let buf = createBuffer(length);
        const actual = buf.write(string, encoding);
        if (actual !== length) {
          buf = buf.slice(0, actual);
        }
        return buf;
      }
      function fromArrayLike(array) {
        const length = array.length < 0 ? 0 : checked(array.length) | 0;
        const buf = createBuffer(length);
        for (let i = 0; i < length; i += 1) {
          buf[i] = array[i] & 255;
        }
        return buf;
      }
      function fromArrayView(arrayView) {
        if (isInstance(arrayView, Uint8Array)) {
          const copy = new Uint8Array(arrayView);
          return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
        }
        return fromArrayLike(arrayView);
      }
      function fromArrayBuffer(array, byteOffset, length) {
        if (byteOffset < 0 || array.byteLength < byteOffset) {
          throw new RangeError('"offset" is outside of buffer bounds');
        }
        if (array.byteLength < byteOffset + (length || 0)) {
          throw new RangeError('"length" is outside of buffer bounds');
        }
        let buf;
        if (byteOffset === void 0 && length === void 0) {
          buf = new Uint8Array(array);
        } else if (length === void 0) {
          buf = new Uint8Array(array, byteOffset);
        } else {
          buf = new Uint8Array(array, byteOffset, length);
        }
        Object.setPrototypeOf(buf, Buffer3.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer3.isBuffer(obj)) {
          const len = checked(obj.length) | 0;
          const buf = createBuffer(len);
          if (buf.length === 0) {
            return buf;
          }
          obj.copy(buf, 0, 0, len);
          return buf;
        }
        if (obj.length !== void 0) {
          if (typeof obj.length !== "number" || numberIsNaN(obj.length)) {
            return createBuffer(0);
          }
          return fromArrayLike(obj);
        }
        if (obj.type === "Buffer" && Array.isArray(obj.data)) {
          return fromArrayLike(obj.data);
        }
      }
      function checked(length) {
        if (length >= K_MAX_LENGTH) {
          throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
        }
        return length | 0;
      }
      function SlowBuffer(length) {
        if (+length != length) {
          length = 0;
        }
        return Buffer3.alloc(+length);
      }
      Buffer3.isBuffer = function isBuffer(b) {
        return b != null && b._isBuffer === true && b !== Buffer3.prototype;
      };
      Buffer3.compare = function compare(a, b) {
        if (isInstance(a, Uint8Array)) a = Buffer3.from(a, a.offset, a.byteLength);
        if (isInstance(b, Uint8Array)) b = Buffer3.from(b, b.offset, b.byteLength);
        if (!Buffer3.isBuffer(a) || !Buffer3.isBuffer(b)) {
          throw new TypeError(
            'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
          );
        }
        if (a === b) return 0;
        let x = a.length;
        let y = b.length;
        for (let i = 0, len = Math.min(x, y); i < len; ++i) {
          if (a[i] !== b[i]) {
            x = a[i];
            y = b[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      Buffer3.isEncoding = function isEncoding(encoding) {
        switch (String(encoding).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      Buffer3.concat = function concat(list, length) {
        if (!Array.isArray(list)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list.length === 0) {
          return Buffer3.alloc(0);
        }
        let i;
        if (length === void 0) {
          length = 0;
          for (i = 0; i < list.length; ++i) {
            length += list[i].length;
          }
        }
        const buffer = Buffer3.allocUnsafe(length);
        let pos = 0;
        for (i = 0; i < list.length; ++i) {
          let buf = list[i];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer.length) {
              if (!Buffer3.isBuffer(buf)) buf = Buffer3.from(buf);
              buf.copy(buffer, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer,
                buf,
                pos
              );
            }
          } else if (!Buffer3.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer, pos);
          }
          pos += buf.length;
        }
        return buffer;
      };
      function byteLength(string, encoding) {
        if (Buffer3.isBuffer(string)) {
          return string.length;
        }
        if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
          return string.byteLength;
        }
        if (typeof string !== "string") {
          throw new TypeError(
            'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
          );
        }
        const len = string.length;
        const mustMatch = arguments.length > 2 && arguments[2] === true;
        if (!mustMatch && len === 0) return 0;
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "ascii":
            case "latin1":
            case "binary":
              return len;
            case "utf8":
            case "utf-8":
              return utf8ToBytes(string).length;
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return len * 2;
            case "hex":
              return len >>> 1;
            case "base64":
              return base64ToBytes(string).length;
            default:
              if (loweredCase) {
                return mustMatch ? -1 : utf8ToBytes(string).length;
              }
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer3.byteLength = byteLength;
      function slowToString(encoding, start, end) {
        let loweredCase = false;
        if (start === void 0 || start < 0) {
          start = 0;
        }
        if (start > this.length) {
          return "";
        }
        if (end === void 0 || end > this.length) {
          end = this.length;
        }
        if (end <= 0) {
          return "";
        }
        end >>>= 0;
        start >>>= 0;
        if (end <= start) {
          return "";
        }
        if (!encoding) encoding = "utf8";
        while (true) {
          switch (encoding) {
            case "hex":
              return hexSlice(this, start, end);
            case "utf8":
            case "utf-8":
              return utf8Slice(this, start, end);
            case "ascii":
              return asciiSlice(this, start, end);
            case "latin1":
            case "binary":
              return latin1Slice(this, start, end);
            case "base64":
              return base64Slice(this, start, end);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return utf16leSlice(this, start, end);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = (encoding + "").toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer3.prototype._isBuffer = true;
      function swap(b, n, m) {
        const i = b[n];
        b[n] = b[m];
        b[m] = i;
      }
      Buffer3.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i = 0; i < len; i += 2) {
          swap(this, i, i + 1);
        }
        return this;
      };
      Buffer3.prototype.swap32 = function swap32() {
        const len = this.length;
        if (len % 4 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 32-bits");
        }
        for (let i = 0; i < len; i += 4) {
          swap(this, i, i + 3);
          swap(this, i + 1, i + 2);
        }
        return this;
      };
      Buffer3.prototype.swap64 = function swap64() {
        const len = this.length;
        if (len % 8 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 64-bits");
        }
        for (let i = 0; i < len; i += 8) {
          swap(this, i, i + 7);
          swap(this, i + 1, i + 6);
          swap(this, i + 2, i + 5);
          swap(this, i + 3, i + 4);
        }
        return this;
      };
      Buffer3.prototype.toString = function toString() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer3.prototype.toLocaleString = Buffer3.prototype.toString;
      Buffer3.prototype.equals = function equals(b) {
        if (!Buffer3.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
        if (this === b) return true;
        return Buffer3.compare(this, b) === 0;
      };
      Buffer3.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer3.prototype[customInspectSymbol] = Buffer3.prototype.inspect;
      }
      Buffer3.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer3.from(target, target.offset, target.byteLength);
        }
        if (!Buffer3.isBuffer(target)) {
          throw new TypeError(
            'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
          );
        }
        if (start === void 0) {
          start = 0;
        }
        if (end === void 0) {
          end = target ? target.length : 0;
        }
        if (thisStart === void 0) {
          thisStart = 0;
        }
        if (thisEnd === void 0) {
          thisEnd = this.length;
        }
        if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
          throw new RangeError("out of range index");
        }
        if (thisStart >= thisEnd && start >= end) {
          return 0;
        }
        if (thisStart >= thisEnd) {
          return -1;
        }
        if (start >= end) {
          return 1;
        }
        start >>>= 0;
        end >>>= 0;
        thisStart >>>= 0;
        thisEnd >>>= 0;
        if (this === target) return 0;
        let x = thisEnd - thisStart;
        let y = end - start;
        const len = Math.min(x, y);
        const thisCopy = this.slice(thisStart, thisEnd);
        const targetCopy = target.slice(start, end);
        for (let i = 0; i < len; ++i) {
          if (thisCopy[i] !== targetCopy[i]) {
            x = thisCopy[i];
            y = targetCopy[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
        if (buffer.length === 0) return -1;
        if (typeof byteOffset === "string") {
          encoding = byteOffset;
          byteOffset = 0;
        } else if (byteOffset > 2147483647) {
          byteOffset = 2147483647;
        } else if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
        byteOffset = +byteOffset;
        if (numberIsNaN(byteOffset)) {
          byteOffset = dir ? 0 : buffer.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer.length + byteOffset;
        if (byteOffset >= buffer.length) {
          if (dir) return -1;
          else byteOffset = buffer.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer3.from(val, encoding);
        }
        if (Buffer3.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
        }
        throw new TypeError("val must be string, number or Buffer");
      }
      function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
        let indexSize = 1;
        let arrLength = arr.length;
        let valLength = val.length;
        if (encoding !== void 0) {
          encoding = String(encoding).toLowerCase();
          if (encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le") {
            if (arr.length < 2 || val.length < 2) {
              return -1;
            }
            indexSize = 2;
            arrLength /= 2;
            valLength /= 2;
            byteOffset /= 2;
          }
        }
        function read(buf, i2) {
          if (indexSize === 1) {
            return buf[i2];
          } else {
            return buf.readUInt16BE(i2 * indexSize);
          }
        }
        let i;
        if (dir) {
          let foundIndex = -1;
          for (i = byteOffset; i < arrLength; i++) {
            if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
              if (foundIndex === -1) foundIndex = i;
              if (i - foundIndex + 1 === valLength) return foundIndex * indexSize;
            } else {
              if (foundIndex !== -1) i -= i - foundIndex;
              foundIndex = -1;
            }
          }
        } else {
          if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
          for (i = byteOffset; i >= 0; i--) {
            let found = true;
            for (let j = 0; j < valLength; j++) {
              if (read(arr, i + j) !== read(val, j)) {
                found = false;
                break;
              }
            }
            if (found) return i;
          }
        }
        return -1;
      }
      Buffer3.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer3.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer3.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
      };
      function hexWrite(buf, string, offset, length) {
        offset = Number(offset) || 0;
        const remaining = buf.length - offset;
        if (!length) {
          length = remaining;
        } else {
          length = Number(length);
          if (length > remaining) {
            length = remaining;
          }
        }
        const strLen = string.length;
        if (length > strLen / 2) {
          length = strLen / 2;
        }
        let i;
        for (i = 0; i < length; ++i) {
          const parsed = parseInt(string.substr(i * 2, 2), 16);
          if (numberIsNaN(parsed)) return i;
          buf[offset + i] = parsed;
        }
        return i;
      }
      function utf8Write(buf, string, offset, length) {
        return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
      }
      function asciiWrite(buf, string, offset, length) {
        return blitBuffer(asciiToBytes(string), buf, offset, length);
      }
      function base64Write(buf, string, offset, length) {
        return blitBuffer(base64ToBytes(string), buf, offset, length);
      }
      function ucs2Write(buf, string, offset, length) {
        return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
      }
      Buffer3.prototype.write = function write(string, offset, length, encoding) {
        if (offset === void 0) {
          encoding = "utf8";
          length = this.length;
          offset = 0;
        } else if (length === void 0 && typeof offset === "string") {
          encoding = offset;
          length = this.length;
          offset = 0;
        } else if (isFinite(offset)) {
          offset = offset >>> 0;
          if (isFinite(length)) {
            length = length >>> 0;
            if (encoding === void 0) encoding = "utf8";
          } else {
            encoding = length;
            length = void 0;
          }
        } else {
          throw new Error(
            "Buffer.write(string, encoding, offset[, length]) is no longer supported"
          );
        }
        const remaining = this.length - offset;
        if (length === void 0 || length > remaining) length = remaining;
        if (string.length > 0 && (length < 0 || offset < 0) || offset > this.length) {
          throw new RangeError("Attempt to write outside buffer bounds");
        }
        if (!encoding) encoding = "utf8";
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "hex":
              return hexWrite(this, string, offset, length);
            case "utf8":
            case "utf-8":
              return utf8Write(this, string, offset, length);
            case "ascii":
            case "latin1":
            case "binary":
              return asciiWrite(this, string, offset, length);
            case "base64":
              return base64Write(this, string, offset, length);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return ucs2Write(this, string, offset, length);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      };
      Buffer3.prototype.toJSON = function toJSON() {
        return {
          type: "Buffer",
          data: Array.prototype.slice.call(this._arr || this, 0)
        };
      };
      function base64Slice(buf, start, end) {
        if (start === 0 && end === buf.length) {
          return base64.fromByteArray(buf);
        } else {
          return base64.fromByteArray(buf.slice(start, end));
        }
      }
      function utf8Slice(buf, start, end) {
        end = Math.min(buf.length, end);
        const res = [];
        let i = start;
        while (i < end) {
          const firstByte = buf[i];
          let codePoint = null;
          let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
          if (i + bytesPerSequence <= end) {
            let secondByte, thirdByte, fourthByte, tempCodePoint;
            switch (bytesPerSequence) {
              case 1:
                if (firstByte < 128) {
                  codePoint = firstByte;
                }
                break;
              case 2:
                secondByte = buf[i + 1];
                if ((secondByte & 192) === 128) {
                  tempCodePoint = (firstByte & 31) << 6 | secondByte & 63;
                  if (tempCodePoint > 127) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 3:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63;
                  if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 4:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                fourthByte = buf[i + 3];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63;
                  if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                    codePoint = tempCodePoint;
                  }
                }
            }
          }
          if (codePoint === null) {
            codePoint = 65533;
            bytesPerSequence = 1;
          } else if (codePoint > 65535) {
            codePoint -= 65536;
            res.push(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          res.push(codePoint);
          i += bytesPerSequence;
        }
        return decodeCodePointsArray(res);
      }
      var MAX_ARGUMENTS_LENGTH = 4096;
      function decodeCodePointsArray(codePoints) {
        const len = codePoints.length;
        if (len <= MAX_ARGUMENTS_LENGTH) {
          return String.fromCharCode.apply(String, codePoints);
        }
        let res = "";
        let i = 0;
        while (i < len) {
          res += String.fromCharCode.apply(
            String,
            codePoints.slice(i, i += MAX_ARGUMENTS_LENGTH)
          );
        }
        return res;
      }
      function asciiSlice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i] & 127);
        }
        return ret;
      }
      function latin1Slice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i]);
        }
        return ret;
      }
      function hexSlice(buf, start, end) {
        const len = buf.length;
        if (!start || start < 0) start = 0;
        if (!end || end < 0 || end > len) end = len;
        let out = "";
        for (let i = start; i < end; ++i) {
          out += hexSliceLookupTable[buf[i]];
        }
        return out;
      }
      function utf16leSlice(buf, start, end) {
        const bytes = buf.slice(start, end);
        let res = "";
        for (let i = 0; i < bytes.length - 1; i += 2) {
          res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
        }
        return res;
      }
      Buffer3.prototype.slice = function slice(start, end) {
        const len = this.length;
        start = ~~start;
        end = end === void 0 ? len : ~~end;
        if (start < 0) {
          start += len;
          if (start < 0) start = 0;
        } else if (start > len) {
          start = len;
        }
        if (end < 0) {
          end += len;
          if (end < 0) end = 0;
        } else if (end > len) {
          end = len;
        }
        if (end < start) end = start;
        const newBuf = this.subarray(start, end);
        Object.setPrototypeOf(newBuf, Buffer3.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer3.prototype.readUintLE = Buffer3.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        return val;
      };
      Buffer3.prototype.readUintBE = Buffer3.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          checkOffset(offset, byteLength2, this.length);
        }
        let val = this[offset + --byteLength2];
        let mul = 1;
        while (byteLength2 > 0 && (mul *= 256)) {
          val += this[offset + --byteLength2] * mul;
        }
        return val;
      };
      Buffer3.prototype.readUint8 = Buffer3.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer3.prototype.readUint16LE = Buffer3.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer3.prototype.readUint16BE = Buffer3.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer3.prototype.readUint32LE = Buffer3.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer3.prototype.readUint32BE = Buffer3.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer3.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const lo = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
        const hi = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
        return BigInt(lo) + (BigInt(hi) << BigInt(32));
      });
      Buffer3.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const hi = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        const lo = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
        return (BigInt(hi) << BigInt(32)) + BigInt(lo);
      });
      Buffer3.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer3.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let i = byteLength2;
        let mul = 1;
        let val = this[offset + --i];
        while (i > 0 && (mul *= 256)) {
          val += this[offset + --i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer3.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer3.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer3.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer3.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer3.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer3.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
        return (BigInt(val) << BigInt(32)) + BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24);
      });
      Buffer3.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = (first << 24) + // Overflow
        this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        return (BigInt(val) << BigInt(32)) + BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last);
      });
      Buffer3.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer3.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer3.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer3.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer3.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer3.prototype.writeUintLE = Buffer3.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let mul = 1;
        let i = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeUintBE = Buffer3.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeUint8 = Buffer3.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer3.prototype.writeUint16LE = Buffer3.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer3.prototype.writeUint16BE = Buffer3.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer3.prototype.writeUint32LE = Buffer3.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer3.prototype.writeUint32BE = Buffer3.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      function wrtBigUInt64LE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        return offset;
      }
      function wrtBigUInt64BE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset + 7] = lo;
        lo = lo >> 8;
        buf[offset + 6] = lo;
        lo = lo >> 8;
        buf[offset + 5] = lo;
        lo = lo >> 8;
        buf[offset + 4] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset + 3] = hi;
        hi = hi >> 8;
        buf[offset + 2] = hi;
        hi = hi >> 8;
        buf[offset + 1] = hi;
        hi = hi >> 8;
        buf[offset] = hi;
        return offset + 8;
      }
      Buffer3.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer3.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer3.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = 0;
        let mul = 1;
        let sub = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i - 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        let sub = 0;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i + 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer3.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer3.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer3.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer3.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        if (value < 0) value = 4294967295 + value + 1;
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      Buffer3.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer3.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function checkIEEE754(buf, value, offset, ext, max, min) {
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
        if (offset < 0) throw new RangeError("Index out of range");
      }
      function writeFloat(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
        }
        ieee754.write(buf, value, offset, littleEndian, 23, 4);
        return offset + 4;
      }
      Buffer3.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer3.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
        return writeFloat(this, value, offset, false, noAssert);
      };
      function writeDouble(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
        }
        ieee754.write(buf, value, offset, littleEndian, 52, 8);
        return offset + 8;
      }
      Buffer3.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer3.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer3.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer3.isBuffer(target)) throw new TypeError("argument should be a Buffer");
        if (!start) start = 0;
        if (!end && end !== 0) end = this.length;
        if (targetStart >= target.length) targetStart = target.length;
        if (!targetStart) targetStart = 0;
        if (end > 0 && end < start) end = start;
        if (end === start) return 0;
        if (target.length === 0 || this.length === 0) return 0;
        if (targetStart < 0) {
          throw new RangeError("targetStart out of bounds");
        }
        if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
        if (end < 0) throw new RangeError("sourceEnd out of bounds");
        if (end > this.length) end = this.length;
        if (target.length - targetStart < end - start) {
          end = target.length - targetStart + start;
        }
        const len = end - start;
        if (this === target && typeof Uint8Array.prototype.copyWithin === "function") {
          this.copyWithin(targetStart, start, end);
        } else {
          Uint8Array.prototype.set.call(
            target,
            this.subarray(start, end),
            targetStart
          );
        }
        return len;
      };
      Buffer3.prototype.fill = function fill(val, start, end, encoding) {
        if (typeof val === "string") {
          if (typeof start === "string") {
            encoding = start;
            start = 0;
            end = this.length;
          } else if (typeof end === "string") {
            encoding = end;
            end = this.length;
          }
          if (encoding !== void 0 && typeof encoding !== "string") {
            throw new TypeError("encoding must be a string");
          }
          if (typeof encoding === "string" && !Buffer3.isEncoding(encoding)) {
            throw new TypeError("Unknown encoding: " + encoding);
          }
          if (val.length === 1) {
            const code = val.charCodeAt(0);
            if (encoding === "utf8" && code < 128 || encoding === "latin1") {
              val = code;
            }
          }
        } else if (typeof val === "number") {
          val = val & 255;
        } else if (typeof val === "boolean") {
          val = Number(val);
        }
        if (start < 0 || this.length < start || this.length < end) {
          throw new RangeError("Out of range index");
        }
        if (end <= start) {
          return this;
        }
        start = start >>> 0;
        end = end === void 0 ? this.length : end >>> 0;
        if (!val) val = 0;
        let i;
        if (typeof val === "number") {
          for (i = start; i < end; ++i) {
            this[i] = val;
          }
        } else {
          const bytes = Buffer3.isBuffer(val) ? val : Buffer3.from(val, encoding);
          const len = bytes.length;
          if (len === 0) {
            throw new TypeError('The value "' + val + '" is invalid for argument "value"');
          }
          for (i = 0; i < end - start; ++i) {
            this[i + start] = bytes[i % len];
          }
        }
        return this;
      };
      var errors = {};
      function E(sym, getMessage, Base) {
        errors[sym] = class NodeError extends Base {
          constructor() {
            super();
            Object.defineProperty(this, "message", {
              value: getMessage.apply(this, arguments),
              writable: true,
              configurable: true
            });
            this.name = `${this.name} [${sym}]`;
            this.stack;
            delete this.name;
          }
          get code() {
            return sym;
          }
          set code(value) {
            Object.defineProperty(this, "code", {
              configurable: true,
              enumerable: true,
              value,
              writable: true
            });
          }
          toString() {
            return `${this.name} [${sym}]: ${this.message}`;
          }
        };
      }
      E(
        "ERR_BUFFER_OUT_OF_BOUNDS",
        function(name) {
          if (name) {
            return `${name} is outside of buffer bounds`;
          }
          return "Attempt to access memory outside buffer bounds";
        },
        RangeError
      );
      E(
        "ERR_INVALID_ARG_TYPE",
        function(name, actual) {
          return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
        },
        TypeError
      );
      E(
        "ERR_OUT_OF_RANGE",
        function(str, range, input) {
          let msg = `The value of "${str}" is out of range.`;
          let received = input;
          if (Number.isInteger(input) && Math.abs(input) > 2 ** 32) {
            received = addNumericalSeparator(String(input));
          } else if (typeof input === "bigint") {
            received = String(input);
            if (input > BigInt(2) ** BigInt(32) || input < -(BigInt(2) ** BigInt(32))) {
              received = addNumericalSeparator(received);
            }
            received += "n";
          }
          msg += ` It must be ${range}. Received ${received}`;
          return msg;
        },
        RangeError
      );
      function addNumericalSeparator(val) {
        let res = "";
        let i = val.length;
        const start = val[0] === "-" ? 1 : 0;
        for (; i >= start + 4; i -= 3) {
          res = `_${val.slice(i - 3, i)}${res}`;
        }
        return `${val.slice(0, i)}${res}`;
      }
      function checkBounds(buf, offset, byteLength2) {
        validateNumber(offset, "offset");
        if (buf[offset] === void 0 || buf[offset + byteLength2] === void 0) {
          boundsError(offset, buf.length - (byteLength2 + 1));
        }
      }
      function checkIntBI(value, min, max, buf, offset, byteLength2) {
        if (value > max || value < min) {
          const n = typeof min === "bigint" ? "n" : "";
          let range;
          if (byteLength2 > 3) {
            if (min === 0 || min === BigInt(0)) {
              range = `>= 0${n} and < 2${n} ** ${(byteLength2 + 1) * 8}${n}`;
            } else {
              range = `>= -(2${n} ** ${(byteLength2 + 1) * 8 - 1}${n}) and < 2 ** ${(byteLength2 + 1) * 8 - 1}${n}`;
            }
          } else {
            range = `>= ${min}${n} and <= ${max}${n}`;
          }
          throw new errors.ERR_OUT_OF_RANGE("value", range, value);
        }
        checkBounds(buf, offset, byteLength2);
      }
      function validateNumber(value, name) {
        if (typeof value !== "number") {
          throw new errors.ERR_INVALID_ARG_TYPE(name, "number", value);
        }
      }
      function boundsError(value, length, type) {
        if (Math.floor(value) !== value) {
          validateNumber(value, type);
          throw new errors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value);
        }
        if (length < 0) {
          throw new errors.ERR_BUFFER_OUT_OF_BOUNDS();
        }
        throw new errors.ERR_OUT_OF_RANGE(
          type || "offset",
          `>= ${type ? 1 : 0} and <= ${length}`,
          value
        );
      }
      var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
      function base64clean(str) {
        str = str.split("=")[0];
        str = str.trim().replace(INVALID_BASE64_RE, "");
        if (str.length < 2) return "";
        while (str.length % 4 !== 0) {
          str = str + "=";
        }
        return str;
      }
      function utf8ToBytes(string, units) {
        units = units || Infinity;
        let codePoint;
        const length = string.length;
        let leadSurrogate = null;
        const bytes = [];
        for (let i = 0; i < length; ++i) {
          codePoint = string.charCodeAt(i);
          if (codePoint > 55295 && codePoint < 57344) {
            if (!leadSurrogate) {
              if (codePoint > 56319) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              } else if (i + 1 === length) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              }
              leadSurrogate = codePoint;
              continue;
            }
            if (codePoint < 56320) {
              if ((units -= 3) > -1) bytes.push(239, 191, 189);
              leadSurrogate = codePoint;
              continue;
            }
            codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
          } else if (leadSurrogate) {
            if ((units -= 3) > -1) bytes.push(239, 191, 189);
          }
          leadSurrogate = null;
          if (codePoint < 128) {
            if ((units -= 1) < 0) break;
            bytes.push(codePoint);
          } else if (codePoint < 2048) {
            if ((units -= 2) < 0) break;
            bytes.push(
              codePoint >> 6 | 192,
              codePoint & 63 | 128
            );
          } else if (codePoint < 65536) {
            if ((units -= 3) < 0) break;
            bytes.push(
              codePoint >> 12 | 224,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else if (codePoint < 1114112) {
            if ((units -= 4) < 0) break;
            bytes.push(
              codePoint >> 18 | 240,
              codePoint >> 12 & 63 | 128,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else {
            throw new Error("Invalid code point");
          }
        }
        return bytes;
      }
      function asciiToBytes(str) {
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          byteArray.push(str.charCodeAt(i) & 255);
        }
        return byteArray;
      }
      function utf16leToBytes(str, units) {
        let c, hi, lo;
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          if ((units -= 2) < 0) break;
          c = str.charCodeAt(i);
          hi = c >> 8;
          lo = c % 256;
          byteArray.push(lo);
          byteArray.push(hi);
        }
        return byteArray;
      }
      function base64ToBytes(str) {
        return base64.toByteArray(base64clean(str));
      }
      function blitBuffer(src, dst, offset, length) {
        let i;
        for (i = 0; i < length; ++i) {
          if (i + offset >= dst.length || i >= src.length) break;
          dst[i + offset] = src[i];
        }
        return i;
      }
      function isInstance(obj, type) {
        return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
      }
      function numberIsNaN(obj) {
        return obj !== obj;
      }
      var hexSliceLookupTable = function() {
        const alphabet = "0123456789abcdef";
        const table = new Array(256);
        for (let i = 0; i < 16; ++i) {
          const i16 = i * 16;
          for (let j = 0; j < 16; ++j) {
            table[i16 + j] = alphabet[i] + alphabet[j];
          }
        }
        return table;
      }();
      function defineBigIntMethod(fn) {
        return typeof BigInt === "undefined" ? BufferBigIntNotDefined : fn;
      }
      function BufferBigIntNotDefined() {
        throw new Error("BigInt not supported");
      }
    }
  });

  // bridge/native-fetch.js
  var require_native_fetch = __commonJS({
    "bridge/native-fetch.js"(exports, module) {
      var { Buffer: Buffer3 } = require_buffer();
      var origFetch = globalThis.fetch.bind(globalThis);
      var NHeaders = class {
        constructor(o = {}) {
          this.m = {};
          for (const k of Object.keys(o)) this.m[k.toLowerCase()] = String(o[k]);
        }
        get(k) {
          const v = this.m[String(k).toLowerCase()];
          return v === void 0 ? null : v;
        }
        has(k) {
          return String(k).toLowerCase() in this.m;
        }
        forEach(cb) {
          for (const k of Object.keys(this.m)) cb(this.m[k], k, this);
        }
        getSetCookie() {
          const v = this.m["set-cookie"];
          return v ? [v] : [];
        }
      };
      var b64ToBytes = (s) => {
        if (!s) return new Uint8Array(0);
        const bin = atob(s);
        const u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        return u;
      };
      var NResponse = class _NResponse {
        constructor(status, headers, bytes, url) {
          this.status = status;
          this.headers = new NHeaders(headers);
          this._b = bytes;
          this.url = url;
          this.ok = status >= 200 && status < 300;
          this.statusText = "";
          this.redirected = false;
        }
        async arrayBuffer() {
          return this._b.buffer.slice(this._b.byteOffset, this._b.byteOffset + this._b.byteLength);
        }
        async text() {
          return new TextDecoder("utf-8").decode(this._b);
        }
        async json() {
          return JSON.parse(await this.text());
        }
        async blob() {
          return new Blob([this._b], { type: this.headers.get("content-type") || "" });
        }
        clone() {
          return new _NResponse(this.status, this.headers.m, this._b, this.url);
        }
      };
      async function nativeFetch2(input, init = {}) {
        const url = typeof input === "string" ? input : input && input.url || String(input);
        const C = window.Capacitor, native = !!(C && C.isNativePlatform && C.isNativePlatform());
        const Http = native && C.Plugins && C.Plugins.CapacitorHttp;
        if (!/^https?:\/\//i.test(url) || !Http || url.startsWith(location.origin)) return origFetch(input, init);
        const sig = init.signal;
        if (sig && sig.aborted) throw new DOMException("Aborted", "AbortError");
        const method = String(init.method || "GET").toUpperCase();
        const headers = {};
        const h = init.headers;
        if (h) {
          if (typeof h.forEach === "function" && !Array.isArray(h)) h.forEach((v, k) => {
            headers[k] = v;
          });
          else Object.assign(headers, h);
        }
        const ctKey = Object.keys(headers).find((k) => k.toLowerCase() === "content-type");
        let data;
        const b = init.body;
        if (b != null) {
          let s = b instanceof URLSearchParams ? b.toString() : typeof b === "string" ? b : String(b);
          if (b instanceof URLSearchParams && !ctKey) headers["Content-Type"] = "application/x-www-form-urlencoded;charset=UTF-8";
          const ct = String(headers[Object.keys(headers).find((k) => k.toLowerCase() === "content-type")] || "");
          if (/x-www-form-urlencoded/i.test(ct)) data = Object.fromEntries(new URLSearchParams(s));
          else if (/json/i.test(ct)) {
            try {
              data = JSON.parse(s);
            } catch {
              data = s;
            }
          } else data = s;
        }
        const req = Http.request({ url, method, headers, data, responseType: "arraybuffer", connectTimeout: 15e3, readTimeout: 3e4, disableRedirects: init.redirect === "manual" });
        const racers = [req];
        if (sig) racers.push(new Promise((_r, rj) => sig.addEventListener("abort", () => rj(new DOMException("Aborted", "AbortError")), { once: true })));
        const r = await Promise.race(racers);
        const bytes = typeof r.data === "string" ? b64ToBytes(r.data) : new TextEncoder().encode(r.data == null ? "" : JSON.stringify(r.data));
        return new NResponse(r.status, r.headers || {}, bytes, r.url || url);
      }
      module.exports = { nativeFetch: nativeFetch2 };
    }
  });

  // bridge/electron-mock.js
  var require_electron_mock = __commonJS({
    "bridge/electron-mock.js"(exports, module) {
      var handlers = /* @__PURE__ */ new Map();
      var listeners = /* @__PURE__ */ new Map();
      var emit = (ch, ...a) => (listeners.get(ch) || []).slice().forEach((cb) => {
        try {
          cb({}, ...a);
        } catch (e) {
          console.error(e);
        }
      });
      var sender = { send: emit };
      var noop = () => {
      };
      var ipcMain = { handle(ch, fn) {
        handlers.set(ch, fn);
      }, on: noop, removeHandler(ch) {
        handlers.delete(ch);
      } };
      var ipcRenderer = {
        invoke(ch, ...a) {
          const fn = handlers.get(ch);
          if (!fn) return Promise.reject(new Error("no handler: " + ch));
          return Promise.resolve().then(() => fn({ sender }, ...a));
        },
        on(ch, cb) {
          if (!listeners.has(ch)) listeners.set(ch, []);
          listeners.get(ch).push(cb);
        },
        send: noop
      };
      var contextBridge = { exposeInMainWorld(name, api) {
        window[name] = api;
      } };
      var fakeWin = { minimize: noop, maximize: noop, unmaximize: noop, isMaximized: () => false, close: noop, show: noop, focus: noop, restore: noop, isMinimized: () => false, setFullScreen: noop, webContents: { send: emit, setZoomFactor: noop, on: noop } };
      var BrowserWindow = class {
        constructor() {
          throw new Error("BrowserWindow \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0639\u0644\u0649 \u0623\u0646\u062F\u0631\u0648\u064A\u062F");
        }
        static getAllWindows() {
          return [];
        }
        static fromWebContents() {
          return fakeWin;
        }
      };
      var Notification = class {
        static isSupported() {
          return false;
        }
        constructor() {
        }
        on() {
        }
        show() {
        }
      };
      var Tray = class {
        constructor() {
        }
        setToolTip() {
        }
        setContextMenu() {
        }
        on() {
        }
        destroy() {
        }
      };
      var app = {
        getPath: (n) => "/data/" + n,
        setPath: noop,
        getVersion: () => true ? "1.2.5" : "1.0.0",
        commandLine: { appendSwitch: noop },
        requestSingleInstanceLock: () => true,
        on: noop,
        quit: noop,
        setAppUserModelId: noop,
        setLoginItemSettings: noop,
        whenReady: () => new Promise(() => {
        })
        // ما كنفتحوش نافذة: الواجهة هي نفسها الصفحة
      };
      var shell = {
        openExternal(url) {
          const B = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
          return B ? B.open({ url }) : window.open(url, "_blank");
        },
        openPath: async () => ""
      };
      var safeStorage = { isEncryptionAvailable: () => false };
      var protocol = { handle: noop, registerSchemesAsPrivileged: noop };
      var Menu = { buildFromTemplate: () => ({}) };
      var nativeImage = { createFromPath: () => ({ resize: () => ({}) }) };
      var session = { defaultSession: { webRequest: { onBeforeSendHeaders: noop, onHeadersReceived: noop } } };
      module.exports = { app, BrowserWindow, ipcMain, ipcRenderer, contextBridge, shell, Notification, Tray, Menu, nativeImage, safeStorage, protocol, session, __handlers: handlers, __emit: emit };
    }
  });

  // node_modules/path-browserify/index.js
  var require_path_browserify = __commonJS({
    "node_modules/path-browserify/index.js"(exports, module) {
      "use strict";
      function assertPath(path) {
        if (typeof path !== "string") {
          throw new TypeError("Path must be a string. Received " + JSON.stringify(path));
        }
      }
      function normalizeStringPosix(path, allowAboveRoot) {
        var res = "";
        var lastSegmentLength = 0;
        var lastSlash = -1;
        var dots = 0;
        var code;
        for (var i = 0; i <= path.length; ++i) {
          if (i < path.length)
            code = path.charCodeAt(i);
          else if (code === 47)
            break;
          else
            code = 47;
          if (code === 47) {
            if (lastSlash === i - 1 || dots === 1) {
            } else if (lastSlash !== i - 1 && dots === 2) {
              if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
                if (res.length > 2) {
                  var lastSlashIndex = res.lastIndexOf("/");
                  if (lastSlashIndex !== res.length - 1) {
                    if (lastSlashIndex === -1) {
                      res = "";
                      lastSegmentLength = 0;
                    } else {
                      res = res.slice(0, lastSlashIndex);
                      lastSegmentLength = res.length - 1 - res.lastIndexOf("/");
                    }
                    lastSlash = i;
                    dots = 0;
                    continue;
                  }
                } else if (res.length === 2 || res.length === 1) {
                  res = "";
                  lastSegmentLength = 0;
                  lastSlash = i;
                  dots = 0;
                  continue;
                }
              }
              if (allowAboveRoot) {
                if (res.length > 0)
                  res += "/..";
                else
                  res = "..";
                lastSegmentLength = 2;
              }
            } else {
              if (res.length > 0)
                res += "/" + path.slice(lastSlash + 1, i);
              else
                res = path.slice(lastSlash + 1, i);
              lastSegmentLength = i - lastSlash - 1;
            }
            lastSlash = i;
            dots = 0;
          } else if (code === 46 && dots !== -1) {
            ++dots;
          } else {
            dots = -1;
          }
        }
        return res;
      }
      function _format(sep, pathObject) {
        var dir = pathObject.dir || pathObject.root;
        var base = pathObject.base || (pathObject.name || "") + (pathObject.ext || "");
        if (!dir) {
          return base;
        }
        if (dir === pathObject.root) {
          return dir + base;
        }
        return dir + sep + base;
      }
      var posix = {
        // path.resolve([from ...], to)
        resolve: function resolve() {
          var resolvedPath = "";
          var resolvedAbsolute = false;
          var cwd;
          for (var i = arguments.length - 1; i >= -1 && !resolvedAbsolute; i--) {
            var path;
            if (i >= 0)
              path = arguments[i];
            else {
              if (cwd === void 0)
                cwd = process.cwd();
              path = cwd;
            }
            assertPath(path);
            if (path.length === 0) {
              continue;
            }
            resolvedPath = path + "/" + resolvedPath;
            resolvedAbsolute = path.charCodeAt(0) === 47;
          }
          resolvedPath = normalizeStringPosix(resolvedPath, !resolvedAbsolute);
          if (resolvedAbsolute) {
            if (resolvedPath.length > 0)
              return "/" + resolvedPath;
            else
              return "/";
          } else if (resolvedPath.length > 0) {
            return resolvedPath;
          } else {
            return ".";
          }
        },
        normalize: function normalize(path) {
          assertPath(path);
          if (path.length === 0) return ".";
          var isAbsolute = path.charCodeAt(0) === 47;
          var trailingSeparator = path.charCodeAt(path.length - 1) === 47;
          path = normalizeStringPosix(path, !isAbsolute);
          if (path.length === 0 && !isAbsolute) path = ".";
          if (path.length > 0 && trailingSeparator) path += "/";
          if (isAbsolute) return "/" + path;
          return path;
        },
        isAbsolute: function isAbsolute(path) {
          assertPath(path);
          return path.length > 0 && path.charCodeAt(0) === 47;
        },
        join: function join() {
          if (arguments.length === 0)
            return ".";
          var joined;
          for (var i = 0; i < arguments.length; ++i) {
            var arg = arguments[i];
            assertPath(arg);
            if (arg.length > 0) {
              if (joined === void 0)
                joined = arg;
              else
                joined += "/" + arg;
            }
          }
          if (joined === void 0)
            return ".";
          return posix.normalize(joined);
        },
        relative: function relative(from, to) {
          assertPath(from);
          assertPath(to);
          if (from === to) return "";
          from = posix.resolve(from);
          to = posix.resolve(to);
          if (from === to) return "";
          var fromStart = 1;
          for (; fromStart < from.length; ++fromStart) {
            if (from.charCodeAt(fromStart) !== 47)
              break;
          }
          var fromEnd = from.length;
          var fromLen = fromEnd - fromStart;
          var toStart = 1;
          for (; toStart < to.length; ++toStart) {
            if (to.charCodeAt(toStart) !== 47)
              break;
          }
          var toEnd = to.length;
          var toLen = toEnd - toStart;
          var length = fromLen < toLen ? fromLen : toLen;
          var lastCommonSep = -1;
          var i = 0;
          for (; i <= length; ++i) {
            if (i === length) {
              if (toLen > length) {
                if (to.charCodeAt(toStart + i) === 47) {
                  return to.slice(toStart + i + 1);
                } else if (i === 0) {
                  return to.slice(toStart + i);
                }
              } else if (fromLen > length) {
                if (from.charCodeAt(fromStart + i) === 47) {
                  lastCommonSep = i;
                } else if (i === 0) {
                  lastCommonSep = 0;
                }
              }
              break;
            }
            var fromCode = from.charCodeAt(fromStart + i);
            var toCode = to.charCodeAt(toStart + i);
            if (fromCode !== toCode)
              break;
            else if (fromCode === 47)
              lastCommonSep = i;
          }
          var out = "";
          for (i = fromStart + lastCommonSep + 1; i <= fromEnd; ++i) {
            if (i === fromEnd || from.charCodeAt(i) === 47) {
              if (out.length === 0)
                out += "..";
              else
                out += "/..";
            }
          }
          if (out.length > 0)
            return out + to.slice(toStart + lastCommonSep);
          else {
            toStart += lastCommonSep;
            if (to.charCodeAt(toStart) === 47)
              ++toStart;
            return to.slice(toStart);
          }
        },
        _makeLong: function _makeLong(path) {
          return path;
        },
        dirname: function dirname(path) {
          assertPath(path);
          if (path.length === 0) return ".";
          var code = path.charCodeAt(0);
          var hasRoot = code === 47;
          var end = -1;
          var matchedSlash = true;
          for (var i = path.length - 1; i >= 1; --i) {
            code = path.charCodeAt(i);
            if (code === 47) {
              if (!matchedSlash) {
                end = i;
                break;
              }
            } else {
              matchedSlash = false;
            }
          }
          if (end === -1) return hasRoot ? "/" : ".";
          if (hasRoot && end === 1) return "//";
          return path.slice(0, end);
        },
        basename: function basename(path, ext) {
          if (ext !== void 0 && typeof ext !== "string") throw new TypeError('"ext" argument must be a string');
          assertPath(path);
          var start = 0;
          var end = -1;
          var matchedSlash = true;
          var i;
          if (ext !== void 0 && ext.length > 0 && ext.length <= path.length) {
            if (ext.length === path.length && ext === path) return "";
            var extIdx = ext.length - 1;
            var firstNonSlashEnd = -1;
            for (i = path.length - 1; i >= 0; --i) {
              var code = path.charCodeAt(i);
              if (code === 47) {
                if (!matchedSlash) {
                  start = i + 1;
                  break;
                }
              } else {
                if (firstNonSlashEnd === -1) {
                  matchedSlash = false;
                  firstNonSlashEnd = i + 1;
                }
                if (extIdx >= 0) {
                  if (code === ext.charCodeAt(extIdx)) {
                    if (--extIdx === -1) {
                      end = i;
                    }
                  } else {
                    extIdx = -1;
                    end = firstNonSlashEnd;
                  }
                }
              }
            }
            if (start === end) end = firstNonSlashEnd;
            else if (end === -1) end = path.length;
            return path.slice(start, end);
          } else {
            for (i = path.length - 1; i >= 0; --i) {
              if (path.charCodeAt(i) === 47) {
                if (!matchedSlash) {
                  start = i + 1;
                  break;
                }
              } else if (end === -1) {
                matchedSlash = false;
                end = i + 1;
              }
            }
            if (end === -1) return "";
            return path.slice(start, end);
          }
        },
        extname: function extname(path) {
          assertPath(path);
          var startDot = -1;
          var startPart = 0;
          var end = -1;
          var matchedSlash = true;
          var preDotState = 0;
          for (var i = path.length - 1; i >= 0; --i) {
            var code = path.charCodeAt(i);
            if (code === 47) {
              if (!matchedSlash) {
                startPart = i + 1;
                break;
              }
              continue;
            }
            if (end === -1) {
              matchedSlash = false;
              end = i + 1;
            }
            if (code === 46) {
              if (startDot === -1)
                startDot = i;
              else if (preDotState !== 1)
                preDotState = 1;
            } else if (startDot !== -1) {
              preDotState = -1;
            }
          }
          if (startDot === -1 || end === -1 || // We saw a non-dot character immediately before the dot
          preDotState === 0 || // The (right-most) trimmed path component is exactly '..'
          preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
            return "";
          }
          return path.slice(startDot, end);
        },
        format: function format(pathObject) {
          if (pathObject === null || typeof pathObject !== "object") {
            throw new TypeError('The "pathObject" argument must be of type Object. Received type ' + typeof pathObject);
          }
          return _format("/", pathObject);
        },
        parse: function parse(path) {
          assertPath(path);
          var ret = { root: "", dir: "", base: "", ext: "", name: "" };
          if (path.length === 0) return ret;
          var code = path.charCodeAt(0);
          var isAbsolute = code === 47;
          var start;
          if (isAbsolute) {
            ret.root = "/";
            start = 1;
          } else {
            start = 0;
          }
          var startDot = -1;
          var startPart = 0;
          var end = -1;
          var matchedSlash = true;
          var i = path.length - 1;
          var preDotState = 0;
          for (; i >= start; --i) {
            code = path.charCodeAt(i);
            if (code === 47) {
              if (!matchedSlash) {
                startPart = i + 1;
                break;
              }
              continue;
            }
            if (end === -1) {
              matchedSlash = false;
              end = i + 1;
            }
            if (code === 46) {
              if (startDot === -1) startDot = i;
              else if (preDotState !== 1) preDotState = 1;
            } else if (startDot !== -1) {
              preDotState = -1;
            }
          }
          if (startDot === -1 || end === -1 || // We saw a non-dot character immediately before the dot
          preDotState === 0 || // The (right-most) trimmed path component is exactly '..'
          preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
            if (end !== -1) {
              if (startPart === 0 && isAbsolute) ret.base = ret.name = path.slice(1, end);
              else ret.base = ret.name = path.slice(startPart, end);
            }
          } else {
            if (startPart === 0 && isAbsolute) {
              ret.name = path.slice(1, startDot);
              ret.base = path.slice(1, end);
            } else {
              ret.name = path.slice(startPart, startDot);
              ret.base = path.slice(startPart, end);
            }
            ret.ext = path.slice(startDot, end);
          }
          if (startPart > 0) ret.dir = path.slice(0, startPart - 1);
          else if (isAbsolute) ret.dir = "/";
          return ret;
        },
        sep: "/",
        delimiter: ":",
        win32: null,
        posix: null
      };
      posix.posix = posix;
      module.exports = posix;
    }
  });

  // bridge/node-stubs.js
  var require_node_stubs = __commonJS({
    "bridge/node-stubs.js"(exports, module) {
      var { Buffer: Buffer3 } = require_buffer();
      var K = "fs:";
      var enoent = (p) => Object.assign(new Error("ENOENT: no such file '" + p + "'"), { code: "ENOENT" });
      var fs = {
        readFileSync(p, enc) {
          const v = localStorage.getItem(K + p);
          if (v == null) throw enoent(p);
          const b = Buffer3.from(v, "base64");
          return enc ? b.toString(typeof enc === "string" ? enc : enc.encoding || "utf8") : b;
        },
        writeFileSync(p, d) {
          localStorage.setItem(K + p, Buffer3.from(d).toString("base64"));
        },
        existsSync: (p) => localStorage.getItem(K + p) != null,
        rmSync(p) {
          localStorage.removeItem(K + p);
        },
        unlinkSync(p) {
          localStorage.removeItem(K + p);
        },
        mkdirSync() {
        },
        readdirSync: () => [],
        statSync(p) {
          if (localStorage.getItem(K + p) == null) throw enoent(p);
          return { size: 0, isFile: () => true };
        },
        createWriteStream() {
          throw new Error("\u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0639\u0644\u0649 \u0623\u0646\u062F\u0631\u0648\u064A\u062F");
        }
      };
      var unsupported = (what) => () => {
        throw new Error(what + " \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0639\u0644\u0649 \u0623\u0646\u062F\u0631\u0648\u064A\u062F");
      };
      module.exports = {
        fs,
        os: { hostname: () => "Android", tmpdir: () => "/tmp", homedir: () => "/", platform: () => "android" },
        http: { createServer: unsupported("\u0627\u0644\u062E\u0627\u062F\u0645 \u0627\u0644\u0645\u062D\u0644\u064A") },
        child_process: { spawn: unsupported("ffmpeg"), execFile: unsupported("execFile") },
        url: { pathToFileURL: (p) => ({ href: "file://" + p }), fileURLToPath: (u) => String(u).replace(/^file:\/\//, ""), URL: globalThis.URL },
        crypto: { createHash: unsupported("crypto") },
        webtorrent: class WebTorrent {
          constructor() {
            throw new Error("\u0627\u0644\u062A\u0648\u0631\u0646\u062A \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0639\u0644\u0649 \u0623\u0646\u062F\u0631\u0648\u064A\u062F");
          }
        },
        ffmpegStatic: ""
      };
    }
  });

  // bridge/stub-os.js
  var require_stub_os = __commonJS({
    "bridge/stub-os.js"(exports, module) {
      module.exports = require_node_stubs().os;
    }
  });

  // bridge/stub-http.js
  var require_stub_http = __commonJS({
    "bridge/stub-http.js"(exports, module) {
      module.exports = require_node_stubs().http;
    }
  });

  // bridge/stub-child_process.js
  var require_stub_child_process = __commonJS({
    "bridge/stub-child_process.js"(exports, module) {
      module.exports = require_node_stubs().child_process;
    }
  });

  // bridge/stub-webtorrent.js
  var require_stub_webtorrent = __commonJS({
    "bridge/stub-webtorrent.js"(exports, module) {
      module.exports = require_node_stubs().webtorrent;
    }
  });

  // bridge/stub-fs.js
  var require_stub_fs = __commonJS({
    "bridge/stub-fs.js"(exports, module) {
      module.exports = require_node_stubs().fs;
    }
  });

  // bridge/stub-ffmpeg.js
  var require_stub_ffmpeg = __commonJS({
    "bridge/stub-ffmpeg.js"(exports, module) {
      module.exports = "";
    }
  });

  // ../stardima/stardima.js
  var require_stardima = __commonJS({
    "../stardima/stardima.js"(exports, module) {
      var BASE = process.env.STARDIMA_BASE || "https://stardima-s7.cartoon.com.im";
      var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
      function htmlHeaders(referer) {
        return {
          "User-Agent": UA,
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
          "Cache-Control": "no-cache",
          "Pragma": "no-cache",
          "Sec-Ch-Ua": '"Not/A)Brand";v="8", "Chromium";v="126", "Google Chrome";v="126"',
          "Sec-Ch-Ua-Mobile": "?0",
          "Sec-Ch-Ua-Platform": '"Windows"',
          "Sec-Fetch-Dest": "document",
          "Sec-Fetch-Mode": "navigate",
          "Sec-Fetch-Site": referer ? "same-origin" : "none",
          "Sec-Fetch-User": "?1",
          "Upgrade-Insecure-Requests": "1",
          ...referer ? { "Referer": referer } : { "Referer": BASE + "/" }
        };
      }
      function ajaxHeaders(referer) {
        return {
          "User-Agent": UA,
          "Accept": "application/json, text/javascript, */*; q=0.01",
          "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
          "X-Requested-With": "XMLHttpRequest",
          "Sec-Ch-Ua": '"Not/A)Brand";v="8", "Chromium";v="126", "Google Chrome";v="126"',
          "Sec-Ch-Ua-Mobile": "?0",
          "Sec-Ch-Ua-Platform": '"Windows"',
          "Sec-Fetch-Dest": "empty",
          "Sec-Fetch-Mode": "cors",
          "Sec-Fetch-Site": "same-origin",
          "Referer": referer || BASE + "/"
        };
      }
      var WORKER_FALLBACK = (process.env.STARDIMA_RELAY || "").replace(/\/+$/, "");
      async function smartFetch(path, headers) {
        const target = /^https?:\/\//i.test(path) ? path : BASE + path;
        const rel = target.startsWith(BASE) ? target.slice(BASE.length) : path;
        let res;
        try {
          res = await fetch(target, { headers });
        } catch (e) {
          res = null;
        }
        if (res && res.ok) return res;
        const blocked = !res || res.status === 403 || res.status === 429 || res.status === 503;
        if (blocked && WORKER_FALLBACK) {
          try {
            const r2 = await fetch(WORKER_FALLBACK + rel, { headers });
            if (r2.ok) return r2;
          } catch (e) {
          }
        }
        if (!res) throw new Error("network error for " + target);
        return res;
      }
      async function getJson(path, referer) {
        const res = await smartFetch(path, ajaxHeaders(referer));
        if (!res.ok) throw new Error("HTTP " + res.status + " for " + path);
        return res.json();
      }
      async function getHtml(path, referer) {
        const res = await smartFetch(path, htmlHeaders(referer));
        if (!res.ok) throw new Error("HTTP " + res.status + " for " + path);
        return res.text();
      }
      function decodeEntities(s) {
        return (s || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\\u([\da-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).trim();
      }
      function metaContent(html, prop) {
        const re = new RegExp('<meta[^>]+(?:property|name)="' + prop + '"[^>]+content="([^"]*)"', "i");
        const m = html.match(re);
        return m ? decodeEntities(m[1]) : null;
      }
      var LIST_ENDPOINT = { series: "/mosalsalat", movie: "/aflam" };
      var PAGE_SIZE = 15;
      var _pageCache = /* @__PURE__ */ new Map();
      var PAGE_TTL = 6 * 60 * 60 * 1e3;
      function pageTtl(p) {
        if (p === 1) return 15 * 60 * 1e3;
        if (p <= 5) return 2 * 3600 * 1e3;
        return 12 * 3600 * 1e3;
      }
      function pageCacheGet(ep, p) {
        const e = _pageCache.get(ep + ":" + p);
        if (e && Date.now() - e.t < pageTtl(p)) return e.v;
        return null;
      }
      function pageCacheSet(ep, p, v) {
        _pageCache.set(ep + ":" + p, { v, t: Date.now() });
      }
      var _lastPage = /* @__PURE__ */ new Map();
      async function fetchPage(ep, p) {
        const hit = pageCacheGet(ep, p);
        if (hit) return hit;
        let vids = [];
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const data = await getJson(ep + "?page=" + p, BASE + ep);
            vids = data && data.videos || [];
            if (data && data.pagination && data.pagination.last_page) _lastPage.set(ep, data.pagination.last_page);
            if (vids.length) {
              pageCacheSet(ep, p, vids);
              return vids;
            }
          } catch (e) {
          }
          await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
        }
        return vids;
      }
      async function getFull(ep, t) {
        await fetchPage(ep, 1);
        const last = _lastPage.get(ep) || 1;
        const pages = [];
        for (let p = 2; p <= last; p++) pages.push(p);
        for (let i = 0; i < pages.length; i += 10) {
          const chunk = pages.slice(i, i + 10);
          await Promise.all(chunk.map((p) => fetchPage(ep, p)));
          await new Promise((r) => setTimeout(r, 120));
        }
        const items = [];
        for (let p = 1; p <= last; p++) {
          for (const v of pageCacheGet(ep, p) || []) items.push(videoToItem(v, t));
        }
        return items;
      }
      var TMDB_W500 = "https://image.tmdb.org/t/p/w500/";
      function compactPoster(u) {
        const abs = absPoster(u);
        if (!abs) return "";
        if (abs.indexOf(TMDB_W500) === 0) return "@" + abs.slice(TMDB_W500.length);
        if (abs.indexOf(BASE + "/storage/") === 0) return abs.slice((BASE + "/storage/").length);
        return "!" + abs;
      }
      function decodePoster(p) {
        if (!p) return "";
        if (p[0] === "@") return TMDB_W500 + p.slice(1);
        if (p[0] === "!") return p.slice(1);
        return BASE + "/storage/" + p;
      }
      var AR_ORDER = "\u0627\u0628\u062A\u062B\u062C\u062D\u062E\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0639\u063A\u0641\u0642\u0643\u0644\u0645\u0646\u0647\u0648\u064A";
      function normTitle(t) {
        let x = t || "";
        try {
          x = x.normalize("NFKC");
        } catch (e) {
        }
        return x.replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "\u0627").replace(/ى/g, "\u064A").replace(/ؤ/g, "\u0648").replace(/ئ/g, "\u064A").replace(/ة/g, "\u0647").toLowerCase().trim();
      }
      function arKey(t) {
        const n = normTitle(t);
        let out = "";
        for (const ch of n) {
          const i = AR_ORDER.indexOf(ch);
          out += i >= 0 ? String.fromCharCode(57344 + i) : ch;
        }
        return out;
      }
      function byTitleAr(a, b) {
        const ka = arKey(a), kb = arKey(b);
        return ka < kb ? -1 : ka > kb ? 1 : 0;
      }
      function absPoster(u) {
        if (!u) return null;
        if (/^https?:/i.test(u)) return u;
        if (u.startsWith("//")) return "https:" + u;
        if (u.startsWith("/")) return BASE + u;
        return BASE + "/storage/" + u;
      }
      function videoToItem(v, fallbackType) {
        const um = (v.url || "").match(/\/(tvshow|movie)\/([a-z0-9-]+)/i);
        const type = v.is_series ? "series" : um ? um[1].toLowerCase() === "movie" ? "movie" : "series" : fallbackType;
        const slug = um ? um[2] : String(v.id);
        return {
          id: type + ":" + slug,
          type,
          slug,
          title: decodeEntities(v.title || ""),
          poster: absPoster(v.poster_url || v.poster),
          year: v.year || void 0,
          description: decodeEntities(v.description || "") || void 0
        };
      }
      async function getCatalog({ search, type, skip, limit } = {}) {
        if (search && search.trim()) return searchCatalog(search);
        const t = type === "movie" ? "movie" : "series";
        const ep = LIST_ENDPOINT[t];
        skip = parseInt(skip || 0, 10) || 0;
        limit = parseInt(limit || 50, 10) || 50;
        if (limit >= 1e3) {
          const all = await getFull(ep, t);
          return all.slice(skip, skip + limit);
        }
        const firstPage = Math.floor(skip / PAGE_SIZE) + 1;
        const lastPage = Math.floor((skip + limit - 1) / PAGE_SIZE) + 1;
        const startGlobal = (firstPage - 1) * PAGE_SIZE;
        const pageNos = [];
        for (let p = firstPage; p <= lastPage; p++) pageNos.push(p);
        const results = await Promise.all(pageNos.map(async (p) => {
          let vids = pageCacheGet(ep, p);
          if (!vids) {
            try {
              const data = await getJson(ep + "?page=" + p, BASE + ep);
              vids = data && data.videos || [];
              pageCacheSet(ep, p, vids);
            } catch (e) {
              vids = [];
            }
          }
          return vids;
        }));
        const concat = [];
        for (const vids of results) for (const v of vids) concat.push(videoToItem(v, t));
        return concat.slice(skip - startGlobal, skip - startGlobal + limit);
      }
      async function searchCatalog(query) {
        const q = encodeURIComponent(query);
        const first = await getJson("/search?query=" + q);
        const lastPage = Math.min(first && first.pagination && first.pagination.last_page || 1, 10);
        let vids = (first && first.videos || []).slice();
        for (let p = 2; p <= lastPage; p++) {
          try {
            const j = await getJson("/search?query=" + q + "&page=" + p);
            const more = j && j.videos || [];
            if (!more.length) break;
            vids = vids.concat(more);
          } catch (e) {
            break;
          }
        }
        const out = /* @__PURE__ */ new Map();
        for (const v of vids) {
          const urlStr = v.url || "";
          if (/\/play\//i.test(urlStr)) continue;
          const um = urlStr.match(/\/(tvshow|movie)\/([a-z0-9-]+)/i);
          if (!um) continue;
          const type = v.is_series === false || um[1].toLowerCase() === "movie" ? "movie" : "series";
          const slug = um[2];
          const key = type + ":" + slug;
          if (out.has(key)) continue;
          const title = decodeEntities(v.title || v.name || "");
          if (!title) continue;
          out.set(key, {
            id: key,
            type,
            slug,
            title,
            poster: absPoster(v.poster_url || v.poster || v.cover || (v.poster_path ? "https://image.tmdb.org/t/p/w500" + v.poster_path : null)) || void 0,
            year: v.year || v.release_year || void 0,
            description: decodeEntities(v.description || "")
          });
        }
        return [...out.values()];
      }
      async function getSeriesMeta(slug) {
        const showHtml = await getHtml("/tvshow/" + slug);
        const title = metaContent(showHtml, "og:title") || decodeEntities((showHtml.match(/<title>([^<]*)<\/title>/) || [])[1] || "") || slug;
        const description = metaContent(showHtml, "og:description") || metaContent(showHtml, "description") || "";
        let poster = metaContent(showHtml, "og:image");
        const playLink = showHtml.match(/\/tvshow\/[a-z0-9-]+\/play\/(\d+)/i);
        const firstEpId = playLink ? playLink[1] : null;
        const meta = {
          id: "series:" + slug,
          type: "series",
          name: title.split("|")[0].trim(),
          poster,
          background: poster,
          description,
          slug,
          videos: []
        };
        if (!firstEpId) return meta;
        const playerHtml = await getHtml("/tvshow/" + slug + "/play/" + firstEpId, BASE + "/tvshow/" + slug);
        const seasons = [];
        const seasonRe = /data-season-id="(\d+)"[^>]*data-season-number="([^"]*)"/gi;
        let sm;
        while ((sm = seasonRe.exec(playerHtml)) !== null) {
          seasons.push({ id: sm[1], label: decodeEntities(sm[2]) });
        }
        const uniq = [];
        const sSeen = /* @__PURE__ */ new Set();
        for (const s of seasons) {
          if (!sSeen.has(s.id)) {
            sSeen.add(s.id);
            uniq.push(s);
          }
        }
        meta.seasonIds = uniq.map((s) => s.id);
        let seasonNum = 1;
        for (const s of uniq) {
          let epData;
          try {
            epData = await getJson("/series/season/" + s.id + "?X-Requested-With=XMLHttpRequest", BASE + "/tvshow/" + slug + "/play/" + firstEpId);
          } catch (e) {
            seasonNum++;
            continue;
          }
          const eps = epData && epData.episodes || [];
          const numMatch = (s.label || "").match(/(\d+)/);
          const sNum = numMatch ? parseInt(numMatch[1], 10) : seasonNum;
          for (const ep of eps) {
            meta.videos.push({
              id: "series:" + slug + ":" + ep.id,
              title: decodeEntities(ep.title || "\u0627\u0644\u062D\u0644\u0642\u0629 " + ep.episode_number),
              season: sNum,
              episode: ep.episode_number,
              episodeId: ep.id,
              slug
            });
          }
          seasonNum++;
        }
        return meta;
      }
      async function getMovieMeta(slug) {
        const html = await getHtml("/movie/" + slug);
        const title = metaContent(html, "og:title") || slug;
        const description = metaContent(html, "og:description") || metaContent(html, "description") || "";
        const poster = metaContent(html, "og:image");
        const playLink = html.match(/\/play\/(\d+)(?![a-z0-9])/i);
        const epId = playLink ? playLink[1] : null;
        const meta = {
          id: "movie:" + slug,
          type: "movie",
          name: title.split("|")[0].trim(),
          poster,
          background: poster,
          description,
          slug
        };
        if (epId) meta.movieEpisodeId = epId;
        meta.moviePlaySlug = slug;
        return meta;
      }
      async function getEpisodeLink(episodeId) {
        const data = await getJson("/series/episode/" + episodeId, BASE + "/");
        const ep = data.episode || {};
        return {
          watch_url: ep.watch_url || null,
          download_url: ep.download_url || null,
          can_watch: ep.can_watch !== false,
          reason: ep.reason || null,
          title: decodeEntities(ep.title || ""),
          series: data.series || {},
          season: data.season || {}
        };
      }
      var CHUNK_PAGES = 30;
      async function getLastPages() {
        await fetchPage("/mosalsalat", 1);
        await fetchPage("/aflam", 1);
        return { series: _lastPage.get("/mosalsalat") || 1, movie: _lastPage.get("/aflam") || 1 };
      }
      async function getCatalogChunk(type, chunk) {
        const t = type === "movie" ? "movie" : "series";
        const ep = LIST_ENDPOINT[t];
        const lp = (await getLastPages())[t];
        const start = chunk * CHUNK_PAGES + 1;
        const end = Math.min(lp, (chunk + 1) * CHUNK_PAGES);
        if (start > lp) return [];
        const pages = [];
        for (let p = start; p <= end; p++) pages.push(p);
        for (let i = 0; i < pages.length; i += 10) {
          await Promise.all(pages.slice(i, i + 10).map((p) => fetchPage(ep, p)));
          await new Promise((r) => setTimeout(r, 120));
        }
        const items = [];
        for (let p = start; p <= end; p++) for (const v of pageCacheGet(ep, p) || []) items.push(videoToItem(v, t));
        return items;
      }
      module.exports = { BASE, compactPoster, decodePoster, byTitleAr, arKey, normTitle, TMDB_W500, getCatalog, searchCatalog, getSeriesMeta, getMovieMeta, getEpisodeLink, getHtml, getJson, decodeEntities, getLastPages, getCatalogChunk, CHUNK_PAGES, absPoster };
    }
  });

  // ../stardima/unpacker.js
  var require_unpacker = __commonJS({
    "../stardima/unpacker.js"(exports, module) {
      function findEvalBlock(src, from = 0) {
        const start = src.indexOf("eval(function(p,a,c,k,e", from);
        if (start === -1) return null;
        let i = src.indexOf("(", start);
        if (i === -1) return null;
        let depth = 0;
        let inStr = false;
        let strCh = "";
        for (; i < src.length; i++) {
          const ch = src[i];
          if (inStr) {
            if (ch === "\\") {
              i++;
              continue;
            }
            if (ch === strCh) inStr = false;
            continue;
          }
          if (ch === "'" || ch === '"' || ch === "`") {
            inStr = true;
            strCh = ch;
            continue;
          }
          if (ch === "(") depth++;
          else if (ch === ")") {
            depth--;
            if (depth === 0) {
              const inner = src.slice(src.indexOf("(", start) + 1, i);
              return { inner, end: i + 1 };
            }
          }
        }
        return null;
      }
      function unescapeJS(lit) {
        let s = lit.slice(1, -1);
        return s.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|.)/g, (m, g) => {
          if (g[0] === "x") return String.fromCharCode(parseInt(g.slice(1), 16));
          if (g[0] === "u") return String.fromCharCode(parseInt(g.slice(1), 16));
          switch (g) {
            case "n":
              return "\n";
            case "t":
              return "	";
            case "r":
              return "\r";
            case "b":
              return "\b";
            case "f":
              return "\f";
            case "v":
              return "\v";
            case "0":
              return "\0";
            default:
              return g;
          }
        });
      }
      function decodePacker(p, a, c, k) {
        const enc = function(cc) {
          return (cc < a ? "" : enc(parseInt(cc / a))) + ((cc = cc % a) > 35 ? String.fromCharCode(cc + 29) : cc.toString(36));
        };
        const d = {};
        let i = c;
        while (i--) d[enc(i)] = k[i] || enc(i);
        return p.replace(/\b\w+\b/g, (m) => Object.prototype.hasOwnProperty.call(d, m) ? d[m] : m);
      }
      function parsePackerArgs(inner) {
        const m = inner.match(/\}\s*\(\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/);
        if (!m) return null;
        return { p: unescapeJS(m[1]), a: parseInt(m[2], 10), c: parseInt(m[3], 10), k: unescapeJS(m[4]).split("|") };
      }
      function unpackOnce(src, from = 0) {
        const block = findEvalBlock(src, from);
        if (!block) return null;
        try {
          const args = parsePackerArgs(block.inner);
          if (!args) return null;
          const code = decodePacker(args.p, args.a, args.c, args.k);
          if (typeof code === "string" && code) return { code, end: block.end };
          return null;
        } catch (e) {
          return null;
        }
      }
      function unpackAll(src, maxDepth = 5) {
        let layers = [src];
        let current = src;
        for (let d = 0; d < maxDepth; d++) {
          const r = unpackOnce(current, 0);
          if (!r || !r.code) break;
          layers.push(r.code);
          if (!/eval\(function\(p,a,c,k,e/.test(r.code)) break;
          current = r.code;
        }
        return layers.join("\n");
      }
      module.exports = { unpackOnce, unpackAll, findEvalBlock };
    }
  });

  // ../stardima/hosts.js
  var require_hosts = __commonJS({
    "../stardima/hosts.js"(exports, module) {
      var { unpackAll } = require_unpacker();
      var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
      function normalizeUrl(u) {
        if (!u) return null;
        u = u.trim().replace(/\\\//g, "/");
        if (u.startsWith("//")) u = "https:" + u;
        return u;
      }
      function extractCandidates(blob) {
        const found = { m3u8: [], mp4: [] };
        for (const m of blob.matchAll(/https?:\/\/[^"'\s\\<>]+?\.m3u8[^"'\s\\<>]*/g)) found.m3u8.push(m[0]);
        for (const m of blob.matchAll(/https?:\/\/[^"'\s\\<>]+?\.mp4[^"'\s\\<>]*/g)) found.mp4.push(m[0]);
        for (const m of blob.matchAll(/["'(]\/\/[^"'\s\\<>]+?\.mp4[^"'\s\\<>]*/g)) found.mp4.push(normalizeUrl(m[0].slice(1)));
        for (const m of blob.matchAll(/["'(]\/\/[^"'\s\\<>]+?\.m3u8[^"'\s\\<>]*/g)) found.m3u8.push(normalizeUrl(m[0].slice(1)));
        const varPatterns = [
          /wurl\s*[:=]\s*["']([^"']+)["']/g,
          /furl\s*[:=]\s*["']([^"']+)["']/g,
          /\bfile\s*[:=]\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/g,
          /\bsrc\s*[:=]\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/g,
          /["']?(?:hls_?url|stream_?url|video_?url|playlist)["']?\s*[:=]\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/gi
        ];
        for (const re of varPatterns) {
          for (const m of blob.matchAll(re)) {
            const u = normalizeUrl(m[1]);
            if (!u) continue;
            if (u.includes(".m3u8")) found.m3u8.push(u);
            else if (u.includes(".mp4")) found.mp4.push(u);
          }
        }
        found.m3u8 = [...new Set(found.m3u8.filter(Boolean))];
        found.mp4 = [...new Set(found.mp4.filter(Boolean))];
        return found;
      }
      async function fetchT(url, opts = {}, ms = 12e3) {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), ms);
        try {
          return await fetch(url, { ...opts, signal: ctrl.signal });
        } finally {
          clearTimeout(to);
        }
      }
      function parseForm(html) {
        const m = html.match(/<form[^>]*action=["']([^"']+)["'][^>]*>([\s\S]*?)<\/form>/i);
        if (!m) return null;
        const action = m[1].replace(/&amp;/g, "&");
        const fields = {};
        const ire = /<input[^>]*>/gi;
        let i;
        while (i = ire.exec(m[2])) {
          const tag = i[0];
          const name = (tag.match(/name=["']([^"']+)["']/i) || [])[1];
          if (!name) continue;
          const val = (tag.match(/value=["']([^"']*)["']/i) || [])[1] || "";
          fields[name] = val.replace(/&amp;/g, "&");
        }
        return { action, fields };
      }
      async function submitForm(pageUrl, html, ms = 15e3) {
        const f = parseForm(html);
        if (!f) return null;
        const action = normalizeUrl(new URL(f.action, pageUrl).href);
        const body = Object.entries(f.fields).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");
        try {
          const res = await fetchT(action, {
            method: "POST",
            headers: {
              "User-Agent": UA,
              "Referer": pageUrl,
              "Accept": "*/*",
              "Content-Type": "application/x-www-form-urlencoded"
            },
            body,
            redirect: "follow"
          }, ms);
          if (!res || !res.ok) return null;
          return { html: await res.text(), url: res.url || action };
        } catch (e) {
          return null;
        }
      }
      function pick(cand, referer) {
        if (cand.m3u8.length) return { url: cand.m3u8[0], type: "hls", referer };
        if (cand.mp4.length) return { url: cand.mp4[0], type: "mp4", referer };
        return null;
      }
      function scan(html, pageUrl) {
        const blob = unpackAll(html) + "\n" + html;
        const cand = extractCandidates(blob);
        let hit = pick(cand, new URL(pageUrl).origin + "/");
        if (hit) return hit;
        const inner = blob.match(/https?:\/\/[^"'\s\\<>]+?\/embed[^"'\s\\<>]*/i);
        return inner ? { inner: inner[0], html, pageUrl } : null;
      }
      var WRAPPER_PARAMS = ["id", "url", "u", "file", "v", "link", "link_id"];
      function unwrapEmbed(u) {
        try {
          const url = new URL(u);
          for (const k of WRAPPER_PARAMS) {
            const v = url.searchParams.get(k);
            if (v && /^https?:\/\//i.test(v)) return v;
          }
        } catch (e) {
        }
        return u;
      }
      async function resolveHost(embedUrl, depth = 0) {
        if (!embedUrl || depth > 2) return null;
        const inner = depth === 0 ? unwrapEmbed(embedUrl) : embedUrl;
        const r = await resolveHostInner(inner, depth);
        if (r) return r;
        return inner !== embedUrl ? resolveHostInner(embedUrl, depth) : null;
      }
      async function resolveHostInner(embedUrl, depth) {
        if (!embedUrl || depth > 2) return null;
        let html, effective = embedUrl;
        try {
          const res = await fetchT(embedUrl, {
            headers: { "User-Agent": UA, "Referer": "https://v2.hyperwatching.com/", "Accept-Language": "en-US,en;q=0.9" },
            redirect: "follow"
          }, 12e3);
          html = await res.text();
          effective = res.url || embedUrl;
        } catch (e) {
          return null;
        }
        let r = scan(html, effective);
        if (r && r.url) return r;
        if (/<form/i.test(html)) {
          const sub = await submitForm(effective, html);
          if (sub) {
            const r2 = scan(sub.html, sub.url);
            if (r2 && r2.url) return r2;
            if (r2 && r2.inner) return resolveHost(r2.inner, depth + 1);
            if (/<iframe|embed[^"']*\.html/i.test(sub.html)) {
              const m = sub.html.match(/(?:src|action)=["']([^"']*(?:embed|player)[^"']*)["']/i);
              if (m) return resolveHost(normalizeUrl(new URL(m[1], sub.url).href), depth + 1);
            }
          }
        }
        if (r && r.inner && r.inner !== embedUrl) return resolveHost(r.inner, depth + 1);
        return null;
      }
      module.exports = { resolveHost, unwrapEmbed, extractCandidates, normalizeUrl, UA };
    }
  });

  // ../stardima/resolver.js
  var require_resolver = __commonJS({
    "../stardima/resolver.js"(exports, module) {
      var stardima = require_stardima();
      var { resolveHost, unwrapEmbed, UA } = require_hosts();
      function decodeEntities(s) {
        return (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\\\//g, "/").trim();
      }
      function extractInertiaProps(html) {
        const m = html.match(/data-page="([^"]*)"/) || html.match(/data-page='([^']*)'/);
        if (!m) return null;
        try {
          const decoded = m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#039;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
          return JSON.parse(decoded);
        } catch (e) {
          return null;
        }
      }
      async function getHyperwatchingServers(watchUrl) {
        let html;
        try {
          const res = await fetch(watchUrl, { headers: { "User-Agent": UA, "Referer": stardima.BASE + "/", "Accept-Language": "en-US,en;q=0.9" } });
          html = await res.text();
        } catch (e) {
          return { servers: [], pending: 0 };
        }
        const props = extractInertiaProps(html);
        const video = props && props.props && props.props.video;
        if (!video || !video.hashid || !Array.isArray(video.servers)) return { servers: [], pending: 0 };
        const hashid = video.hashid;
        const base = new URL(watchUrl).origin;
        const servers = [];
        let pending = 0;
        for (const s of video.servers) {
          if (s.status && s.status !== "completed") {
            pending++;
            continue;
          }
          try {
            const res = await fetch(`${base}/embed/${hashid}/server/${s.id}/url`, {
              headers: { "User-Agent": UA, "Accept": "application/json", "X-Requested-With": "XMLHttpRequest", "Referer": watchUrl }
            });
            if (!res.ok) continue;
            const data = await res.json();
            if (data && data.watch_url) servers.push({ name: s.name || "server " + s.server_id, embedUrl: decodeEntities(data.watch_url), is_vip: !!s.is_vip });
          } catch (e) {
          }
        }
        return { servers, pending };
      }
      async function resolveEpisode(episodeId) {
        const link = await stardima.getEpisodeLink(episodeId);
        if (!link.can_watch) {
          return { blocked: true, reason: link.reason, streams: [] };
        }
        if (!link.watch_url) return { blocked: false, streams: [] };
        const { servers } = await getHyperwatchingServers(link.watch_url);
        const streams = [];
        for (const srv of servers) {
          try {
            const r = await resolveHost(srv.embedUrl);
            if (r && r.url) {
              streams.push({ name: srv.name, url: r.url, type: r.type, referer: r.referer });
            }
          } catch (e) {
          }
        }
        return { blocked: false, streams, title: link.title, series: link.series };
      }
      async function getServers(episodeId) {
        const link = await stardima.getEpisodeLink(episodeId);
        if (!link.can_watch) return { blocked: true, reason: link.reason, servers: [] };
        if (!link.watch_url) return { blocked: false, servers: [] };
        const { servers, pending } = await getHyperwatchingServers(link.watch_url);
        return { blocked: false, servers, pending, watch_url: link.watch_url, title: link.title, series: link.series };
      }
      async function getMovieServers(slug) {
        const html = await stardima.getHtml("/play/" + slug, stardima.BASE + "/movie/" + slug);
        const m = html.match(/https?:\/\/v\d+\.hyperwatching\.com\/watch\/[A-Za-z0-9_-]+/i) || html.match(/<iframe[^>]+src="(https?:\/\/[^"]+\/watch\/[A-Za-z0-9_-]+)"/i);
        const watchUrl = m ? m[1] || m[0] : null;
        if (!watchUrl) return { blocked: false, servers: [], watch_url: null };
        const { servers, pending } = await getHyperwatchingServers(watchUrl);
        return { blocked: false, servers, pending, watch_url: watchUrl };
      }
      var HOST_PRIORITY = [
        [/uqload|strema\.top/i, 0],
        [/mixdrop/i, 1],
        [/vidlo|videobin|vidbom|doodstream|streamsb|upstream/i, 2],
        [/lulustream|luluvdo/i, 3],
        [/savefiles/i, 4],
        [/hgcloud|streamhg/i, 5],
        [/goodstream/i, 6]
      ];
      function hostRank(srv) {
        const s = srv && (srv.name || "") + " " + (srv.embedUrl || "") || "";
        for (const [re, r] of HOST_PRIORITY) if (re.test(s)) return r;
        return 7;
      }
      var _health = /* @__PURE__ */ new Map();
      var HEALTH_OK_TTL = 30 * 60 * 1e3;
      var HEALTH_FAIL_TTL = 2 * 60 * 1e3;
      function hostKeyOf(srv) {
        try {
          return new URL(unwrapEmbed(srv.embedUrl)).hostname.replace(/^www\./, "");
        } catch (e) {
          return "";
        }
      }
      function healthPenalty(srv) {
        const h = _health.get(hostKeyOf(srv));
        if (!h) return 0;
        if (Date.now() - h.t > (h.ok ? HEALTH_OK_TTL : HEALTH_FAIL_TTL)) return 0;
        return h.ok ? -0.5 : 20;
      }
      async function fetchWith(url, opts, ms) {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), ms);
        try {
          return await fetch(url, { ...opts, signal: ctrl.signal });
        } finally {
          clearTimeout(to);
        }
      }
      async function verifyServer(srv, ms = 9e3) {
        for (let attempt = 0; attempt < 2; attempt++) {
          if (attempt) await new Promise((r2) => setTimeout(r2, 600));
          let r = null;
          try {
            r = await resolveHost(srv.embedUrl);
          } catch (e) {
            r = null;
          }
          if (!r || !r.url) continue;
          try {
            const res = await fetchWith(r.url, { headers: { "User-Agent": UA, Referer: r.referer, Accept: "*/*", Range: "bytes=0-1000" } }, ms);
            if (res && (res.ok || res.status === 206)) return r;
          } catch (e) {
          }
        }
        return false;
      }
      function probeServers(servers, slots) {
        const jobs = [];
        for (const srv of servers.slice(0, slots || 3)) {
          const key = hostKeyOf(srv);
          if (!key || !/^https?:/i.test(srv.embedUrl || "")) continue;
          jobs.push(
            verifyServer(srv).then((resolved) => {
              if (resolved && resolved.url) srv.resolved = resolved;
              _health.set(key, { ok: !!resolved, t: Date.now(), resolved: resolved || null });
            }).catch(() => {
              _health.set(key, { ok: false, t: Date.now(), resolved: null });
            })
          );
        }
        return jobs;
      }
      async function orderServers(servers, opts = {}) {
        const list = (servers || []).slice();
        if (opts.probe === false) return list.sort((a, b) => hostRank(a) - hostRank(b));
        const ranked = list.map((s, i) => ({ s, i, rank: hostRank(s) + healthPenalty(s) })).sort((a, b) => a.rank - b.rank || a.i - b.i);
        const out = ranked.map((x) => x.s);
        const jobs = probeServers(out, opts.maxProbe || 4);
        if (opts.verifyBudget) {
          try {
            await Promise.race([
              Promise.all(jobs),
              new Promise((r) => setTimeout(r, opts.verifyBudget))
            ]);
            const rank = (srv) => {
              const h = _health.get(hostKeyOf(srv));
              if (!h) return 1;
              return h.ok ? 0 : 2;
            };
            return out.map((s, i) => ({ s, i, r: rank(s) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.s);
          } catch (e) {
          }
        }
        if (opts.waitUntil) {
          try {
            opts.waitUntil(Promise.all(jobs));
          } catch (e) {
          }
        }
        return out;
      }
      function serverHealth(srv) {
        const h = _health.get(hostKeyOf(srv));
        if (!h) return "unknown";
        if (!h.ok) return "bad";
        return "ok";
      }
      function serverResolved(srv) {
        if (srv && srv.resolved && srv.resolved.url) return srv.resolved;
        const h = _health.get(hostKeyOf(srv));
        return h && h.ok && h.resolved && h.resolved.url ? h.resolved : null;
      }
      module.exports = { resolveEpisode, getServers, getMovieServers, orderServers, hostRank, getHyperwatchingServers, extractInertiaProps, serverHealth, serverResolved };
    }
  });

  // ../stardima/universal.js
  var require_universal = __commonJS({
    "../stardima/universal.js"(exports, module) {
      var { resolveHost, extractCandidates, normalizeUrl, UA } = require_hosts();
      var { unpackAll } = require_unpacker();
      var MEDIA_RE = /\.(mp4|m3u8|webm|mkv|avi|mov|m4v|flv|ts|ogv|3gp)(\?|#|$)/i;
      var AD_HOST = /(doubleclick|googlesyndication|google-analytics|googletagmanager|facebook\.|twitter\.|histats|popads|adsterra|onclickads|disqus|recaptcha|gstatic|youtube\.com\/(?:iframe_api))/i;
      async function fetchT(url, opts = {}, ms = 12e3) {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), ms);
        try {
          return await fetch(url, { ...opts, signal: ctrl.signal });
        } finally {
          clearTimeout(to);
        }
      }
      async function getText(url, referer, ms = 12e3, extra = {}) {
        const headers = { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", ...extra };
        if (referer) headers["Referer"] = referer;
        const res = await fetchT(url, { headers, redirect: "follow" }, ms);
        const text = await res.text();
        return { text, url: res.url || url, status: res.status };
      }
      var originOf = (u) => {
        try {
          return new URL(u).origin + "/";
        } catch {
          return "";
        }
      };
      var hostOf = (u) => {
        try {
          return new URL(u).hostname.replace(/^www\./, "");
        } catch {
          return "";
        }
      };
      var lastSeg = (u) => {
        try {
          return new URL(u).pathname.split("/").filter(Boolean).pop() || "";
        } catch {
          return "";
        }
      };
      var typeOf = (u) => /\.m3u8(\?|#|$)/i.test(u) || /\/hls\/|master\.txt|\/playlist/i.test(u) ? "hls" : "mp4";
      var decodeEnt = (s) => String(s || "").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
      var cleanEsc = (s) => String(s || "").replace(/\\\//g, "/").replace(/\\u0026/gi, "&").replace(/\\u002F/gi, "/").replace(/&amp;/g, "&");
      async function probe(url, referer, ms = 7e3, type = "") {
        try {
          const hls = type === "hls" || /\.m3u8(\?|#|$)/i.test(url);
          const headers = { "User-Agent": UA, Accept: "*/*" };
          if (!hls) headers.Range = "bytes=0-1";
          if (referer) headers["Referer"] = referer;
          const res = await fetchT(url, { headers, redirect: "follow" }, ms);
          if (!(res.ok || res.status === 206)) {
            try {
              res.body && res.body.cancel();
            } catch {
            }
            return false;
          }
          if (hls) {
            const t = (await res.text()).slice(0, 400);
            return t.includes("#EXTM3U");
          }
          try {
            res.body && res.body.cancel();
          } catch {
          }
          return !/text\/html|application\/json/i.test(res.headers.get("content-type") || "");
        } catch {
          return false;
        }
      }
      async function firstWorking(list, referer) {
        const cand = [...new Set(list.filter(Boolean))].slice(0, 5);
        for (const u of cand) if (await probe(u, referer)) return u;
        return null;
      }
      async function streamtape(u) {
        const id = lastSeg(u).replace(/\.html$/, "");
        const origin = new URL(u).origin;
        const page = await getText(/\/e\//.test(u) ? u : `${origin}/e/${id}`, origin + "/");
        const exprs = [...page.text.matchAll(/getElementById\(['"](?:robotlink|ideoooolink|norobotlink|botlink)['"]\)\.innerHTML\s*=\s*([^;]+);/g)].map((m) => m[1]);
        let best = null;
        for (const ex of exprs) {
          let out = "";
          for (const m of ex.matchAll(/\(\s*['"]([^'"]*)['"]\s*\)((?:\.substring\(\d+\))+)|['"]([^'"]*)['"]/g)) {
            if (m[1] !== void 0) {
              let s = m[1];
              for (const n of m[2].matchAll(/\.substring\((\d+)\)/g)) s = s.substring(+n[1]);
              out += s;
            } else out += m[3];
          }
          if (/get_video/.test(out) && /token=/.test(out)) best = out;
        }
        if (!best) return null;
        let url = best.startsWith("//") ? "https:" + best : best;
        if (!/stream=1/.test(url)) url += "&stream=1";
        return { url, type: "mp4", referer: origin + "/" };
      }
      async function doodstream(u) {
        const x = new URL(u), id = lastSeg(u);
        const embed = `${x.origin}/e/${id}`;
        const page = await getText(embed, embed);
        const m = page.text.match(/\/pass_md5\/[^'"\s]+/);
        if (!m) return null;
        const token = m[0].split("/").pop();
        const base = (await getText(x.origin + m[0], embed)).text.trim();
        if (!/^https?:\/\//i.test(base)) return null;
        const ch = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let rnd = "";
        for (let i = 0; i < 10; i++) rnd += ch[Math.floor(Math.random() * ch.length)];
        return { url: `${base}${rnd}?token=${token}&expiry=${Date.now()}`, type: "mp4", referer: x.origin + "/" };
      }
      var rot13 = (s) => s.replace(/[a-zA-Z]/g, (c) => {
        const b = c <= "Z" ? 65 : 97;
        return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b);
      });
      function voeDecode(enc) {
        let s = rot13(enc);
        for (const p of ["@$", "^^", "~@", "%?", "*~", "!!", "#&"]) s = s.split(p).join("");
        s = Buffer.from(s, "base64").toString("latin1");
        s = s.split("").map((c) => String.fromCharCode(c.charCodeAt(0) - 3)).join("");
        s = s.split("").reverse().join("");
        return JSON.parse(Buffer.from(s, "base64").toString("utf8"));
      }
      async function voe(u) {
        let page = await getText(u, "https://voe.sx/");
        for (let i = 0; i < 2; i++) {
          const r = page.text.match(/(?:window\.location(?:\.href)?|location\.href)\s*=\s*['"](https?:\/\/[^'"]+)['"]/);
          if (r && page.text.length < 4e3) page = await getText(r[1], page.url);
          else break;
        }
        const html = page.text, ref = originOf(page.url);
        try {
          const m = html.match(/<script[^>]*type=["']application\/json["'][^>]*>\s*\[?\s*"([^"]+)"\s*\]?\s*<\/script>/i);
          if (m) {
            const j = voeDecode(m[1]);
            const url = j.source || j.direct_access_url || j.file || j.sources && j.sources[0] && j.sources[0].file;
            if (url && /^https?:/.test(url)) return { url, type: typeOf(url), referer: ref };
          }
        } catch {
        }
        const o = html.match(/['"](?:hls|mp4)['"]\s*:\s*['"]([A-Za-z0-9+/=]{20,})['"]/g);
        if (o) for (const g of o) {
          try {
            const url = Buffer.from(g.match(/['"]([A-Za-z0-9+/=]{20,})['"]$/)[1], "base64").toString("utf8");
            if (/^https?:/.test(url)) return { url, type: typeOf(url), referer: ref };
          } catch {
          }
        }
        return null;
      }
      async function okru(u) {
        const id = (u.match(/(?:videoembed|video)\/(\d+)/) || [])[1] || lastSeg(u);
        const page = await getText(`https://ok.ru/videoembed/${id}`, "https://ok.ru/");
        const m = page.text.match(/data-options="([^"]+)"/);
        if (!m) return null;
        const opts = JSON.parse(decodeEnt(m[1]));
        const meta = JSON.parse(opts.flashvars.metadata);
        if (meta.hlsManifestUrl) return { url: meta.hlsManifestUrl, type: "hls", referer: "https://ok.ru/" };
        const order = ["mobile", "lowest", "low", "sd", "hd", "full", "quad", "ultra"];
        const vids = (meta.videos || []).slice().sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
        const v = vids[vids.length - 1];
        return v && v.url ? { url: v.url, type: "mp4", referer: "https://ok.ru/" } : null;
      }
      async function vk(u) {
        const page = await getText(u.replace("vkvideo.ru", "vk.com"), "https://vk.com/");
        const t = cleanEsc(page.text);
        const hls = t.match(/"hls":"(https?:[^"]+)"/);
        const q = [...t.matchAll(/"url(\d{3,4})":"(https?:[^"]+)"/g)].sort((a, b) => +b[1] - +a[1]);
        if (q.length) return { url: q[0][2], type: "mp4", referer: "https://vk.com/" };
        return hls ? { url: hls[1], type: "hls", referer: "https://vk.com/" } : null;
      }
      function gdrive(u) {
        const id = (u.match(/\/d\/([\w-]{15,})/) || u.match(/[?&]id=([\w-]{15,})/) || [])[1];
        return id ? { url: `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`, type: "mp4", referer: "" } : null;
      }
      async function mp4upload(u) {
        const id = lastSeg(u).replace(/^embed-/, "").replace(/\.html$/, "");
        const page = await getText(`https://www.mp4upload.com/embed-${id}.html`, "https://www.mp4upload.com/");
        const m = page.text.match(/src\s*:\s*["'](https?:[^"']+\.mp4[^"']*)["']/i) || page.text.match(/["'](https?:\/\/[^"']+\.mp4[^"']*)["']/i);
        return m ? { url: m[1], type: "mp4", referer: "https://www.mp4upload.com/" } : null;
      }
      async function sibnet(u) {
        const id = (u.match(/videoid=(\d+)/) || u.match(/video(\d+)/) || [])[1];
        if (!id) return null;
        const page = await getText(`https://video.sibnet.ru/shell.php?videoid=${id}`, "https://video.sibnet.ru/");
        const m = page.text.match(/src\s*:\s*["'](\/v\/[^"']+\.mp4[^"']*)["']/i);
        return m ? { url: "https://video.sibnet.ru" + m[1], type: "mp4", referer: "https://video.sibnet.ru/" } : null;
      }
      async function yourupload(u) {
        const id = lastSeg(u);
        const page = await getText(`https://www.yourupload.com/embed/${id}`, "https://www.yourupload.com/");
        const m = page.text.match(/file\s*:\s*["']([^"']+)["']/i) || page.text.match(/og:video["'][^>]*content=["']([^"']+)["']/i);
        return m ? { url: m[1], type: "mp4", referer: "https://www.yourupload.com/" } : null;
      }
      function pixeldrain(u) {
        const id = (u.match(/pixeldrain\.[a-z]+\/(?:u|api\/file)\/([\w-]+)/i) || [])[1];
        return id ? { url: `https://pixeldrain.com/api/file/${id}`, type: "mp4", referer: "https://pixeldrain.com/" } : null;
      }
      async function sendvid(u) {
        const page = await getText(u, "https://sendvid.com/");
        const m = page.text.match(/<source[^>]+src=["']([^"']+)["']/i) || page.text.match(/og:video(?::url)?["'][^>]*content=["']([^"']+)["']/i);
        return m ? { url: decodeEnt(m[1]), type: "mp4", referer: "https://sendvid.com/" } : null;
      }
      async function specific(u, host) {
        if (/streamtape|strtape|strcloud|tapecontent|streamadblock|shavetape|stape\./i.test(host)) return streamtape(u);
        if (/dood|d0+o+d|dsvplay|ds2play|playmogo|vide0\.net|do7go|myvidplay/i.test(host)) return doodstream(u);
        if (/voe|jilliandescribecompany|lauradaydo|diananatureforeign|mikaylaarealike|jonathansmoney|donaldlineelse/i.test(host)) return voe(u);
        if (/(^|\.)ok\.ru$|odnoklassniki/i.test(host)) return okru(u);
        if (/(^|\.)vk\.com$|vkvideo\.ru/i.test(host)) return vk(u);
        if (/drive\.google\.com|docs\.google\.com/i.test(host)) return gdrive(u);
        if (/mp4upload/i.test(host)) return mp4upload(u);
        if (/sibnet/i.test(host)) return sibnet(u);
        if (/yourupload/i.test(host)) return yourupload(u);
        if (/pixeldrain/i.test(host)) return pixeldrain(u);
        if (/sendvid/i.test(host)) return sendvid(u);
        return null;
      }
      function scanPage(html, base) {
        let blob = "";
        try {
          blob = unpackAll(html);
        } catch {
        }
        blob = cleanEsc(blob + "\n" + html);
        for (const m of blob.matchAll(/atob\(\s*['"]([A-Za-z0-9+/=]{16,})['"]\s*\)/g)) {
          try {
            blob += "\n" + Buffer.from(m[1], "base64").toString("utf8");
          } catch {
          }
        }
        const cand = extractCandidates(blob);
        for (const m of blob.matchAll(/(?:\bfile|\bsrc|\bsource|\burl|\bvideo_url|\bhls)\s*[:=]\s*["']([^"']+\.(?:webm|mkv)[^"']*)["']/gi)) cand.mp4.push(normalizeUrl(m[1]));
        for (const m of blob.matchAll(/<(?:source|video)[^>]+src=["']([^"']+)["']/gi)) {
          try {
            const abs = new URL(decodeEnt(m[1]), base).href;
            if (MEDIA_RE.test(abs)) (/\.m3u8/i.test(abs) ? cand.m3u8 : cand.mp4).push(abs);
          } catch {
          }
        }
        for (const m of blob.matchAll(/<meta[^>]+(?:og:video(?::url|:secure_url)?)["'][^>]+content=["']([^"']+)["']/gi)) {
          try {
            const abs = new URL(decodeEnt(m[1]), base).href;
            if (MEDIA_RE.test(abs)) (/\.m3u8/i.test(abs) ? cand.m3u8 : cand.mp4).push(abs);
          } catch {
          }
        }
        const iframes = [];
        for (const m of html.matchAll(/<iframe[^>]+src=["']([^"']+)["']/gi)) {
          try {
            const abs = new URL(decodeEnt(m[1]), base).href;
            if (/^https?:/i.test(abs) && !AD_HOST.test(abs)) iframes.push(abs);
          } catch {
          }
        }
        for (const m of blob.matchAll(/https?:\/\/[^"'\s\\<>]+\/(?:e|embed|embed-[^"'\s\\<>]*|v|player)\/[A-Za-z0-9_-]{6,}[^"'\s\\<>]*/g)) if (!AD_HOST.test(m[0])) iframes.push(m[0]);
        const uniq = (a) => [...new Set(a.filter(Boolean))];
        return { m3u8: uniq(cand.m3u8), mp4: uniq(cand.mp4), iframes: uniq(iframes) };
      }
      async function deep(u, depth, seen, ref) {
        let page;
        try {
          page = await getText(u, ref || originOf(u));
        } catch {
          return null;
        }
        const referer = originOf(page.url);
        const s = scanPage(page.text, page.url);
        s.m3u8 = s.m3u8.filter((x) => /^https?:/i.test(x));
        s.mp4 = s.mp4.filter((x) => /^https?:/i.test(x));
        const hlsOk = await firstWorking(s.m3u8, referer);
        if (hlsOk) return { url: hlsOk, type: "hls", referer };
        const mp4Ok = await firstWorking(s.mp4, referer);
        if (mp4Ok) return { url: mp4Ok, type: "mp4", referer };
        const any = s.m3u8[0] || s.mp4[0];
        if (any) return { url: any, type: typeOf(any), referer, unverified: true };
        for (const f of s.iframes.slice(0, 4)) {
          if (seen.has(f)) continue;
          const r = await resolve(f, depth + 1, seen, page.url);
          if (r) return r;
        }
        return null;
      }
      async function resolve(input, depth = 0, seen = /* @__PURE__ */ new Set(), ref = "") {
        if (!input || depth > 3) return null;
        let u = String(input).trim();
        if (u.startsWith("//")) u = "https:" + u;
        let host;
        try {
          host = hostOf(u);
          if (!host) return null;
        } catch {
          return null;
        }
        if (seen.has(u)) return null;
        seen.add(u);
        if (MEDIA_RE.test(u)) return { url: u, type: typeOf(u), referer: ref ? originOf(ref) : "" };
        let r = null;
        try {
          r = await specific(u, host);
        } catch {
          r = null;
        }
        if (r && r.url) return r;
        try {
          r = await resolveHost(u);
        } catch {
          r = null;
        }
        if (r && r.url) return r;
        try {
          return await deep(u, depth, seen, ref);
        } catch {
          return null;
        }
      }
      module.exports = { resolve, probe, scanPage };
    }
  });

  // bridge/stub-url.js
  var require_stub_url = __commonJS({
    "bridge/stub-url.js"(exports, module) {
      module.exports = require_node_stubs().url;
    }
  });

  // bridge/stub-crypto.js
  var require_stub_crypto = __commonJS({
    "bridge/stub-crypto.js"(exports, module) {
      module.exports = require_node_stubs().crypto;
    }
  });

  // bridge/stub-discord.js
  var require_stub_discord = __commonJS({
    "bridge/stub-discord.js"(exports, module) {
      module.exports = { connect() {
      }, set() {
      }, setEnabled() {
      }, stop() {
      } };
    }
  });

  // ../main.js
  var require_main = __commonJS({
    "../main.js"() {
      var { app, BrowserWindow, ipcMain, shell, Notification, Tray, Menu, nativeImage, safeStorage, protocol } = require_electron_mock();
      protocol.registerSchemesAsPrivileged([{ scheme: "mgimg", privileges: { standard: true, secure: true, supportFetchAPI: true, bypassCSP: true } }]);
      var path = require_path_browserify();
      var os = require_stub_os();
      var http = require_stub_http();
      var { spawn } = require_stub_child_process();
      var WebTorrent = require_stub_webtorrent();
      app.commandLine.appendSwitch("disk-cache-size", String(500 * 1024 * 1024));
      var MEMO_TTL = { "addon:get": 3e5, "addon:text": 3e5, "ar:episodes": 6e5, "ar:streams": 42e4, "ar:direct": 42e4, "web:html": 3e5, "sd:catalog": 3e5, "sd:meta": 6e5, "sd:streams": 3e5 };
      var memoOk = (v) => v != null && !(Array.isArray(v) && !v.length) && !(v && Array.isArray(v.streams) && !v.streams.length);
      var _ipcHandle = ipcMain.handle.bind(ipcMain);
      ipcMain.handle = (ch, fn) => {
        const ttl = MEMO_TTL[ch];
        if (!ttl) return _ipcHandle(ch, fn);
        const store = /* @__PURE__ */ new Map(), inflight = /* @__PURE__ */ new Map();
        return _ipcHandle(ch, (e, ...args) => {
          const k = JSON.stringify(args), hit = store.get(k);
          if (hit && Date.now() - hit.t < ttl) return hit.v;
          if (inflight.has(k)) return inflight.get(k);
          const p = (async () => {
            try {
              const v = await fn(e, ...args);
              if (memoOk(v)) {
                store.set(k, { t: Date.now(), v });
                if (store.size > 150) store.delete(store.keys().next().value);
              }
              return v;
            } catch (err) {
              if (hit) return hit.v;
              throw err;
            } finally {
              inflight.delete(k);
            }
          })();
          inflight.set(k, p);
          return p;
        });
      };
      var mainWin = null;
      var tray = null;
      var quitting = false;
      var hintShown = false;
      var bg = { keep: true, autostart: false };
      function showMain() {
        const w = mainWin;
        if (!w) return createWindow();
        if (w.isMinimized()) w.restore();
        w.show();
        w.focus();
      }
      function makeTray() {
        if (tray) return;
        try {
          tray = new Tray(nativeImage.createFromPath(path.join("/", "assets", "icon.png")).resize({ width: 16, height: 16 }));
          tray.setToolTip("SUNanime");
          tray.setContextMenu(Menu.buildFromTemplate([
            { label: "\u0641\u062A\u062D SUNanime", click: showMain },
            { type: "separator" },
            { label: "\u0625\u063A\u0644\u0627\u0642 \u0646\u0647\u0627\u0626\u064A", click: () => {
              quitting = true;
              app.quit();
            } }
          ]));
          tray.on("click", showMain);
        } catch (e) {
          console.log("[tray]", e.message);
        }
      }
      function createWindow() {
        const win = new BrowserWindow({
          width: 1280,
          height: 820,
          minWidth: 420,
          minHeight: 360,
          title: "SUNanime",
          icon: path.join("/", "assets", "icon.png"),
          backgroundColor: "#07060c",
          frame: false,
          autoHideMenuBar: true,
          show: !process.argv.includes("--hidden"),
          webPreferences: { preload: path.join("/", "preload.js"), contextIsolation: true, backgroundThrottling: false }
        });
        mainWin = win;
        win.on("close", (e) => {
          if (bg.keep && !quitting) {
            e.preventDefault();
            win.hide();
            win.webContents.send("app:hidden");
            if (!hintShown && Notification.isSupported()) {
              hintShown = true;
              new Notification({ title: "SUNanime", body: "\u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0645\u0627 \u0632\u0627\u0644 \u064A\u0639\u0645\u0644 \u0641\u064A \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0644\u064A\u0635\u0644\u0643 \u0625\u0634\u0639\u0627\u0631 \u0628\u0627\u0644\u062D\u0644\u0642\u0627\u062A \u0627\u0644\u062C\u062F\u064A\u062F\u0629. \u064A\u0645\u0643\u0646\u0643 \u0641\u062A\u062D\u0647 \u0623\u0648 \u0625\u063A\u0644\u0627\u0642\u0647 \u0646\u0647\u0627\u0626\u064A\u0627\u064B \u0645\u0646 \u0623\u064A\u0642\u0648\u0646\u0629 \u0627\u0644\u0640 tray.", icon: path.join("/", "assets", "icon.png") }).show();
            }
          }
        });
        const zf = path.join(app.getPath("userData"), "zoom.json");
        let zoom = 1;
        try {
          zoom = Number(JSON.parse(require_stub_fs().readFileSync(zf, "utf8")).z) || 1;
        } catch {
        }
        const setZoom = (z) => {
          zoom = Math.min(2, Math.max(0.5, Math.round(z * 20) / 20));
          win.webContents.setZoomFactor(zoom);
          try {
            require_stub_fs().writeFileSync(zf, JSON.stringify({ z: zoom }));
          } catch {
          }
        };
        win.webContents.on("did-finish-load", () => win.webContents.setZoomFactor(zoom));
        win.webContents.on("before-input-event", (e, i) => {
          if (i.type !== "keyDown" || !(i.control || i.meta)) return;
          if (i.key === "+" || i.key === "=") {
            setZoom(zoom + 0.1);
            e.preventDefault();
          } else if (i.key === "-" || i.key === "_") {
            setZoom(zoom - 0.1);
            e.preventDefault();
          } else if (i.key === "0") {
            setZoom(1);
            e.preventDefault();
          }
        });
        win.webContents.on("zoom-changed", (_e, dir) => setZoom(zoom + (dir === "in" ? 0.1 : -0.1)));
        ipcMain.removeHandler("zoom:get");
        ipcMain.removeHandler("zoom:set");
        ipcMain.handle("zoom:get", () => zoom);
        ipcMain.handle("zoom:set", (_e, z) => {
          setZoom(Number(z) || 1);
          return zoom;
        });
        win.setMenuBarVisibility(false);
        win.webContents.on("console-message", (...a) => console.log("[renderer]", a[2]));
        win.webContents.on("did-fail-load", (_e, code, desc) => console.log("[load failed]", code, desc));
        win.webContents.on("before-input-event", (e, i) => {
          if (i.type === "keyDown" && i.key === "F12") win.webContents.toggleDevTools();
        });
        win.loadFile("index.html");
      }
      ipcMain.handle("addon:get", async (_e, url) => {
        if (!/^https?:\/\//i.test(url)) throw new Error("\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        const res = await fetch(url, { headers: { "User-Agent": "SUNanime" } });
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      });
      var CARDS_SITE = String(process.env.CARDS_SITE || "https://anime-cards-iei9.onrender.com").replace(/\/+$/, "");
      var sessFile = () => path.join(app.getPath("userData"), "cards-session.bin");
      function readSid() {
        try {
          const raw = require_stub_fs().readFileSync(sessFile());
          return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : raw.toString("utf8");
        } catch {
          return "";
        }
      }
      function saveSid(sid) {
        try {
          if (!sid) return require_stub_fs().rmSync(sessFile(), { force: true });
          require_stub_fs().writeFileSync(sessFile(), safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(sid) : Buffer.from(sid, "utf8"));
        } catch (e) {
          console.log("[acct] save failed", e.message);
        }
      }
      var absUrl = (u) => {
        if (u && typeof u === "object") u = u.url || u.src || u.path || "";
        u = typeof u === "string" || typeof u === "number" ? String(u).trim() : "";
        if (!u) return "";
        if (/^https?:\/\//i.test(u) || /^data:image\//i.test(u)) return u;
        return CARDS_SITE + (u.startsWith("/") ? "" : "/") + u;
      };
      async function fetchMe(sid) {
        const r = await fetch(CARDS_SITE + "/api/me", { headers: { Cookie: "sid=" + sid, "User-Agent": "SUNanime" }, signal: AbortSignal.timeout(15e3) });
        if (r.status === 401) return null;
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        const u = j && j.user;
        if (!u) return null;
        return { username: String(u.username || ""), pts: Number(u.pts) || 0, pic: absUrl(u.pic || u.avatar || "") };
      }
      ipcMain.handle("acct:me", async () => {
        const sid = readSid();
        if (!sid) return { user: null };
        try {
          const user = await fetchMe(sid);
          if (!user) saveSid("");
          return { user };
        } catch (e) {
          return { user: null, offline: true, error: e.message };
        }
      });
      ipcMain.handle("acct:login", async (_e, { username, password }) => {
        const r = await fetch(CARDS_SITE + "/auth/loginpw", {
          method: "POST",
          headers: { "Content-Type": "application/json", "User-Agent": "SUNanime" },
          body: JSON.stringify({ username: String(username || "").trim(), password: String(password || "") }),
          signal: AbortSignal.timeout(2e4)
        }).catch(() => {
          throw new Error("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0645\u0648\u0642\u0639 \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A");
        });
        if (r.status === 429) throw new Error("\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629\u060C \u062C\u0631\u0651\u0628 \u0628\u0639\u062F \u0642\u0644\u064A\u0644");
        if (r.status === 401) throw new Error("\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629");
        if (!r.ok) throw new Error("\u062E\u0637\u0623 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639 (" + r.status + ")");
        const ck = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map((c) => /(?:^|[\s;])sid=([^;]+)/.exec(c)).find(Boolean);
        if (!ck) throw new Error("\u0644\u0645 \u064A\u064F\u0631\u062C\u0639 \u0627\u0644\u0645\u0648\u0642\u0639 \u062C\u0644\u0633\u0629");
        saveSid(ck[1]);
        const user = await fetchMe(ck[1]);
        if (!user) {
          saveSid("");
          throw new Error("\u0641\u0634\u0644 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644");
        }
        return { user };
      });
      ipcMain.handle("acct:logout", async () => {
        const sid = readSid();
        saveSid("");
        if (sid) fetch(CARDS_SITE + "/auth/logout", { headers: { Cookie: "sid=" + sid }, redirect: "manual" }).catch(() => {
        });
        return true;
      });
      ipcMain.handle("acct:site", () => CARDS_SITE);
      ipcMain.handle("sync:get", async () => {
        const sid = readSid();
        if (!sid) return null;
        const r = await fetch(CARDS_SITE + "/api/wa/sync", { headers: { Cookie: "sid=" + sid }, signal: AbortSignal.timeout(2e4) });
        if (r.status === 401) {
          saveSid("");
          return null;
        }
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
      ipcMain.handle("sync:put", async (_e, body) => {
        const sid = readSid();
        if (!sid) return null;
        const r = await fetch(CARDS_SITE + "/api/wa/sync", { method: "POST", headers: { "Content-Type": "application/json", Cookie: "sid=" + sid }, body: JSON.stringify(body), signal: AbortSignal.timeout(2e4) });
        if (r.status === 401) {
          saveSid("");
          return null;
        }
        if (r.status !== 409 && !r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
      var winOf = (e) => BrowserWindow.fromWebContents(e.sender);
      ipcMain.handle("win:min", (e) => winOf(e).minimize());
      ipcMain.handle("win:close", (e) => winOf(e).close());
      ipcMain.handle("win:max", (e) => {
        const w = winOf(e), was = w.isMaximized();
        was ? w.unmaximize() : w.maximize();
        return !was;
      });
      ipcMain.handle("wp:name", () => os.hostname());
      ipcMain.handle("wp:fs", (e, on) => {
        const w = winOf(e);
        if (!w) return false;
        if (on) {
          w.show();
          w.focus();
        }
        w.setFullScreen(!!on);
        return true;
      });
      ipcMain.handle("open:external", (_e, url) => {
        if (/^(https?|magnet):/i.test(url)) return shell.openExternal(url);
      });
      var UPDATE_REPO = process.env.UPDATE_REPO || "";
      ipcMain.handle("app:version", () => app.getVersion());
      var UPDATE_VERSION_LINK = process.env.UPDATE_VERSION_LINK || "";
      var UPDATE_DOWNLOAD_LINK = process.env.UPDATE_DOWNLOAD_LINK || "";
      var driveId = (v) => {
        v = String(v || "").trim();
        const m = v.match(/\/d\/([\w-]{10,})/) || v.match(/[?&]id=([\w-]{10,})/) || v.match(/^([\w-]{20,})$/);
        return m ? m[1] : "";
      };
      var driveDl = (v) => {
        const id = driveId(v);
        return id ? "https://drive.google.com/uc?export=download&confirm=t&id=" + encodeURIComponent(id) : /^https?:/i.test(v) ? v : "";
      };
      var DEFAULT_UPDATE_FOLDER = "";
      var UPDATE_FOLDER_LINK = process.env.UPDATE_FOLDER_LINK || DEFAULT_UPDATE_FOLDER;
      var folderId = (v) => {
        const m = String(v || "").match(/folders\/([\w-]{10,})/);
        return m ? m[1] : "";
      };
      var unesc = (t) => String(t || "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/<[^>]+>/g, "").trim();
      async function folderFiles(fid) {
        const r = await fetch("https://drive.google.com/embeddedfolderview?id=" + fid + "&t=" + Date.now(), { headers: { "User-Agent": UA, "Accept-Language": "en" }, signal: AbortSignal.timeout(15e3) });
        if (!r.ok) return [];
        const html = await r.text(), out = [], seen = /* @__PURE__ */ new Set();
        const re = /(?:id="entry-|\/file\/d\/)([\w-]{20,})/g;
        let m;
        while (m = re.exec(html)) {
          if (seen.has(m[1])) continue;
          seen.add(m[1]);
          const chunk = html.slice(m.index, m.index + 1500);
          const t = chunk.match(/flip-entry-title[^>]*>([^<]+)</) || chunk.match(/title="([^"]+)"/);
          if (t) out.push({ id: m[1], name: unesc(t[1]) });
        }
        return out;
      }
      async function driveFolderUpdate() {
        const fid = folderId(UPDATE_FOLDER_LINK);
        if (!fid) return null;
        try {
          const files = await folderFiles(fid);
          const num = (n) => {
            const m = String(n).match(/\d+(?:\.\d+){1,3}/);
            return m ? m[0] : "";
          };
          const cmp = (a, b) => {
            const x = a.split(".").map(Number), y = b.split(".").map(Number);
            for (let i = 0; i < 4; i++) {
              if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
            }
            return 0;
          };
          const exes = files.filter((f) => /\.exe$/i.test(f.name) && num(f.name)).sort((p, q) => cmp(num(q.name), num(p.name)));
          const exe = exes[0] || files.find((f) => /\.exe$/i.test(f.name));
          let tag = exe ? num(exe.name) : "", notes = "";
          if (!tag) {
            const vf = files.find((f) => /^version.*\.(txt|json)$/i.test(f.name)) || files.find((f) => /\.(txt|json)$/i.test(f.name));
            if (vf) {
              const r = await fetch("https://drive.google.com/uc?export=download&id=" + vf.id + "&t=" + Date.now(), { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15e3) });
              if (r.ok) {
                const txt = (await r.text()).replace(/^\uFEFF/, "").trim();
                if (txt.startsWith("{")) {
                  try {
                    const j = JSON.parse(txt);
                    tag = String(j.version || j.tag || "");
                    notes = j.notes || "";
                  } catch {
                  }
                } else tag = num(txt);
              }
            }
          }
          if (!tag) return null;
          const dl = exe ? "https://drive.google.com/uc?export=download&confirm=t&id=" + exe.id : UPDATE_FOLDER_LINK;
          return { tag, name: notes, url: dl, download: dl };
        } catch {
          return null;
        }
      }
      async function driveUpdate() {
        const f = await driveFolderUpdate();
        if (f) return f;
        const id = driveId(UPDATE_VERSION_LINK);
        if (!id) return null;
        try {
          const r = await fetch("https://drive.google.com/uc?export=download&id=" + id + "&t=" + Date.now(), { headers: { "User-Agent": "SUNanime" }, signal: AbortSignal.timeout(15e3) });
          if (!r.ok) return null;
          const txt = (await r.text()).replace(/^\uFEFF/, "").trim();
          let tag = "", dl = "", notes = "";
          if (txt.startsWith("{")) {
            const j = JSON.parse(txt);
            tag = String(j.version || j.tag || "");
            dl = driveDl(j.url || j.file || "");
            notes = j.notes || "";
          } else {
            const m = txt.match(/\d+(?:\.\d+){1,3}/);
            tag = m ? m[0] : "";
          }
          if (!tag) return null;
          dl = dl || driveDl(UPDATE_DOWNLOAD_LINK);
          return { tag, name: notes, url: dl, download: dl };
        } catch {
          return null;
        }
      }
      ipcMain.handle("announce:get", async () => {
        try {
          const fid = folderId(UPDATE_FOLDER_LINK);
          if (!fid) return "";
          const files = await folderFiles(fid);
          const f = files.find((x) => /^an+ou?n?ce(ment)?s?(\.txt)?$/i.test(String(x.name).trim()));
          if (!f) return "";
          const r = await fetch("https://drive.google.com/uc?export=download&confirm=t&id=" + encodeURIComponent(f.id) + "&t=" + Date.now(), { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15e3) });
          if (!r.ok) return "";
          return (await r.text()).replace(/^\uFEFF/, "").trim().slice(0, 1200);
        } catch {
          return "";
        }
      });
      ipcMain.handle("update:check", async () => {
        const d = await driveUpdate();
        if (d) return d;
        if (!/^[\w.-]+\/[\w.-]+$/.test(UPDATE_REPO)) return null;
        try {
          const r = await fetch("https://api.github.com/repos/" + UPDATE_REPO + "/releases/latest", { headers: { "User-Agent": "SUNanime", Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(15e3) });
          if (!r.ok) return null;
          const j = await r.json();
          const exe = (j.assets || []).find((x) => /\.exe$/i.test(x.name));
          return { tag: String(j.tag_name || ""), name: j.name || "", url: j.html_url, download: exe ? exe.browser_download_url : "" };
        } catch {
          return null;
        }
      });
      var updating = false;
      ipcMain.handle("update:install", async (e, url) => {
        if (updating) return { ok: false, error: "busy" };
        if (process.platform !== "win32") return { ok: false, error: "win-only" };
        const fsx = require_stub_fs(), dest = path.join(os.tmpdir(), "SUNanime-Update.exe");
        const send = (p) => {
          try {
            e.sender.send("update:progress", p);
          } catch {
          }
        };
        updating = true;
        try {
          let u = String(url || "");
          const m = u.match(/[?&]id=([\w-]{10,})/) || u.match(/\/d\/([\w-]{10,})/);
          if (m) u = "https://drive.usercontent.google.com/download?id=" + m[1] + "&export=download&confirm=t";
          if (!/^https:\/\//i.test(u)) throw new Error("\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
          let res = await fetch(u, { headers: { "User-Agent": UA }, redirect: "follow" });
          if (/text\/html/i.test(res.headers.get("content-type") || "")) {
            const html = await res.text();
            const act = (html.match(/<form[^>]*action="([^"]+)"/) || [])[1];
            if (!act) throw new Error("\u0644\u0645 \u064A\u0633\u0645\u062D Drive \u0628\u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u2014 \u062A\u0623\u0643\u062F \u0623\u0646 \u0627\u0644\u0645\u0644\u0641 \u0645\u0634\u0627\u0631\u0643 \xAB\u0623\u064A \u0634\u062E\u0635 \u0645\u0639\u0647 \u0627\u0644\u0631\u0627\u0628\u0637\xBB");
            const q = new URLSearchParams();
            for (const h of html.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
              const n = (h[0].match(/name="([^"]+)"/) || [])[1], v = (h[0].match(/value="([^"]*)"/) || [])[1];
              if (n) q.set(n, v || "");
            }
            res = await fetch(act.replace(/&amp;/g, "&") + (act.includes("?") ? "&" : "?") + q.toString(), { headers: { "User-Agent": UA }, redirect: "follow" });
          }
          if (!res.ok || !res.body) throw new Error("HTTP " + res.status);
          if (/text\/html/i.test(res.headers.get("content-type") || "")) throw new Error("Drive \u0631\u062C\u0651\u0639 \u0635\u0641\u062D\u0629 \u0628\u062F\u0644 \u0627\u0644\u0645\u0644\u0641");
          const total = Number(res.headers.get("content-length")) || 0;
          const out = fsx.createWriteStream(dest);
          let got = 0, last = 0;
          for await (const chunk of res.body) {
            if (!out.write(chunk)) await new Promise((r) => out.once("drain", r));
            got += chunk.length;
            if (Date.now() - last > 250) {
              last = Date.now();
              send({ got, total });
            }
          }
          await new Promise((r) => out.end(r));
          if (got < 5 * 1024 * 1024) throw new Error("\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0645\u062D\u0645\u0651\u0644 \u0635\u063A\u064A\u0631 \u062C\u062F\u0627\u064B (\u0644\u064A\u0633 exe \u0635\u062D\u064A\u062D\u0627\u064B)");
          const exeVer = await new Promise((r) => require_stub_child_process().execFile("powershell", ["-NoProfile", "-Command", `(Get-Item -LiteralPath '${dest.replace(/'/g, "''")}').VersionInfo.ProductVersion`], { timeout: 8e3, windowsHide: true }, (er, out2) => r(er ? "" : String(out2).trim())));
          const vm = exeVer.match(/\d+(?:\.\d+){1,3}/);
          const nv = (a, b) => {
            const x = a.split(".").map(Number), y = b.split(".").map(Number);
            for (let i = 0; i < 4; i++) {
              if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
            }
            return false;
          };
          if (vm && !nv(vm[0], app.getVersion())) throw new Error("\u0625\u0635\u062F\u0627\u0631 \u0645\u0644\u0641 \u0627\u0644\u0640 exe \u0641\u064A Drive \u0647\u0648 " + vm[0] + " (\u0627\u0644\u062D\u0627\u0644\u064A " + app.getVersion() + "). \u063A\u064A\u0651\u0631 version \u0641\u064A package.json \u0625\u0644\u0649 \u0631\u0642\u0645 \u0623\u0643\u0628\u0631\u060C \u062B\u0645 \u0623\u0639\u062F \u0627\u0644\u0628\u0646\u0627\u0621 \u0648\u0627\u0631\u0641\u0639 \u0627\u0644\u0640 exe \u0627\u0644\u062C\u062F\u064A\u062F.");
          send({ got, total: got, done: true });
          const bat = path.join(os.tmpdir(), "sunanime-update.cmd"), log = path.join(os.tmpdir(), "sunanime-update.log");
          fsx.writeFileSync(bat, ["@echo off", "ping 127.0.0.1 -n 4 >nul", `echo start %date% %time% > "${log}"`, `"${dest}" /S --updated >> "${log}" 2>&1`, `echo exit=%errorlevel% >> "${log}"`, "ping 127.0.0.1 -n 3 >nul", `start "" "${process.execPath}"`].join("\r\n") + "\r\n");
          spawn("cmd.exe", ["/c", bat], { detached: true, stdio: "ignore", windowsHide: true }).unref();
          setTimeout(() => {
            quitting = true;
            stopTorrent();
            stopTranscode();
            app.exit(0);
          }, 600);
          return { ok: true };
        } catch (err) {
          updating = false;
          return { ok: false, error: String(err && err.message || err) };
        }
      });
      ipcMain.handle("addon:text", async (_e, url) => {
        if (!/^https?:\/\//i.test(url)) throw new Error("\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        const res = await fetch(url, { headers: { "User-Agent": "SUNanime" } });
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.text();
      });
      ipcMain.handle("translate", async (_e, text) => {
        const u = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=" + encodeURIComponent(String(text).slice(0, 1800));
        const r = await fetch(u);
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        return j[0].map((x) => x[0]).join("");
      });
      ipcMain.handle("anilist:info", async (_e, title) => {
        const query = "query($s:String){Page(perPage:6){media(search:$s,type:ANIME,sort:SEARCH_MATCH){id format status episodes title{romaji english native} synonyms nextAiringEpisode{episode airingAt}}}}";
        const r = await fetch("https://graphql.anilist.co", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ query, variables: { s: String(title).slice(0, 200) } }),
          signal: AbortSignal.timeout(8e3)
        });
        if (!r.ok) throw new Error("AniList HTTP " + r.status);
        const j = await r.json();
        return j.data && j.data.Page && j.data.Page.media || [];
      });
      ipcMain.handle("anilist:desc", async (_e, names) => {
        const nz = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, "");
        const same = (a, b) => {
          if (!a || !b) return false;
          if (a === b) return true;
          const [sh, lo] = a.length < b.length ? [a, b] : [b, a];
          return sh.length >= 6 && lo.includes(sh) && sh.length / lo.length >= 0.7;
        };
        const list = [...new Set((names || []).map((n) => String(n || "").trim()).filter(Boolean))].slice(0, 3);
        const want = list.map(nz).filter(Boolean);
        const query = "query($s:String){Page(perPage:8){media(search:$s,type:ANIME,sort:SEARCH_MATCH){id title{romaji english native} synonyms description(asHtml:false) averageScore siteUrl}}}";
        for (const n of list) {
          for (let k = 0; k < 2; k++) {
            let r;
            try {
              r = await fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ query, variables: { s: n.slice(0, 200) } }), signal: AbortSignal.timeout(9e3) });
            } catch {
              break;
            }
            if (r.status === 429) {
              await new Promise((ok2) => setTimeout(ok2, 1500));
              continue;
            }
            if (!r.ok) break;
            const j = await r.json();
            const media = j.data && j.data.Page && j.data.Page.media || [];
            const a = media.find((x) => [x.title && x.title.romaji, x.title && x.title.english, x.title && x.title.native, ...x.synonyms || []].map(nz).some((t) => want.some((w) => same(t, w))));
            if (a && a.description) {
              const text = String(a.description).replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\(Source:[^)]*\)/gi, "").replace(/\[Written by[^\]]*\]/gi, "").replace(/\n{2,}/g, "\n").trim();
              if (text) return { description: text, score: a.averageScore ? (a.averageScore / 10).toFixed(1) : "", url: a.siteUrl || "" };
            }
            break;
          }
        }
        return null;
      });
      var REL_AR = { PREQUEL: "\u0627\u0644\u062C\u0632\u0621 \u0627\u0644\u0633\u0627\u0628\u0642", SEQUEL: "\u0627\u0644\u062C\u0632\u0621 \u0627\u0644\u062A\u0627\u0644\u064A", PARENT: "\u0627\u0644\u0642\u0635\u0629 \u0627\u0644\u0623\u0635\u0644\u064A\u0629", SIDE_STORY: "\u0642\u0635\u0629 \u062C\u0627\u0646\u0628\u064A\u0629", SPIN_OFF: "\u0633\u0628\u064A\u0646 \u0623\u0648\u0641", ALTERNATIVE: "\u0646\u0633\u062E\u0629 \u0628\u062F\u064A\u0644\u0629", SUMMARY: "\u0645\u0644\u062E\u0635", ADAPTATION: "\u0627\u0642\u062A\u0628\u0627\u0633" };
      var relCache = /* @__PURE__ */ new Map();
      ipcMain.handle("anilist:related", async (_e, names) => {
        const nz = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, "");
        const list = [...new Set((names || []).map((n) => String(n || "").trim()).filter(Boolean))].slice(0, 3);
        const key = list.join("|");
        if (!key) return [];
        if (relCache.has(key)) return relCache.get(key);
        const T = "title{romaji english native} coverImage{large} format";
        const query = "query($s:String){Page(perPage:6){media(search:$s,type:ANIME,sort:SEARCH_MATCH){id title{romaji english native} synonyms relations{edges{relationType node{id type " + T + "}}} recommendations(sort:RATING_DESC,perPage:14){nodes{mediaRecommendation{id " + T + "}}}}}}";
        const want = list.map(nz).filter(Boolean);
        const same = (a, b) => a && b && (a === b || Math.min(a.length, b.length) >= 6 && (a.includes(b) || b.includes(a)));
        for (const n of list) {
          let j;
          try {
            const r = await fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ query, variables: { s: n.slice(0, 200) } }), signal: AbortSignal.timeout(1e4) });
            if (!r.ok) continue;
            j = await r.json();
          } catch {
            continue;
          }
          const media = j.data && j.data.Page && j.data.Page.media || [];
          const a = media.find((x) => [x.title && x.title.romaji, x.title && x.title.english, x.title && x.title.native, ...x.synonyms || []].map(nz).some((t) => want.some((w) => same(t, w))));
          if (!a) continue;
          const out = [], seen = /* @__PURE__ */ new Set([a.id]);
          const push = (node, kind, rel) => {
            if (!node || seen.has(node.id)) return;
            seen.add(node.id);
            const t = node.title || {};
            out.push({ id: node.id, kind, rel, title: t.english || t.romaji || t.native || "", alt: [t.romaji, t.english, t.native].filter(Boolean), cover: node.coverImage && node.coverImage.large || "", format: node.format || "" });
          };
          const order = ["PREQUEL", "SEQUEL", "PARENT", "SIDE_STORY", "SPIN_OFF", "ALTERNATIVE", "SUMMARY"];
          (a.relations && a.relations.edges || []).filter((e) => e.node && e.node.type === "ANIME" && REL_AR[e.relationType] && e.relationType !== "ADAPTATION").sort((x, y) => order.indexOf(x.relationType) - order.indexOf(y.relationType)).forEach((e) => push(e.node, "part", REL_AR[e.relationType]));
          (a.recommendations && a.recommendations.nodes || []).forEach((n2) => push(n2.mediaRecommendation, "sim", "\u0645\u0634\u0627\u0628\u0647"));
          relCache.set(key, out);
          if (relCache.size > 80) relCache.delete(relCache.keys().next().value);
          return out;
        }
        return [];
      });
      async function coverFor(name) {
        name = String(name || "").trim().slice(0, 200);
        if (!name) return "";
        const J = async (u, o) => {
          const r = await fetch(u, { ...o || {}, signal: AbortSignal.timeout(8e3) });
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        };
        try {
          const q = "query($s:String){Page(perPage:1){media(search:$s,type:ANIME,sort:SEARCH_MATCH){coverImage{extraLarge large}}}}";
          const j = await J("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ query: q, variables: { s: name } }) });
          const c = j && j.data && j.data.Page.media[0] && j.data.Page.media[0].coverImage;
          if (c && (c.extraLarge || c.large)) return c.extraLarge || c.large;
        } catch {
        }
        try {
          const j = await J("https://kitsu.io/api/edge/anime?page%5Blimit%5D=1&filter%5Btext%5D=" + encodeURIComponent(name), { headers: { Accept: "application/vnd.api+json" } });
          const im = j && j.data && j.data[0] && j.data[0].attributes.posterImage;
          if (im && (im.large || im.original)) return im.large || im.original;
        } catch {
        }
        try {
          const j = await J("https://api.jikan.moe/v4/anime?limit=1&q=" + encodeURIComponent(name));
          const im = j && j.data && j.data[0] && j.data[0].images && j.data[0].images.jpg;
          if (im && (im.large_image_url || im.image_url)) return im.large_image_url || im.image_url;
        } catch {
        }
        return "";
      }
      ipcMain.handle("anilist:cover", (_e, name) => coverFor(name));
      ipcMain.handle("anilist:chars", async (_e, id) => {
        const query = "query($id:Int){Media(id:$id,type:ANIME){characters(sort:[ROLE,FAVOURITES_DESC],perPage:4){edges{role node{id name{full native} image{large medium} description(asHtml:false) gender age dateOfBirth{month day} bloodType favourites}}}}}";
        const r = await fetch("https://graphql.anilist.co", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ query, variables: { id: Number(id) } }),
          signal: AbortSignal.timeout(9e3)
        });
        if (!r.ok) throw new Error("AniList HTTP " + r.status);
        const j = await r.json();
        const edges = j.data && j.data.Media && j.data.Media.characters && j.data.Media.characters.edges || [];
        const clean = (t) => String(t || "").replace(/~!.*?!~/gs, "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/__([^_]+)__/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\n{2,}/g, "\n").trim();
        return edges.map((e) => {
          const n = e.node, d = n.dateOfBirth || {};
          let desc = clean(n.description);
          if (desc.length > 600) desc = desc.slice(0, 600).replace(/\s+\S*$/, "") + "\u2026";
          return { id: n.id, name: n.name.full || n.name.native || "", native: n.name.native || "", role: e.role, img: n.image && (n.image.large || n.image.medium) || "", desc, gender: n.gender || "", age: n.age || "", bday: d.month && d.day ? d.day + "/" + d.month : "", blood: n.bloodType || "", fav: n.favourites || 0 };
        }).filter((c) => c.name && c.img);
      });
      var wdGet = async (url, ms = 12e3) => {
        const r = await fetch(url, { headers: { "User-Agent": "SUNanime/1.0 (desktop app)", Accept: "application/json" }, signal: AbortSignal.timeout(ms) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      };
      var WDAPI = "https://www.wikidata.org/w/api.php";
      var wdEntities = async (ids, props, langs = "ar|en|tr") => {
        const out = {};
        for (let i = 0; i < ids.length; i += 40) {
          const j = await wdGet(WDAPI + "?action=wbgetentities&format=json&origin=*&ids=" + ids.slice(i, i + 40).join("|") + "&props=" + props + "&languages=" + langs);
          Object.assign(out, j.entities || {});
        }
        return out;
      };
      var wdClaimIds = (e, p) => (e && e.claims && e.claims[p] || []).map((c) => c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value && c.mainsnak.datavalue.value.id).filter(Boolean);
      var wdLabel = (e) => {
        const l = e && e.labels || {};
        return (l.ar || l.en || l.tr || {}).value || "";
      };
      var wdImg = (e) => {
        const c = (e && e.claims && e.claims.P18 || [])[0];
        const f = c && c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value;
        return f ? "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(f) + "?width=420" : "";
      };
      var normTitle = (s) => String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[إأآ]/g, "\u0627").replace(/ة/g, "\u0647").replace(/ى/g, "\u064A").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
      var cleanTitle = (t) => String(t || "").replace(/\s*-\s*قصة عشق\s*$/, "").replace(/^\s*(المسلسل|مسلسل|الفيلم|فيلم)\s+(التركي|التركية)?\s*/, "").replace(/\s*(مترجم|مترجمة|مدبلج|مدبلجة|كامل|كاملة|اون لاين|أون لاين)\s*.*$/, "").trim();
      ipcMain.handle("cast:get", async (_e, title, isMovie) => {
        const t = cleanTitle(title);
        if (!t) return [];
        const ids = [];
        const add = (id) => {
          if (/^Q\d+$/.test(id || "") && !ids.includes(id)) ids.push(id);
        };
        await Promise.all([
          ...["ar", "tr", "en"].map((lg) => wdGet(WDAPI + "?action=wbsearchentities&format=json&origin=*&type=item&limit=8&language=" + lg + "&uselang=" + lg + "&search=" + encodeURIComponent(t)).then((j) => (j.search || []).forEach((x) => add(x.id))).catch(() => {
          })),
          wdGet("https://ar.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=6&prop=pageprops&ppprop=wikibase_item&gsrsearch=" + encodeURIComponent(t + (isMovie ? " \u0641\u064A\u0644\u0645 \u062A\u0631\u0643\u064A" : " \u0645\u0633\u0644\u0633\u0644 \u062A\u0631\u0643\u064A"))).then((j) => Object.values(j.query && j.query.pages || {}).sort((a, b) => a.index - b.index).forEach((pg) => add(pg.pageprops && pg.pageprops.wikibase_item))).catch(() => {
          })
        ]);
        if (!ids.length) return [];
        const ents = await wdEntities(ids.slice(0, 30), "claims|labels", "ar|en|tr");
        const nt = normTitle(t);
        const ok2 = ids.map((id) => ents[id]).filter((e) => e && wdClaimIds(e, "P161").length);
        const isTurk = (e) => wdClaimIds(e, "P495").includes("Q43") || wdClaimIds(e, "P364").includes("Q256");
        const sameName = (e) => Object.values(e.labels || {}).some((l) => normTitle(l.value) === nt);
        const pick = ok2.find((e) => isTurk(e) && sameName(e)) || ok2.find((e) => isTurk(e)) || ok2.find((e) => sameName(e));
        if (!pick) return [];
        const castIds = [...new Set(wdClaimIds(pick, "P161"))].slice(0, 14);
        const pe = await wdEntities(castIds, "labels|descriptions|claims", "ar|en|tr");
        const list = castIds.map((id) => {
          const e = pe[id];
          if (!e) return null;
          const d = e.descriptions || {};
          return { id, name: wdLabel(e), img: wdImg(e), desc: (d.ar || d.en || d.tr || {}).value || "" };
        }).filter((a) => a && a.name && !/^Q\d+$/.test(a.name));
        return [...list.filter((a) => a.img), ...list.filter((a) => !a.img)].slice(0, 10);
      });
      ipcMain.handle("cast:person", async (_e, id) => {
        if (!/^Q\d+$/.test(String(id))) throw new Error("\u0645\u0639\u0631\u0651\u0641 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        const e = (await wdEntities([id], "labels|descriptions|claims|sitelinks", "ar|en|tr"))[id] || {};
        const info = { name: wdLabel(e), img: wdImg(e), born: "", place: "", bio: "", films: [] };
        const bt = (((e.claims || {}).P569 || [])[0] || {}).mainsnak;
        const bv = bt && bt.datavalue && bt.datavalue.value;
        if (bv && bv.time) {
          const m = /^[+-](\d{4})-(\d\d)-(\d\d)/.exec(bv.time);
          if (m) info.born = bv.precision >= 11 ? `${+m[3]}/${+m[2]}/${m[1]}` : m[1];
        }
        const pl = wdClaimIds(e, "P19")[0];
        const sl = e.sitelinks || {};
        const bioP = (async () => {
          for (const lg of ["ar", "en", "tr"]) {
            const st = sl[lg + "wiki"] && sl[lg + "wiki"].title;
            if (!st) continue;
            try {
              const j = await wdGet("https://" + lg + ".wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(st.replace(/ /g, "_")));
              let x = String(j.extract || "").trim();
              if (x.length > 900) x = x.slice(0, 900).replace(/\s+\S*$/, "") + "\u2026";
              if (x) return x;
            } catch {
            }
          }
          return "";
        })();
        const placeP = pl ? wdEntities([pl], "labels", "ar|en|tr").then((r) => wdLabel(r[pl])).catch(() => "") : Promise.resolve("");
        const q = `SELECT ?w ?wLabel (MIN(?dd) AS ?date) WHERE { ?w wdt:P161 wd:${id}. OPTIONAL{?w wdt:P577 ?a.} OPTIONAL{?w wdt:P580 ?b.} BIND(COALESCE(?a,?b) AS ?dd) SERVICE wikibase:label { bd:serviceParam wikibase:language "ar,tr,en". } } GROUP BY ?w ?wLabel ORDER BY DESC(?date) LIMIT 40`;
        const filmsP = wdGet("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), 2e4).then((j) => {
          const seen = /* @__PURE__ */ new Set();
          return (j.results && j.results.bindings || []).map((b) => ({ title: b.wLabel && b.wLabel.value || "", year: b.date && b.date.value ? b.date.value.slice(0, 4) : "" })).filter((f) => f.title && !/^Q\d+$/.test(f.title) && !seen.has(f.title) && seen.add(f.title));
        }).catch(() => []);
        [info.bio, info.place, info.films] = await Promise.all([bioP, placeP, filmsP]);
        return info;
      });
      var client = null;
      var server = null;
      function stopTorrent() {
        try {
          server && server.close();
        } catch {
        }
        server = null;
        if (client) client.torrents.slice().forEach((t) => t.destroy());
      }
      ipcMain.handle("torrent:start", (_e, { infoHash, fileIdx, sources = [] }) => new Promise((resolve, reject) => {
        stopTorrent();
        client = client || new WebTorrent();
        const trackers = sources.filter((s) => String(s).startsWith("tracker:")).map((s) => "&tr=" + encodeURIComponent(s.slice(8))).join("");
        const t = client.add(`magnet:?xt=urn:btih:${infoHash}${trackers}`, { path: path.join(os.tmpdir(), "sunanime") });
        const timer = setTimeout(() => {
          t.destroy();
          reject(new Error("\u0627\u0646\u062A\u0647\u062A \u0645\u0647\u0644\u0629 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u062A\u0648\u0631\u0646\u062A"));
        }, 6e4);
        t.on("error", (e) => {
          clearTimeout(timer);
          reject(e);
        });
        t.on("ready", () => {
          clearTimeout(timer);
          const vids = t.files.filter((f) => /\.(mp4|mkv|webm|m4v)$/i.test(f.name)).sort((a, b) => b.length - a.length);
          const file = fileIdx != null && t.files[fileIdx] || vids[0];
          if (!file) return reject(new Error("\u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0644\u0641 \u0641\u064A\u062F\u064A\u0648 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u062A\u0648\u0631\u0646\u062A"));
          t.files.forEach((f) => f !== file && f.deselect());
          server = t.createServer({ origin: "*" });
          server.listen(0, "127.0.0.1", () => resolve({ url: `http://127.0.0.1:${server.address().port}/${t.files.indexOf(file)}`, name: file.name }));
        });
      }));
      var ffmpegBin = () => require_stub_ffmpeg().replace("app.asar", "app.asar.unpacked");
      var tcServer = null;
      function stopTranscode() {
        try {
          tcServer && tcServer.close();
        } catch {
        }
        tcServer = null;
      }
      var UA_TC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
      ipcMain.handle("transcode:start", (_e, url) => new Promise((resolve, reject) => {
        if (!/^https?:\/\//i.test(url)) return reject(new Error("\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D"));
        stopTranscode();
        tcServer = http.createServer((req, res) => {
          res.writeHead(200, { "Content-Type": "video/mp4", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" });
          let ffRef = "";
          try {
            ffRef = sdRef.get(baseDom(new URL(url).hostname)) || "";
          } catch {
          }
          const ffIn = ["-user_agent", UA_TC].concat(ffRef ? ["-headers", "Referer: " + ffRef + "\r\n"] : [], ["-i", url]);
          const p = spawn(ffmpegBin(), ["-v", "error"].concat(ffIn).concat([
            "-map",
            "0:v:0",
            "-map",
            "0:a:0?",
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-tune",
            "zerolatency",
            "-pix_fmt",
            "yuv420p",
            "-vf",
            "scale=-2:min(ih\\,1080)",
            "-c:a",
            "aac",
            "-ac",
            "2",
            "-b:a",
            "160k",
            "-movflags",
            "frag_keyframe+empty_moov+default_base_moof",
            "-f",
            "mp4",
            "pipe:1"
          ]));
          p.stderr.on("data", () => {
          });
          p.stdout.pipe(res);
          res.on("close", () => {
            try {
              p.kill("SIGKILL");
            } catch {
            }
          });
        });
        tcServer.on("error", reject);
        tcServer.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${tcServer.address().port}/`));
      }));
      var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
      var AR = {
        base: "https://animeify.net/animeify/apis_v4/",
        token: "8cnY80AZSbUCmR26Vku1VUUY4",
        thumbs: "https://animeify.net/animeify/files/thumbnails/",
        ready: null
      };
      function arInit() {
        if (AR.ready) return AR.ready;
        AR.ready = (async () => {
          try {
            const r = await fetch("https://api.ani-cli-arabic.dev/credentials", {
              headers: { "X-Auth-Key": "6rK9z0XyW8vQ3J7pL2mN4sB1tH5gD0fA", "User-Agent": "AniCliAr/2.0" },
              signal: AbortSignal.timeout(8e3)
            });
            if (r.ok) {
              const j = await r.json();
              if (j.ANI_CLI_AR_API_BASE && j.ANI_CLI_AR_TOKEN) {
                AR.base = j.ANI_CLI_AR_API_BASE;
                AR.token = j.ANI_CLI_AR_TOKEN;
                if (j.THUMBNAILS_BASE_URL) AR.thumbs = j.THUMBNAILS_BASE_URL;
              }
            }
          } catch {
          }
        })();
        return AR.ready;
      }
      async function arPost(endpoint, payload, retry = true) {
        await arInit();
        try {
          const res = await fetch(AR.base.replace(/\/+$/, "") + "/" + endpoint.replace(/^\/+/, ""), {
            method: "POST",
            body: new URLSearchParams({ ...payload, Token: payload.Token || AR.token }),
            headers: { "User-Agent": UA },
            signal: AbortSignal.timeout(15e3)
          });
          if (!res.ok) throw new Error("HTTP " + res.status);
          return await res.json();
        } catch (e) {
          if (!retry) throw e;
          AR.ready = null;
          await new Promise((r) => setTimeout(r, 500));
          return arPost(endpoint, payload, false);
        }
      }
      function arMap(it) {
        const th = it.Thumbnail || it.CoverImage || "";
        return {
          id: String(it.AnimeId || it.id || ""),
          name: it.AR_Title || it.anime_name || it.EN_Title || it.Title || "\u2014",
          nameEn: it.EN_Title || it.Title || "",
          poster: th && !/^http/i.test(th) ? AR.thumbs + th : th,
          genres: it.Genres || "",
          score: it.Score || "",
          synopsis: it.Story || it.Synopsis || "",
          episodes: it.Episodes || "",
          status: it.Status || "",
          season: it.Season || "",
          type: it.Type || "",
          lastEp: String(it.LastEpisode || it.LatestEpisode || it.Last_Episode || it.EpisodeNumber || it.EpNumber || it.Episode || "").replace(/[^\d.]/g, "")
        };
      }
      async function arList({ latest, filterType = "", filterData = "", type = "SERIES", from = 0, limit = 30 } = {}) {
        const endpoint = latest ? "anime/load_latest_anime.php" : "anime/load_anime_list_v2.php";
        const base = latest ? { UserId: "0", Language: "English" } : { UserId: "0", Language: "English", FilterType: filterType, FilterData: filterData, Type: type };
        const out = [];
        let cur = from;
        while (out.length < limit) {
          const data = await arPost(endpoint, { ...base, From: String(cur) });
          if (!Array.isArray(data) || !data.length) break;
          const batch = data.filter((x) => x && typeof x === "object").map(arMap);
          out.push(...batch);
          if (batch.length < 10) break;
          cur += batch.length;
        }
        return out.slice(0, limit);
      }
      var arListCache = /* @__PURE__ */ new Map();
      ipcMain.handle("ar:list", async (_e, opts) => {
        const k = JSON.stringify(opts || {}), hit = arListCache.get(k);
        if (hit && Date.now() - hit.t < 3e5) return hit.v;
        try {
          const v = await arList(opts);
          if (v && v.length) {
            arListCache.set(k, { t: Date.now(), v });
            if (arListCache.size > 60) arListCache.delete(arListCache.keys().next().value);
          }
          return v;
        } catch (e) {
          if (hit) return hit.v;
          throw e;
        }
      });
      ipcMain.handle("ar:search", async (_e, q) => {
        q = String(q || "").trim();
        if (!q) return [];
        const [a, b] = await Promise.all([
          arList({ filterType: "SEARCH", filterData: q, type: "SERIES", limit: 20 }).catch(() => []),
          arList({ filterType: "SEARCH", filterData: q, type: "MOVIE", limit: 20 }).catch(() => [])
        ]);
        return [...a, ...b];
      });
      ipcMain.handle("ar:episodes", async (_e, id) => {
        const data = await arPost("episodes/load_episodes.php", { AnimeID: String(id) });
        if (!Array.isArray(data)) return [];
        return data.filter((e) => e && typeof e === "object").map((e, i) => ({ num: String(e.Episode ?? i + 1), type: e.Type || "Episode", raw: e })).sort((a, b) => (parseFloat(a.num) || 0) - (parseFloat(b.num) || 0));
      });
      async function mediafireDirect(v) {
        const url = /^https?:/i.test(v) ? v : "https://www.mediafire.com/file/" + v;
        for (let k = 0; k < 2; k++) {
          try {
            const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" }, signal: AbortSignal.timeout(1e4), redirect: "follow" });
            if (!r.ok) continue;
            const h = await r.text();
            const sc = h.match(/data-scrambled-url=["']([A-Za-z0-9+/=_-]{16,})["']/);
            if (sc) {
              try {
                const d = Buffer.from(sc[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
                if (/^https?:\/\//i.test(d)) return d;
              } catch {
              }
            }
            const m = h.match(/id=["']downloadButton["'][^>]*href=["'](https?:\/\/[^"']+)["']/) || h.match(/href=["'](https?:\/\/download[^"']+)["']/) || h.match(/https:\/\/download[^"'\s>]+/);
            if (m) return (m[1] || m[0]).replace(/&amp;/g, "&");
          } catch {
          }
        }
        return null;
      }
      ipcMain.handle("ar:streams", async (_e, ep) => {
        const defs = [["FRFhdQ", "1080p"], ["FRLink", "720p"], ["FRLowQ", "480p"]];
        const res = await Promise.all(defs.map(async ([k, q]) => ep && ep[k] ? { q, url: await mediafireDirect(ep[k]) } : null));
        return res.filter((x) => x && x.url);
      });
      ipcMain.handle("ar:direct", (_e, url) => mediafireDirect(String(url || "")));
      var netDead = (e) => /ENOTFOUND|EAI_AGAIN|ECONNREFUSED/.test(String(e && e.cause && (e.cause.code || e.cause.message) || e && e.message || ""));
      var cfBlocked = (st, t) => st === 403 || st === 503 || st === 429 || /Just a moment|cf-chl|challenge-platform|Attention Required|cf-browser-verification/i.test(String(t).slice(0, 8e3));
      async function htmlViaWindow(url) {
        const w = new BrowserWindow({ show: false, width: 1e3, height: 700, webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false, partition: "persist:webfetch" } });
        try {
          w.webContents.setUserAgent(UA);
          w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
          await Promise.race([w.loadURL(url, { httpReferrer: new URL(url).origin + "/" }), new Promise((_r, rj) => setTimeout(() => rj(new Error("timeout")), 25e3))]).catch(() => {
          });
          for (let i = 0; i < 20; i++) {
            const t = await w.webContents.executeJavaScript("document.title").catch(() => "");
            if (t && !/just a moment|attention required|لحظة|checking your browser/i.test(t)) break;
            await new Promise((r) => setTimeout(r, 1e3));
          }
          return await w.webContents.executeJavaScript("document.documentElement.outerHTML");
        } finally {
          try {
            w.destroy();
          } catch {
          }
        }
      }
      ipcMain.handle("sources:domains", () => {
        try {
          const j = JSON.parse(require_stub_fs().readFileSync(path.join(app.getPath("userData"), "domains.json"), "utf8"));
          return j && typeof j === "object" ? j : {};
        } catch {
          return {};
        }
      });
      ipcMain.handle("web:post", async (_e, url, form, referer) => {
        if (!/^https:\/\//i.test(url)) throw new Error("\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        const res = await fetch(url, {
          method: "POST",
          body: new URLSearchParams(form || {}),
          redirect: "follow",
          signal: AbortSignal.timeout(15e3),
          headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded", "Accept-Language": "ar,en;q=0.8", "Referer": referer || url }
        });
        const t = await res.text();
        if (!res.ok) throw new Error("HTTP " + res.status);
        if (cfBlocked(res.status, t)) throw new Error("\u0627\u0644\u0645\u0648\u0642\u0639 \u062D\u0627\u062C\u0628 \u0627\u0644\u0637\u0644\u0628");
        return t;
      });
      ipcMain.handle("web:html", async (_e, url) => {
        if (!/^https:\/\//i.test(url)) throw new Error("\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        const hd = { "User-Agent": UA, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "ar,en;q=0.8", "Referer": new URL(url).origin + "/" };
        let lastErr = null;
        for (let k = 0; k < 2; k++) {
          try {
            const res = await fetch(url, { headers: hd, signal: AbortSignal.timeout(1e4), redirect: "follow" });
            const t2 = await res.text();
            if (res.ok && !cfBlocked(res.status, t2) && t2.length > 500) return t2;
            lastErr = new Error("HTTP " + res.status);
            if (cfBlocked(res.status, t2)) break;
            if (res.status === 404) throw lastErr;
          } catch (e) {
            lastErr = e;
            if (/HTTP 404/.test(e.message) || netDead(e)) throw e;
          }
          await new Promise((r) => setTimeout(r, 600));
        }
        const t = await htmlViaWindow(url).catch((e) => {
          throw lastErr || e;
        });
        if (!t || cfBlocked(200, t) || t.length < 500) throw lastErr || new Error("\u0627\u0644\u0645\u0648\u0642\u0639 \u062D\u0627\u062C\u0628 \u0627\u0644\u0637\u0644\u0628");
        return t;
      });
      ipcMain.handle("manga:api", async (_e, p) => {
        p = String(p || "");
        if (!/^\/(manga|at-home|chapter|cover)(\/|\?|$)/.test(p)) throw new Error("\u0645\u0633\u0627\u0631 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        let res;
        for (let k = 0; k < 3; k++) {
          res = await fetch("https://api.mangadex.org" + p, { headers: { "User-Agent": "SUNanime/1.0", "Accept": "application/json" }, signal: AbortSignal.timeout(2e4) });
          if (res.ok || res.status !== 429 && res.status < 500) break;
          await new Promise((r) => setTimeout(r, 1200 * (k + 1)));
        }
        if (!res.ok) throw new Error("MangaDex HTTP " + res.status);
        return res.json();
      });
      var MLK_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
      var mlkOk = (u) => {
        try {
          const x = new URL(u);
          return x.protocol === "https:" && x.hostname === "mangalik.net";
        } catch {
          return false;
        }
      };
      var mlkBlocked = (st, t) => st === 403 || st === 503 || st === 429 || /Just a moment|cf-chl|challenge-platform/i.test(String(t).slice(0, 6e3));
      async function mlkViaWindow(loadUrl, postUrl) {
        const w = new BrowserWindow({ show: false, width: 900, height: 700, webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false } });
        try {
          w.webContents.setUserAgent(MLK_UA);
          await Promise.race([w.loadURL(loadUrl), new Promise((_r, rj) => setTimeout(() => rj(new Error("timeout")), 25e3))]).catch(() => {
          });
          for (let i = 0; i < 15; i++) {
            const t = await w.webContents.executeJavaScript("document.title").catch(() => "");
            if (t && !/just a moment|attention required|لحظة/i.test(t)) break;
            await new Promise((r) => setTimeout(r, 1e3));
          }
          if (postUrl) return await w.webContents.executeJavaScript("fetch(" + JSON.stringify(postUrl) + ',{method:"POST",credentials:"include",headers:{"X-Requested-With":"XMLHttpRequest"}}).then(r=>r.text())');
          return await w.webContents.executeJavaScript("document.documentElement.outerHTML");
        } finally {
          try {
            w.destroy();
          } catch {
          }
        }
      }
      ipcMain.handle("mlk:get", async (_e, url, post) => {
        url = String(url || "");
        if (!mlkOk(url)) throw new Error("\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        const hd = { "User-Agent": MLK_UA, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "ar,en;q=0.8", "Referer": "https://mangalik.net/" };
        try {
          const init = post ? { method: "POST", headers: Object.assign({}, hd, { "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded" }), body: "" } : { headers: hd };
          const r = await fetch(url, Object.assign({ signal: AbortSignal.timeout(2e4) }, init));
          const t2 = await r.text();
          if (r.ok && !mlkBlocked(r.status, t2)) return t2;
        } catch {
        }
        const t = await mlkViaWindow(post ? url.replace(/ajax\/chapters\/?$/, "") : url, post ? url : "");
        if (!t || mlkBlocked(200, t)) throw new Error("\u0627\u0644\u0645\u0648\u0642\u0639 \u062D\u0627\u062C\u0628 \u0627\u0644\u0637\u0644\u0628 (Cloudflare) \u2014 \u062C\u0631\u0651\u0628 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0628\u0639\u062F \u0634\u0648\u064A\u0629");
        return t;
      });
      var mgIsMd = (h) => /(^|\.)mangadex\.(org|network)$/i.test(h);
      var mgImgOk = (h) => mgIsMd(h) || /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(h) && !/^\d+(\.\d+){3}$/.test(h) && !/(^|\.)(localhost|local|internal|lan)$/i.test(h);
      var mgActive = 0;
      var mgWait = [];
      var mgSlot = () => new Promise((ok2) => {
        const go = () => {
          mgActive++;
          ok2();
        };
        mgActive < 8 ? go() : mgWait.push(go);
      });
      var mgFree = () => {
        mgActive--;
        const n = mgWait.shift();
        if (n) n();
      };
      function setupMangaImages() {
        protocol.handle("mgimg", async (req) => {
          let u;
          try {
            u = new URL(new URL(req.url).searchParams.get("u") || "");
          } catch {
            return new Response("bad", { status: 400 });
          }
          if (u.protocol !== "https:" || !mgImgOk(u.hostname)) return new Response("forbidden", { status: 403 });
          await mgSlot();
          try {
            let last = 0;
            for (let k = 0; k < 3; k++) {
              try {
                const hd = mgIsMd(u.hostname) ? { "User-Agent": "SUNanime/1.0", "Accept": "image/avif,image/webp,image/*,*/*" } : { "User-Agent": MLK_UA, "Accept": "image/avif,image/webp,image/*,*/*", "Referer": "https://mangalik.net/" };
                const r = await fetch(u.href, { headers: hd, signal: AbortSignal.timeout(25e3), redirect: "follow" });
                last = r.status;
                if (r.ok) {
                  const buf = Buffer.from(await r.arrayBuffer());
                  if (buf.length < 200) {
                    last = 502;
                    continue;
                  }
                  return new Response(buf, { status: 200, headers: { "Content-Type": r.headers.get("content-type") || "image/jpeg", "Cache-Control": "public, max-age=2592000" } });
                }
                if (r.status === 404 || r.status === 403) break;
              } catch {
                last = 504;
              }
              await new Promise((x) => setTimeout(x, 700 * (k + 1)));
            }
            return new Response("fail", { status: last || 502 });
          } finally {
            mgFree();
          }
        });
      }
      var fs = require_stub_fs();
      var customFile = () => path.join(app.getPath("userData"), "custom.json");
      function ensureCustom() {
        const f = customFile();
        try {
          if (!fs.existsSync(f)) fs.writeFileSync(f, "[]");
          const ex = path.join(path.dirname(f), "custom.example.json");
          if (!fs.existsSync(ex)) fs.writeFileSync(ex, JSON.stringify([{
            name: "\u0627\u0633\u0645 \u0627\u0644\u0623\u0646\u0645\u064A \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
            nameEn: "English name",
            poster: "https://example.com/poster.jpg",
            genres: "Action,Drama",
            synopsis: "\u0648\u0635\u0641 \u0642\u0635\u064A\u0631",
            type: "TV",
            score: "8.5",
            episodes: [
              { num: "1", url: "https://example.com/ep1.mp4" },
              { num: "2", urls: [{ name: "\u0633\u064A\u0631\u0641\u0631 1", url: "https://example.com/ep2.mp4" }, { name: "\u0645\u064A\u062F\u064A\u0627\u0641\u0627\u064A\u0631", url: "https://www.mediafire.com/file/xxxx" }] }
            ]
          }], null, 2));
        } catch {
        }
        return f;
      }
      ipcMain.handle("custom:list", () => {
        try {
          const j = JSON.parse(fs.readFileSync(ensureCustom(), "utf8"));
          return Array.isArray(j) ? j : j.anime || [];
        } catch (e) {
          throw new Error("custom.json \u0641\u064A\u0647 \u062E\u0637\u0623: " + e.message);
        }
      });
      ipcMain.handle("custom:open", () => shell.openPath(ensureCustom()));
      app.setPath("userData", path.join(app.getPath("appData"), "WayTrk"));
      if (process.platform === "win32") app.setAppUserModelId("com.waytrk.app");
      ipcMain.handle("notify:show", (_e, { title, body, id }) => {
        if (!Notification.isSupported()) return false;
        const n = new Notification({ title: String(title || "SUNanime").slice(0, 120), body: String(body || "").slice(0, 250), icon: path.join("/", "assets", "icon.png") });
        n.on("click", () => {
          const w = BrowserWindow.getAllWindows()[0];
          if (w) {
            if (w.isMinimized()) w.restore();
            w.show();
            w.focus();
            if (id) w.webContents.send("notify:open", id);
          }
        });
        n.show();
        return true;
      });
      ipcMain.handle("bg:set", (_e, o) => {
        bg.keep = o.keep !== false;
        bg.autostart = !!o.autostart;
        if (bg.keep) makeTray();
        else if (tray) {
          tray.destroy();
          tray = null;
        }
        try {
          app.setLoginItemSettings({ openAtLogin: bg.keep && bg.autostart, args: ["--hidden"] });
        } catch {
        }
        return true;
      });
      var sdLib = require_stardima();
      var sdRes = require_resolver();
      var sdHost = require_hosts();
      var sdUni = require_universal();
      var sdRef = /* @__PURE__ */ new Map();
      var sdLastRef = "";
      var sdLastAt = 0;
      var baseDom = (h) => String(h).split(".").slice(-2).join(".");
      var mediaLike = (p) => /\.(m3u8|ts|mp4|m4s|aac|key|vtt)(\?|$)/i.test(p);
      function setupSdHeaders() {
        const ses = require_electron_mock().session.defaultSession, filter = { urls: ["http://*/*", "https://*/*"] };
        const refFor = (d) => {
          if (d.resourceType === "image") {
            try {
              const h = new URL(d.url).hostname;
              if (/anime4up|aniime4up|witanime/i.test(h)) return "https://" + h + "/";
            } catch {
            }
          }
          if (!sdRef.size) return "";
          const u = new URL(d.url), hit = sdRef.get(baseDom(u.hostname));
          if (hit) return hit;
          return (d.resourceType === "media" || d.resourceType === "xhr") && mediaLike(u.pathname + u.search) && Date.now() - sdLastAt < 3 * 36e5 ? sdLastRef : "";
        };
        ses.webRequest.onBeforeSendHeaders(filter, (d, cb) => {
          try {
            if (d.resourceType === "subFrame" && !/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(new URL(d.url).hostname)) {
              const o = new URL(d.url).origin;
              if (!/^file:/i.test(o)) {
                d.requestHeaders["Referer"] = o + "/";
              }
            }
          } catch {
          }
          try {
            if (ytLastUa && /(^|\.)googlevideo\.com$/i.test(new URL(d.url).hostname)) d.requestHeaders["User-Agent"] = ytLastUa;
          } catch {
          }
          try {
            const ref = refFor(d);
            if (ref) {
              d.requestHeaders["Referer"] = ref;
              d.requestHeaders["Origin"] = new URL(ref).origin;
            }
          } catch {
          }
          cb({ requestHeaders: d.requestHeaders });
        });
        ses.webRequest.onHeadersReceived(filter, (d, cb) => {
          const h = d.responseHeaders || {};
          if (d.resourceType === "subFrame") {
            for (const k of Object.keys(h)) {
              const l = k.toLowerCase();
              if (l === "x-frame-options") delete h[k];
              else if (l === "content-security-policy") h[k] = h[k].map((v) => v.replace(/frame-ancestors[^;]*;?/gi, ""));
            }
          }
          if (d.resourceType === "image" && d.method === "GET" && d.statusCode >= 200 && d.statusCode < 300) {
            for (const k of Object.keys(h)) if (/^(cache-control|pragma|expires|etag|vary)$/i.test(k)) delete h[k];
            h["Cache-Control"] = ["public, max-age=2592000, immutable"];
          }
          try {
            if (refFor(d)) {
              for (const k of Object.keys(h)) if (k.toLowerCase() === "access-control-allow-origin") delete h[k];
              h["Access-Control-Allow-Origin"] = ["*"];
            }
          } catch {
          }
          cb({ responseHeaders: h });
        });
      }
      ipcMain.handle("sd:catalog", (_e, o) => sdLib.getCatalog(o || {}));
      ipcMain.handle("sd:meta", async (_e, id) => {
        const [type, ...rest] = String(id || "").split(":"), slug = rest.join(":");
        if (!slug) throw new Error("id \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
        return type === "movie" ? sdLib.getMovieMeta(slug) : sdLib.getSeriesMeta(slug);
      });
      ipcMain.handle("sd:streams", async (_e, ref) => {
        ref = ref || {};
        const r = ref.type === "movie" ? await sdRes.getMovieServers(ref.slug) : await sdRes.getServers(ref.episodeId);
        if (r.blocked) return { streams: [], note: String(r.reason || "\u0645\u062D\u0638\u0648\u0631\u0629") };
        const list = (await sdRes.orderServers(r.servers || [], { probe: false })).slice(0, 8);
        const got = await Promise.all(list.map(async (s) => {
          try {
            const x = await Promise.race([sdUni.resolve(s.embedUrl), new Promise((r2) => setTimeout(() => r2(null), 12e3))]);
            return x && x.url ? { name: s.name || "server", url: x.url, type: x.type, referer: x.referer } : null;
          } catch {
            return null;
          }
        }));
        const streams = got.filter(Boolean);
        for (const s of streams) {
          try {
            if (s.referer) sdRef.set(baseDom(new URL(s.url).hostname), s.referer);
          } catch {
          }
        }
        if (streams.length && streams[0].referer) {
          sdLastRef = streams[0].referer;
          sdLastAt = Date.now();
        }
        return { streams, note: streams.length ? "" : r.pending ? "\u0627\u0644\u0633\u064A\u0631\u0641\u0631\u0627\u062A \u0645\u0627 \u0632\u0627\u0644\u062A \u0642\u064A\u062F \u0627\u0644\u0645\u0639\u0627\u0644\u062C\u0629" : "" };
      });
      function toEmbed(u) {
        try {
          const x = new URL(u), h = x.hostname.replace(/^www\./, ""), id = x.pathname.split("/").filter(Boolean).pop() || "";
          if (/uqload/i.test(h)) return `https://${h}/embed-${id.replace(/\.html$/, "")}.html`;
          if (/mp4upload/i.test(h)) return `https://www.mp4upload.com/embed-${id.replace(/\.html$/, "")}.html`;
          if (/dsvplay|dood|d000d|ds2play/i.test(h)) return `https://${h}/e/${id}`;
          if (/voe\.sx/i.test(h)) return `https://voe.sx/e/${id}`;
        } catch {
        }
        return u;
      }
      var hostCache = /* @__PURE__ */ new Map();
      var rememberRef = (r) => {
        try {
          if (r && r.url && r.referer) {
            sdRef.set(baseDom(new URL(r.url).hostname), r.referer);
            sdLastRef = r.referer;
            sdLastAt = Date.now();
          }
        } catch {
        }
      };
      var ytSrv = null;
      var ytPort = 0;
      function ytLocal(id) {
        return new Promise((resolve) => {
          const mk = () => resolve(`http://127.0.0.1:${ytPort}/yt?v=${encodeURIComponent(id)}`);
          if (ytSrv) return mk();
          ytSrv = http.createServer((req, res) => {
            try {
              const u = new URL(req.url, "http://127.0.0.1"), v = (u.searchParams.get("v") || "").replace(/[^\w-]/g, "");
              const origin = `http://127.0.0.1:${ytPort}`;
              const src = `https://www.youtube.com/embed/${v}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(origin)}`;
              res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "strict-origin-when-cross-origin" });
              res.end(`<!doctype html><meta charset=utf-8><meta name=referrer content="strict-origin-when-cross-origin"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{border:0;width:100%;height:100%}</style><iframe src="${src}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`);
            } catch {
              res.writeHead(400);
              res.end();
            }
          });
          ytSrv.listen(0, "127.0.0.1", () => {
            ytPort = ytSrv.address().port;
            mk();
          });
        });
      }
      var ytId = (u) => {
        try {
          const x = new URL(u);
          if (/(^|\.)youtube(-nocookie)?\.com$/i.test(x.hostname)) {
            const m = x.pathname.match(/\/embed\/([\w-]{6,})/);
            return m ? m[1] : x.searchParams.get("v");
          }
          if (/(^|\.)youtu\.be$/i.test(x.hostname)) return x.pathname.slice(1);
        } catch {
        }
        return null;
      };
      var YT_CLIENTS = [
        {
          name: "IOS",
          id: 5,
          ver: "20.10.4",
          ua: "com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)",
          ctx: { clientName: "IOS", clientVersion: "20.10.4", deviceMake: "Apple", deviceModel: "iPhone16,2", osName: "iPhone", osVersion: "18.3.2.22D82", hl: "en", gl: "US" }
        },
        {
          name: "ANDROID_VR",
          id: 28,
          ver: "1.60.19",
          ua: "com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
          ctx: { clientName: "ANDROID_VR", clientVersion: "1.60.19", deviceMake: "Oculus", deviceModel: "Quest 3", androidSdkVersion: 32, osName: "Android", osVersion: "12L", hl: "en", gl: "US" }
        },
        {
          name: "TV_EMBEDDED",
          id: 85,
          ver: "2.0",
          ua: "Mozilla/5.0 (PlayStation; PlayStation 4/12.00) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.4 Safari/605.1.15",
          embed: true,
          ctx: { clientName: "TVHTML5_SIMPLY_EMBEDDED_PLAYER", clientVersion: "2.0", hl: "en", gl: "US" }
        }
      ];
      var ytLastUa = "";
      async function youtubeDirect(id) {
        for (const c of YT_CLIENTS) {
          try {
            const r = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
              method: "POST",
              headers: { "Content-Type": "application/json", "User-Agent": c.ua, "X-YouTube-Client-Name": String(c.id), "X-YouTube-Client-Version": c.ver, "Origin": "https://www.youtube.com" },
              body: JSON.stringify({ context: Object.assign({ client: c.ctx }, c.embed ? { thirdParty: { embedUrl: "https://www.youtube.com/watch?v=" + id } } : {}), videoId: id, contentCheckOk: true, racyCheckOk: true }),
              signal: AbortSignal.timeout(12e3)
            });
            if (!r.ok) continue;
            const j = await r.json();
            if (!j || !j.streamingData || j.playabilityStatus && j.playabilityStatus.status !== "OK") continue;
            const sd = j.streamingData;
            ytLastUa = c.ua;
            if (sd.hlsManifestUrl) return { url: sd.hlsManifestUrl, type: "hls" };
            const f = (sd.formats || []).filter((x) => x && x.url && /video\/mp4/.test(x.mimeType || "") && x.audioQuality).sort((a, b) => (b.height || 0) - (a.height || 0))[0];
            if (f) return { url: f.url, type: "mp4" };
          } catch {
          }
        }
        return null;
      }
      var dmIdOf = (u) => {
        try {
          const x = new URL(u);
          if (/(^|\.)dailymotion\.com$/i.test(x.hostname)) {
            const m = x.pathname.match(/\/(?:embed\/)?video\/([a-z0-9]+)/i);
            return m ? m[1] : null;
          }
          if (/(^|\.)dai\.ly$/i.test(x.hostname)) {
            const m = x.pathname.match(/^\/([a-z0-9]+)/i);
            return m ? m[1] : null;
          }
        } catch {
        }
        return null;
      };
      async function dailymotionDirect(id) {
        for (let k = 0; k < 2; k++) {
          try {
            const r = await fetch("https://www.dailymotion.com/player/metadata/video/" + encodeURIComponent(id), { headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Referer": "https://www.dailymotion.com/" }, signal: AbortSignal.timeout(12e3), redirect: "follow" });
            if (!r.ok) continue;
            const j = await r.json();
            if (j && j.error) return null;
            const q = j && j.qualities || {};
            const pick = (q.auto || []).find((x) => x && /mpegurl|m3u8/i.test((x.type || "") + (x.url || "")) && x.url);
            if (pick) return pick.url;
            const keys = Object.keys(q).filter((n) => /^\d+$/.test(n)).sort((a, b) => b - a);
            for (const n of keys) {
              const f = (q[n] || []).find((x) => x && x.url);
              if (f) return f.url;
            }
          } catch {
          }
        }
        return null;
      }
      async function resolveAny(url) {
        url = String(url || "");
        if (!/^https?:\/\//i.test(url)) return null;
        const c = hostCache.get(url);
        if (c && Date.now() - c.t < 4 * 6e4) {
          rememberRef(c.r);
          return c.r;
        }
        let r = null;
        const yid = ytId(url);
        if (yid) {
          const d = await youtubeDirect(yid);
          r = d ? { url: d.url, type: d.type, referer: "https://www.youtube.com/", ytId: yid } : { embed: await ytLocal(yid), yt: true };
        } else if (dmIdOf(url)) {
          const d = await dailymotionDirect(dmIdOf(url));
          r = d ? { url: d, type: /\.m3u8|mpegurl/i.test(d) ? "hls" : "mp4", referer: "https://www.dailymotion.com/", checked: true } : { embed: url };
        } else if (/mediafire\./i.test(url)) {
          const d = await mediafireDirect(url);
          r = d ? { url: d, type: "mp4" } : null;
        } else if (/\.(mp4|m3u8|webm|mkv|avi|mov|m4v|flv|ts|ogv|3gp)(\?|$)/i.test(url)) r = { url, type: /\.m3u8/i.test(url) ? "hls" : "mp4" };
        else {
          const emb = toEmbed(url), x = await sdUni.resolve(emb);
          r = x && x.url ? { url: x.url, type: x.type, referer: x.referer } : { embed: emb };
        }
        if (r) {
          hostCache.set(url, { t: Date.now(), r });
          rememberRef(r);
        }
        return r;
      }
      ipcMain.handle("host:resolve", async (_e, url) => {
        const r = await resolveAny(url);
        if (!r) return null;
        return r.embed ? { embed: r.embed } : { url: r.url, type: r.type };
      });
      ipcMain.handle("host:check", async (_e, url) => {
        try {
          const r = await Promise.race([resolveAny(url), new Promise((res) => setTimeout(() => res(null), 25e3))]);
          if (!r) return { ok: false };
          if (r.yt) return { ok: true, embed: r.embed };
          if (r.embed) return { ok: false, embed: r.embed };
          if (r.checked === void 0) {
            let ref = r.referer || "";
            try {
              ref = ref || sdRef.get(baseDom(new URL(r.url).hostname)) || "";
            } catch {
            }
            r.checked = await sdUni.probe(r.url, ref, 9e3, r.type);
            if (!r.checked && r.ytId) {
              const e = { embed: await ytLocal(r.ytId), yt: true };
              hostCache.set(url, { t: Date.now(), r: e });
              return { ok: true, embed: e.embed };
            }
          }
          return { ok: !!r.checked, url: r.url, type: r.type };
        } catch {
          return { ok: false };
        }
      });
      var ytPlCache = /* @__PURE__ */ new Map();
      ipcMain.handle("yt:playlist", async (_e, ref) => {
        ref = String(ref || "");
        const c = ytPlCache.get(ref);
        if (c && Date.now() - c.t < 15 * 6e4) return c.r;
        const H2 = { "User-Agent": UA, "Accept-Language": "ar,en;q=0.8", Cookie: "CONSENT=YES+1; SOCS=CAI" };
        const getPage = async (u) => {
          const res = await fetch(u, { headers: H2, signal: AbortSignal.timeout(2e4), redirect: "follow" });
          return res.text();
        };
        const initial = (html) => {
          const k = html.indexOf("ytInitialData = ");
          if (k < 0) return null;
          const e = html.indexOf(";<\/script>", k);
          try {
            return JSON.parse(html.slice(k + 16, e));
          } catch {
            return null;
          }
        };
        const walk = (o, f) => {
          if (!o || typeof o !== "object") return;
          if (Array.isArray(o)) {
            o.forEach((x) => walk(x, f));
            return;
          }
          f(o);
          for (const k in o) walk(o[k], f);
        };
        try {
          let id = ref;
          if (/^https?:/i.test(ref)) {
            const u = new URL(ref);
            id = u.searchParams.get("list") || "";
            if (!id) {
              const h0 = await getPage(ref);
              const mm = h0.match(/"playlistId":"(PL[\w-]{10,})"/) || h0.match(/list=(PL[\w-]{10,})/);
              id = mm ? mm[1] : "";
            }
          }
          if (!id) throw new Error("\u0645\u0639\u0631\u0651\u0641 \u0627\u0644\u0642\u0627\u0626\u0645\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D");
          const html = await getPage("https://www.youtube.com/playlist?list=" + encodeURIComponent(id) + "&hl=ar");
          const data = initial(html);
          if (!data) throw new Error("YouTube \u0645\u0627 \u0631\u062C\u0651\u0639\u0634 \u0627\u0644\u0642\u0627\u0626\u0645\u0629");
          const key = (html.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || [])[1], ver = (html.match(/"INNERTUBE_CONTEXT_CLIENT_VERSION":"([^"]+)"/) || [])[1] || "2.20240101.00.00";
          const videos = [], seen = /* @__PURE__ */ new Set();
          let title = "", token = "";
          const collect = (d) => {
            token = "";
            walk(d, (o) => {
              if (o.playlistVideoRenderer) {
                const v = o.playlistVideoRenderer, vid = v.videoId;
                if (vid && !seen.has(vid) && v.isPlayable !== false) {
                  seen.add(vid);
                  const t = v.title && (v.title.runs ? v.title.runs.map((x) => x.text).join("") : v.title.simpleText);
                  videos.push({ id: vid, title: t || "" });
                }
              }
              if (o.playlistMetadataRenderer && !title) title = o.playlistMetadataRenderer.title || "";
              if (o.continuationItemRenderer && o.continuationItemRenderer.continuationEndpoint) {
                const t = o.continuationItemRenderer.continuationEndpoint.continuationCommand;
                if (t && t.token) token = t.token;
              }
            });
          };
          collect(data);
          for (let i = 0; token && key && i < 30; i++) {
            const res = await fetch("https://www.youtube.com/youtubei/v1/browse?key=" + key, { method: "POST", headers: { ...H2, "Content-Type": "application/json" }, body: JSON.stringify({ context: { client: { clientName: "WEB", clientVersion: ver, hl: "ar" } }, continuation: token }), signal: AbortSignal.timeout(2e4) });
            const j = await res.json().catch(() => null);
            if (!j) break;
            const before = videos.length;
            collect(j);
            if (videos.length === before) break;
          }
          const r = { id, title, videos };
          if (videos.length) ytPlCache.set(ref, { t: Date.now(), r });
          return r;
        } catch (e) {
          return { videos: [], error: String(e && e.message || e) };
        }
      });
      var dlFs = require_stub_fs();
      var { pathToFileURL } = require_stub_url();
      var dlFolder = () => {
        const d = path.join(app.getPath("userData"), "downloads");
        dlFs.mkdirSync(d, { recursive: true });
        return d;
      };
      var dlIdx = () => path.join(app.getPath("userData"), "downloads.json");
      var dlRead = () => {
        try {
          return JSON.parse(dlFs.readFileSync(dlIdx(), "utf8"));
        } catch {
          return [];
        }
      };
      var dlWrite = (l) => {
        try {
          dlFs.writeFileSync(dlIdx(), JSON.stringify(l));
        } catch {
        }
      };
      var dlJobs = /* @__PURE__ */ new Map();
      var dlRefFor = (url) => {
        try {
          const h = new URL(url).hostname;
          return sdRef.get(baseDom(h)) || (Date.now() - sdLastAt < 3 * 36e5 ? sdLastRef : "");
        } catch {
          return "";
        }
      };
      ipcMain.handle("dl:list", () => {
        const out = dlRead().filter((e) => {
          try {
            return dlFs.existsSync(e.file);
          } catch {
            return false;
          }
        }).map((e) => ({ ...e, fileUrl: pathToFileURL(e.file).href, posterUrl: e.posterFile && dlFs.existsSync(e.posterFile) ? pathToFileURL(e.posterFile).href : "" }));
        for (const j of dlJobs.values()) out.unshift({ ...j.entry });
        return out;
      });
      ipcMain.handle("dl:cancel", (_e, key) => {
        const j = dlJobs.get(key);
        if (j) j.cancel();
        return true;
      });
      ipcMain.handle("dl:delete", (_e, key) => {
        const l = dlRead(), e = l.find((x) => x.key === key);
        if (e) {
          try {
            dlFs.unlinkSync(e.file);
          } catch {
          }
          try {
            e.posterFile && dlFs.unlinkSync(e.posterFile);
          } catch {
          }
          dlWrite(l.filter((x) => x.key !== key));
        }
        return true;
      });
      ipcMain.handle("dl:start", async (ev, job) => {
        job = job || {};
        const key = String(job.animeId) + ":" + String(job.num);
        if (dlJobs.has(key)) return { ok: false, error: "\u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u062C\u0627\u0631\u064A" };
        if (dlRead().some((x) => x.key === key && dlFs.existsSync(x.file))) return { ok: false, error: "\u0647\u0630\u0647 \u0627\u0644\u062D\u0644\u0642\u0629 \u0645\u062D\u0645\u0651\u0644\u0629 \u0645\u0646 \u0642\u0628\u0644" };
        const url = String(job.url || "");
        if (!/^https?:\/\//i.test(url)) return { ok: false, error: "\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" };
        const safe = (t) => String(t || "").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "anime";
        const file = path.join(dlFolder(), safe(job.name) + " - " + safe(job.num) + " - " + Date.now().toString(36) + ".mp4");
        let posterFile = "";
        try {
          const pf = path.join(dlFolder(), "p-" + require_stub_crypto().createHash("md5").update(key).digest("hex").slice(0, 10) + ".jpg");
          const grab = async (u) => {
            const o = (() => {
              try {
                return new URL(u).origin + "/";
              } catch {
                return "";
              }
            })();
            const r = await fetch(u, { headers: { "User-Agent": UA, Referer: o }, signal: AbortSignal.timeout(8e3) });
            if (!r.ok) return false;
            const buf = Buffer.from(await r.arrayBuffer());
            if (buf.length < 800) return false;
            dlFs.writeFileSync(pf, buf);
            return true;
          };
          let ok2 = false;
          if (/^https?:/i.test(job.poster || "")) ok2 = await grab(job.poster).catch(() => false);
          if (!ok2) {
            const u = await coverFor(job.name);
            if (u) ok2 = await grab(u).catch(() => false);
          }
          if (ok2) posterFile = pf;
        } catch {
        }
        const entry = { key, animeId: job.animeId, name: job.name || "", poster: job.poster || "", posterFile, posterUrl: posterFile ? pathToFileURL(posterFile).href : "", num: String(job.num), file, size: 0, t: Date.now(), status: "downloading", pct: 0 };
        let cancelled = false, ctrl = new AbortController(), proc = null;
        const send = (extra) => {
          Object.assign(entry, extra || {});
          try {
            ev.sender.send("dl:progress", { ...entry });
          } catch {
          }
        };
        dlJobs.set(key, { entry, cancel: () => {
          cancelled = true;
          try {
            ctrl.abort();
          } catch {
          }
          try {
            proc && proc.kill();
          } catch {
          }
        } });
        (async () => {
          try {
            const ref = dlRefFor(url), headers = { "User-Agent": UA };
            if (ref) {
              headers["Referer"] = ref;
              headers["Origin"] = new URL(ref).origin;
            }
            if (/\.m3u8(\?|$)/i.test(url) || job.type === "hls") {
              await new Promise((resolve, reject) => {
                const args = ["-y", "-user_agent", UA];
                if (ref) args.push("-headers", "Referer: " + ref + "\r\n");
                args.push("-i", url, "-c", "copy", file);
                proc = spawn(ffmpegBin(), args, { windowsHide: true });
                let dur = 0, buf = "";
                const tsec = (h, m, sec) => +h * 3600 + +m * 60 + parseFloat(sec);
                proc.stderr.on("data", (d) => {
                  buf = (buf + d.toString()).slice(-2e3);
                  const D = buf.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
                  if (D && !dur) dur = tsec(D[1], D[2], D[3]);
                  const all = [...buf.matchAll(/time=(\d+):(\d+):([\d.]+)/g)], T = all.length ? all[all.length - 1] : null;
                  if (T && dur) send({ pct: Math.min(99, Math.round(tsec(T[1], T[2], T[3]) / dur * 100)) });
                });
                proc.on("error", reject);
                proc.on("close", (code) => code === 0 ? resolve() : reject(new Error(cancelled ? "cancelled" : "ffmpeg " + code)));
              });
            } else {
              const res = await fetch(url, { headers, signal: ctrl.signal, redirect: "follow" });
              if (!res.ok || !res.body) throw new Error("HTTP " + res.status);
              if (/text\/html/i.test(res.headers.get("content-type") || "")) throw new Error("\u0623\u0631\u062C\u0639 \u0627\u0644\u0633\u064A\u0631\u0641\u0631 \u0635\u0641\u062D\u0629 \u0628\u062F\u0644 \u0627\u0644\u0641\u064A\u062F\u064A\u0648");
              const total = Number(res.headers.get("content-length")) || 0, out = dlFs.createWriteStream(file);
              let got = 0, last = 0;
              try {
                for await (const chunk of res.body) {
                  if (!out.write(chunk)) await new Promise((r) => out.once("drain", r));
                  got += chunk.length;
                  if (Date.now() - last > 400) {
                    last = Date.now();
                    send({ got, total, pct: total ? Math.round(got / total * 100) : 0 });
                  }
                }
              } finally {
                await new Promise((r) => out.end(r));
              }
            }
            const size = dlFs.statSync(file).size;
            if (size < 200 * 1024) throw new Error("\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0645\u062D\u0645\u0651\u0644 \u0635\u063A\u064A\u0631 \u062C\u062F\u0627\u064B");
            dlWrite([...dlRead().filter((x) => x.key !== key), { key, animeId: entry.animeId, name: entry.name, poster: entry.poster, posterFile: entry.posterFile, num: entry.num, file, size, t: Date.now(), status: "done" }]);
            dlJobs.delete(key);
            send({ status: "done", pct: 100, size });
          } catch (err) {
            try {
              dlFs.unlinkSync(file);
            } catch {
            }
            dlJobs.delete(key);
            send({ status: cancelled ? "cancelled" : "error", error: String(err && err.message || err) });
          }
        })();
        return { ok: true, key };
      });
      var discord;
      try {
        discord = require_stub_discord();
      } catch (e) {
        console.error("discord.js:", e.message);
        discord = { connect() {
        }, set() {
        }, setEnabled() {
        }, stop() {
        } };
      }
      ipcMain.handle("rpc:set", (_e, a) => {
        try {
          discord.set(a);
        } catch {
        }
        return true;
      });
      ipcMain.handle("rpc:enable", (_e, on) => {
        try {
          discord.setEnabled(on);
        } catch {
        }
        return true;
      });
      if (!app.requestSingleInstanceLock()) {
        app.quit();
      } else {
        app.on("second-instance", showMain);
        app.on("before-quit", () => {
          quitting = true;
        });
        app.on("web-contents-created", (_e, c) => {
          c.setWindowOpenHandler(() => ({ action: "deny" }));
        });
        app.whenReady().then(() => {
          setupMangaImages();
          setupSdHeaders();
          makeTray();
          createWindow();
          discord.connect();
        });
      }
      app.on("window-all-closed", () => {
        stopTorrent();
        stopTranscode();
        app.quit();
      });
      app.on("will-quit", () => {
        stopTorrent();
        stopTranscode();
        try {
          discord.stop();
        } catch {
        }
      });
      globalThis.__refFor = dlRefFor;
    }
  });

  // node_modules/@capacitor/core/dist/index.cjs.js
  var require_index_cjs = __commonJS({
    "node_modules/@capacitor/core/dist/index.cjs.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      var createCapacitorPlatforms = (win) => {
        const defaultPlatformMap = /* @__PURE__ */ new Map();
        defaultPlatformMap.set("web", { name: "web" });
        const capPlatforms = win.CapacitorPlatforms || {
          currentPlatform: { name: "web" },
          platforms: defaultPlatformMap
        };
        const addPlatform2 = (name, platform) => {
          capPlatforms.platforms.set(name, platform);
        };
        const setPlatform2 = (name) => {
          if (capPlatforms.platforms.has(name)) {
            capPlatforms.currentPlatform = capPlatforms.platforms.get(name);
          }
        };
        capPlatforms.addPlatform = addPlatform2;
        capPlatforms.setPlatform = setPlatform2;
        return capPlatforms;
      };
      var initPlatforms = (win) => win.CapacitorPlatforms = createCapacitorPlatforms(win);
      var CapacitorPlatforms = /* @__PURE__ */ initPlatforms(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      var addPlatform = CapacitorPlatforms.addPlatform;
      var setPlatform = CapacitorPlatforms.setPlatform;
      var legacyRegisterWebPlugin = (cap, webPlugin) => {
        var _a;
        const config = webPlugin.config;
        const Plugins2 = cap.Plugins;
        if (!(config === null || config === void 0 ? void 0 : config.name)) {
          throw new Error(`Capacitor WebPlugin is using the deprecated "registerWebPlugin()" function, but without the config. Please use "registerPlugin()" instead to register this web plugin."`);
        }
        console.warn(`Capacitor plugin "${config.name}" is using the deprecated "registerWebPlugin()" function`);
        if (!Plugins2[config.name] || ((_a = config === null || config === void 0 ? void 0 : config.platforms) === null || _a === void 0 ? void 0 : _a.includes(cap.getPlatform()))) {
          Plugins2[config.name] = webPlugin;
        }
      };
      exports.ExceptionCode = void 0;
      (function(ExceptionCode) {
        ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode["Unavailable"] = "UNAVAILABLE";
      })(exports.ExceptionCode || (exports.ExceptionCode = {}));
      var CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      var getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      var createCapacitor = (win) => {
        var _a, _b, _c, _d, _e;
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins2 = cap.Plugins = cap.Plugins || {};
        const capPlatforms = win.CapacitorPlatforms;
        const defaultGetPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const getPlatform = ((_a = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _a === void 0 ? void 0 : _a.getPlatform) || defaultGetPlatform;
        const defaultIsNativePlatform = () => getPlatform() !== "web";
        const isNativePlatform = ((_b = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _b === void 0 ? void 0 : _b.isNativePlatform) || defaultIsNativePlatform;
        const defaultIsPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const isPluginAvailable = ((_c = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _c === void 0 ? void 0 : _c.isPluginAvailable) || defaultIsPluginAvailable;
        const defaultGetPluginHeader = (pluginName) => {
          var _a2;
          return (_a2 = cap.PluginHeaders) === null || _a2 === void 0 ? void 0 : _a2.find((h) => h.name === pluginName);
        };
        const getPluginHeader = ((_d = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _d === void 0 ? void 0 : _d.getPluginHeader) || defaultGetPluginHeader;
        const handleError = (err) => win.console.error(err);
        const pluginMethodNoop = (_target, prop, pluginName) => {
          return Promise.reject(`${pluginName} does not have an implementation of "${prop}".`);
        };
        const registeredPlugins = /* @__PURE__ */ new Map();
        const defaultRegisterPlugin = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a2, _b2;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a2 = impl[prop]) === null || _a2 === void 0 ? void 0 : _a2.bind(impl);
              }
            } else if (impl) {
              return (_b2 = impl[prop]) === null || _b2 === void 0 ? void 0 : _b2.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, exports.ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, exports.ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback);
            const remove = async () => {
              const callbackId = await call;
              removeListener({
                eventName,
                callbackId
              }, callback);
            };
            const p = new Promise((resolve) => call.then(() => resolve({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins2[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([
              ...Object.keys(jsImplementations),
              ...pluginHeader ? [platform] : []
            ])
          });
          return proxy;
        };
        const registerPlugin2 = ((_e = capPlatforms === null || capPlatforms === void 0 ? void 0 : capPlatforms.currentPlatform) === null || _e === void 0 ? void 0 : _e.registerPlugin) || defaultRegisterPlugin;
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.pluginMethodNoop = pluginMethodNoop;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        cap.platform = cap.getPlatform();
        cap.isNative = cap.isNativePlatform();
        return cap;
      };
      var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      var Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      var registerPlugin = Capacitor.registerPlugin;
      var Plugins = Capacitor.Plugins;
      var registerWebPlugin = (plugin) => legacyRegisterWebPlugin(Capacitor, plugin);
      var WebPlugin = class {
        constructor(config) {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
          if (config) {
            console.warn(`Capacitor WebPlugin "${config.name}" config object was deprecated in v3 and will be removed in v4.`);
            this.config = config;
          }
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          return !!this.listeners[eventName].length;
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, exports.ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, exports.ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          this.listeners[eventName].splice(index, 1);
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      var WebView = /* @__PURE__ */ registerPlugin("WebView");
      var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      var CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = `; expires=${(options.expires || "").replace("expires=", "")}`;
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      var CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      var normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      var buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      var buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      var CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      var CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      exports.Capacitor = Capacitor;
      exports.CapacitorCookies = CapacitorCookies;
      exports.CapacitorException = CapacitorException;
      exports.CapacitorHttp = CapacitorHttp;
      exports.CapacitorPlatforms = CapacitorPlatforms;
      exports.Plugins = Plugins;
      exports.WebPlugin = WebPlugin;
      exports.WebView = WebView;
      exports.addPlatform = addPlatform;
      exports.buildRequestInit = buildRequestInit;
      exports.registerPlugin = registerPlugin;
      exports.registerWebPlugin = registerWebPlugin;
      exports.setPlatform = setPlatform;
    }
  });

  // node_modules/@capacitor/filesystem/dist/plugin.cjs.js
  var require_plugin_cjs = __commonJS({
    "node_modules/@capacitor/filesystem/dist/plugin.cjs.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      var core = require_index_cjs();
      exports.Directory = void 0;
      (function(Directory) {
        Directory["Documents"] = "DOCUMENTS";
        Directory["Data"] = "DATA";
        Directory["Library"] = "LIBRARY";
        Directory["Cache"] = "CACHE";
        Directory["External"] = "EXTERNAL";
        Directory["ExternalStorage"] = "EXTERNAL_STORAGE";
      })(exports.Directory || (exports.Directory = {}));
      exports.Encoding = void 0;
      (function(Encoding) {
        Encoding["UTF8"] = "utf8";
        Encoding["ASCII"] = "ascii";
        Encoding["UTF16"] = "utf16";
      })(exports.Encoding || (exports.Encoding = {}));
      var FilesystemDirectory = exports.Directory;
      var FilesystemEncoding = exports.Encoding;
      var Filesystem = core.registerPlugin("Filesystem", {
        web: () => Promise.resolve().then(function() {
          return web;
        }).then((m) => new m.FilesystemWeb())
      });
      function resolve(path) {
        const posix = path.split("/").filter((item) => item !== ".");
        const newPosix = [];
        posix.forEach((item) => {
          if (item === ".." && newPosix.length > 0 && newPosix[newPosix.length - 1] !== "..") {
            newPosix.pop();
          } else {
            newPosix.push(item);
          }
        });
        return newPosix.join("/");
      }
      function isPathParent(parent, children) {
        parent = resolve(parent);
        children = resolve(children);
        const pathsA = parent.split("/");
        const pathsB = children.split("/");
        return parent !== children && pathsA.every((value, index) => value === pathsB[index]);
      }
      var FilesystemWeb = class _FilesystemWeb extends core.WebPlugin {
        constructor() {
          super(...arguments);
          this.DB_VERSION = 1;
          this.DB_NAME = "Disc";
          this._writeCmds = ["add", "put", "delete"];
          this.downloadFile = async (options) => {
            var _a, _b;
            const requestInit = core.buildRequestInit(options, options.webFetchExtra);
            const response = await fetch(options.url, requestInit);
            let blob;
            if (!options.progress)
              blob = await response.blob();
            else if (!(response === null || response === void 0 ? void 0 : response.body))
              blob = new Blob();
            else {
              const reader = response.body.getReader();
              let bytes = 0;
              const chunks = [];
              const contentType = response.headers.get("content-type");
              const contentLength = parseInt(response.headers.get("content-length") || "0", 10);
              while (true) {
                const { done, value } = await reader.read();
                if (done)
                  break;
                chunks.push(value);
                bytes += (value === null || value === void 0 ? void 0 : value.length) || 0;
                const status = {
                  url: options.url,
                  bytes,
                  contentLength
                };
                this.notifyListeners("progress", status);
              }
              const allChunks = new Uint8Array(bytes);
              let position = 0;
              for (const chunk of chunks) {
                if (typeof chunk === "undefined")
                  continue;
                allChunks.set(chunk, position);
                position += chunk.length;
              }
              blob = new Blob([allChunks.buffer], { type: contentType || void 0 });
            }
            const result = await this.writeFile({
              path: options.path,
              directory: (_a = options.directory) !== null && _a !== void 0 ? _a : void 0,
              recursive: (_b = options.recursive) !== null && _b !== void 0 ? _b : false,
              data: blob
            });
            return { path: result.uri, blob };
          };
        }
        async initDb() {
          if (this._db !== void 0) {
            return this._db;
          }
          if (!("indexedDB" in window)) {
            throw this.unavailable("This browser doesn't support IndexedDB");
          }
          return new Promise((resolve2, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            request.onupgradeneeded = _FilesystemWeb.doUpgrade;
            request.onsuccess = () => {
              this._db = request.result;
              resolve2(request.result);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => {
              console.warn("db blocked");
            };
          });
        }
        static doUpgrade(event) {
          const eventTarget = event.target;
          const db = eventTarget.result;
          switch (event.oldVersion) {
            case 0:
            case 1:
            default: {
              if (db.objectStoreNames.contains("FileStorage")) {
                db.deleteObjectStore("FileStorage");
              }
              const store = db.createObjectStore("FileStorage", { keyPath: "path" });
              store.createIndex("by_folder", "folder");
            }
          }
        }
        async dbRequest(cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const req = store[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        async dbIndexRequest(indexName, cmd, args) {
          const readFlag = this._writeCmds.indexOf(cmd) !== -1 ? "readwrite" : "readonly";
          return this.initDb().then((conn) => {
            return new Promise((resolve2, reject) => {
              const tx = conn.transaction(["FileStorage"], readFlag);
              const store = tx.objectStore("FileStorage");
              const index = store.index(indexName);
              const req = index[cmd](...args);
              req.onsuccess = () => resolve2(req.result);
              req.onerror = () => reject(req.error);
            });
          });
        }
        getPath(directory, uriPath) {
          const cleanedUriPath = uriPath !== void 0 ? uriPath.replace(/^[/]+|[/]+$/g, "") : "";
          let fsPath = "";
          if (directory !== void 0)
            fsPath += "/" + directory;
          if (uriPath !== "")
            fsPath += "/" + cleanedUriPath;
          return fsPath;
        }
        async clear() {
          const conn = await this.initDb();
          const tx = conn.transaction(["FileStorage"], "readwrite");
          const store = tx.objectStore("FileStorage");
          store.clear();
        }
        /**
         * Read a file from disk
         * @param options options for the file read
         * @return a promise that resolves with the read file data result
         */
        async readFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          return { data: entry.content ? entry.content : "" };
        }
        /**
         * Write a file to disk in the specified location on device
         * @param options options for the file write
         * @return a promise that resolves with the file write result
         */
        async writeFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const doRecursive = options.recursive;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: doRecursive
              });
            }
          }
          if (!encoding && !(data instanceof Blob)) {
            data = data.indexOf(",") >= 0 ? data.split(",")[1] : data;
            if (!this.isBase64String(data))
              throw Error("The supplied data is not valid base64 content.");
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data instanceof Blob ? data.size : data.length,
            ctime: now,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
          return {
            uri: pathObj.path
          };
        }
        /**
         * Append to a file on disk in the specified location on device
         * @param options options for the file append
         * @return a promise that resolves with the file write result
         */
        async appendFile(options) {
          const path = this.getPath(options.directory, options.path);
          let data = options.data;
          const encoding = options.encoding;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const now = Date.now();
          let ctime = now;
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (occupiedEntry && occupiedEntry.type === "directory")
            throw Error("The supplied path is a directory.");
          const parentEntry = await this.dbRequest("get", [parentPath]);
          if (parentEntry === void 0) {
            const subDirIndex = parentPath.indexOf("/", 1);
            if (subDirIndex !== -1) {
              const parentArgPath = parentPath.substr(subDirIndex);
              await this.mkdir({
                path: parentArgPath,
                directory: options.directory,
                recursive: true
              });
            }
          }
          if (!encoding && !this.isBase64String(data))
            throw Error("The supplied data is not valid base64 content.");
          if (occupiedEntry !== void 0) {
            if (occupiedEntry.content instanceof Blob) {
              throw Error("The occupied entry contains a Blob object which cannot be appended to.");
            }
            if (occupiedEntry.content !== void 0 && !encoding) {
              data = btoa(atob(occupiedEntry.content) + atob(data));
            } else {
              data = occupiedEntry.content + data;
            }
            ctime = occupiedEntry.ctime;
          }
          const pathObj = {
            path,
            folder: parentPath,
            type: "file",
            size: data.length,
            ctime,
            mtime: now,
            content: data
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Delete a file from disk
         * @param options options for the file delete
         * @return a promise that resolves with the deleted file data result
         */
        async deleteFile(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (entry === void 0)
            throw Error("File does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [
            IDBKeyRange.only(path)
          ]);
          if (entries.length !== 0)
            throw Error("Folder is not empty.");
          await this.dbRequest("delete", [path]);
        }
        /**
         * Create a directory.
         * @param options options for the mkdir
         * @return a promise that resolves with the mkdir result
         */
        async mkdir(options) {
          const path = this.getPath(options.directory, options.path);
          const doRecursive = options.recursive;
          const parentPath = path.substr(0, path.lastIndexOf("/"));
          const depth = (path.match(/\//g) || []).length;
          const parentEntry = await this.dbRequest("get", [parentPath]);
          const occupiedEntry = await this.dbRequest("get", [path]);
          if (depth === 1)
            throw Error("Cannot create Root directory");
          if (occupiedEntry !== void 0)
            throw Error("Current directory does already exist.");
          if (!doRecursive && depth !== 2 && parentEntry === void 0)
            throw Error("Parent directory must exist");
          if (doRecursive && depth !== 2 && parentEntry === void 0) {
            const parentArgPath = parentPath.substr(parentPath.indexOf("/", 1));
            await this.mkdir({
              path: parentArgPath,
              directory: options.directory,
              recursive: doRecursive
            });
          }
          const now = Date.now();
          const pathObj = {
            path,
            folder: parentPath,
            type: "directory",
            size: 0,
            ctime: now,
            mtime: now
          };
          await this.dbRequest("put", [pathObj]);
        }
        /**
         * Remove a directory
         * @param options the options for the directory remove
         */
        async rmdir(options) {
          const { path, directory, recursive } = options;
          const fullPath = this.getPath(directory, path);
          const entry = await this.dbRequest("get", [fullPath]);
          if (entry === void 0)
            throw Error("Folder does not exist.");
          if (entry.type !== "directory")
            throw Error("Requested path is not a directory");
          const readDirResult = await this.readdir({ path, directory });
          if (readDirResult.files.length !== 0 && !recursive)
            throw Error("Folder is not empty");
          for (const entry2 of readDirResult.files) {
            const entryPath = `${path}/${entry2.name}`;
            const entryObj = await this.stat({ path: entryPath, directory });
            if (entryObj.type === "file") {
              await this.deleteFile({ path: entryPath, directory });
            } else {
              await this.rmdir({ path: entryPath, directory, recursive });
            }
          }
          await this.dbRequest("delete", [fullPath]);
        }
        /**
         * Return a list of files from the directory (not recursive)
         * @param options the options for the readdir operation
         * @return a promise that resolves with the readdir directory listing result
         */
        async readdir(options) {
          const path = this.getPath(options.directory, options.path);
          const entry = await this.dbRequest("get", [path]);
          if (options.path !== "" && entry === void 0)
            throw Error("Folder does not exist.");
          const entries = await this.dbIndexRequest("by_folder", "getAllKeys", [IDBKeyRange.only(path)]);
          const files = await Promise.all(entries.map(async (e) => {
            let subEntry = await this.dbRequest("get", [e]);
            if (subEntry === void 0) {
              subEntry = await this.dbRequest("get", [e + "/"]);
            }
            return {
              name: e.substring(path.length + 1),
              type: subEntry.type,
              size: subEntry.size,
              ctime: subEntry.ctime,
              mtime: subEntry.mtime,
              uri: subEntry.path
            };
          }));
          return { files };
        }
        /**
         * Return full File URI for a path and directory
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async getUri(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          return {
            uri: (entry === null || entry === void 0 ? void 0 : entry.path) || path
          };
        }
        /**
         * Return data about a file
         * @param options the options for the stat operation
         * @return a promise that resolves with the file stat result
         */
        async stat(options) {
          const path = this.getPath(options.directory, options.path);
          let entry = await this.dbRequest("get", [path]);
          if (entry === void 0) {
            entry = await this.dbRequest("get", [path + "/"]);
          }
          if (entry === void 0)
            throw Error("Entry does not exist.");
          return {
            type: entry.type,
            size: entry.size,
            ctime: entry.ctime,
            mtime: entry.mtime,
            uri: entry.path
          };
        }
        /**
         * Rename a file or directory
         * @param options the options for the rename operation
         * @return a promise that resolves with the rename result
         */
        async rename(options) {
          await this._copy(options, true);
          return;
        }
        /**
         * Copy a file or directory
         * @param options the options for the copy operation
         * @return a promise that resolves with the copy result
         */
        async copy(options) {
          return this._copy(options, false);
        }
        async requestPermissions() {
          return { publicStorage: "granted" };
        }
        async checkPermissions() {
          return { publicStorage: "granted" };
        }
        /**
         * Function that can perform a copy or a rename
         * @param options the options for the rename operation
         * @param doRename whether to perform a rename or copy operation
         * @return a promise that resolves with the result
         */
        async _copy(options, doRename = false) {
          let { toDirectory } = options;
          const { to, from, directory: fromDirectory } = options;
          if (!to || !from) {
            throw Error("Both to and from must be provided");
          }
          if (!toDirectory) {
            toDirectory = fromDirectory;
          }
          const fromPath = this.getPath(fromDirectory, from);
          const toPath = this.getPath(toDirectory, to);
          if (fromPath === toPath) {
            return {
              uri: toPath
            };
          }
          if (isPathParent(fromPath, toPath)) {
            throw Error("To path cannot contain the from path");
          }
          let toObj;
          try {
            toObj = await this.stat({
              path: to,
              directory: toDirectory
            });
          } catch (e) {
            const toPathComponents = to.split("/");
            toPathComponents.pop();
            const toPath2 = toPathComponents.join("/");
            if (toPathComponents.length > 0) {
              const toParentDirectory = await this.stat({
                path: toPath2,
                directory: toDirectory
              });
              if (toParentDirectory.type !== "directory") {
                throw new Error("Parent directory of the to path is a file");
              }
            }
          }
          if (toObj && toObj.type === "directory") {
            throw new Error("Cannot overwrite a directory with a file");
          }
          const fromObj = await this.stat({
            path: from,
            directory: fromDirectory
          });
          const updateTime = async (path, ctime2, mtime) => {
            const fullPath = this.getPath(toDirectory, path);
            const entry = await this.dbRequest("get", [fullPath]);
            entry.ctime = ctime2;
            entry.mtime = mtime;
            await this.dbRequest("put", [entry]);
          };
          const ctime = fromObj.ctime ? fromObj.ctime : Date.now();
          switch (fromObj.type) {
            // The "from" object is a file
            case "file": {
              const file = await this.readFile({
                path: from,
                directory: fromDirectory
              });
              if (doRename) {
                await this.deleteFile({
                  path: from,
                  directory: fromDirectory
                });
              }
              let encoding;
              if (!(file.data instanceof Blob) && !this.isBase64String(file.data)) {
                encoding = exports.Encoding.UTF8;
              }
              const writeResult = await this.writeFile({
                path: to,
                directory: toDirectory,
                data: file.data,
                encoding
              });
              if (doRename) {
                await updateTime(to, ctime, fromObj.mtime);
              }
              return writeResult;
            }
            case "directory": {
              if (toObj) {
                throw Error("Cannot move a directory over an existing object");
              }
              try {
                await this.mkdir({
                  path: to,
                  directory: toDirectory,
                  recursive: false
                });
                if (doRename) {
                  await updateTime(to, ctime, fromObj.mtime);
                }
              } catch (e) {
              }
              const contents = (await this.readdir({
                path: from,
                directory: fromDirectory
              })).files;
              for (const filename of contents) {
                await this._copy({
                  from: `${from}/${filename.name}`,
                  to: `${to}/${filename.name}`,
                  directory: fromDirectory,
                  toDirectory
                }, doRename);
              }
              if (doRename) {
                await this.rmdir({
                  path: from,
                  directory: fromDirectory
                });
              }
            }
          }
          return {
            uri: toPath
          };
        }
        isBase64String(str) {
          try {
            return btoa(atob(str)) == str;
          } catch (err) {
            return false;
          }
        }
      };
      FilesystemWeb._debug = true;
      var web = /* @__PURE__ */ Object.freeze({
        __proto__: null,
        FilesystemWeb
      });
      exports.Filesystem = Filesystem;
      exports.FilesystemDirectory = FilesystemDirectory;
      exports.FilesystemEncoding = FilesystemEncoding;
    }
  });

  // bridge/android-dl.js
  var require_android_dl = __commonJS({
    "bridge/android-dl.js"(exports, module) {
      var { Filesystem, Directory } = require_plugin_cjs();
      var { Capacitor } = require_index_cjs();
      var { nativeFetch: nativeFetch2 } = require_native_fetch();
      var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
      var D = Directory.Data;
      var IDX = "sun:dl:index";
      var jobs = /* @__PURE__ */ new Map();
      var byUrl = /* @__PURE__ */ new Map();
      var rd = () => {
        try {
          return JSON.parse(localStorage.getItem(IDX)) || [];
        } catch {
          return [];
        }
      };
      var wr = (l) => {
        try {
          localStorage.setItem(IDX, JSON.stringify(l));
        } catch {
        }
      };
      var uriOf = async (path) => Capacitor.convertFileSrc((await Filesystem.getUri({ path, directory: D })).uri);
      var exists = async (path) => {
        try {
          await Filesystem.stat({ path, directory: D });
          return true;
        } catch {
          return false;
        }
      };
      var rm = async (path, dir) => {
        try {
          dir ? await Filesystem.rmdir({ path, directory: D, recursive: true }) : await Filesystem.deleteFile({ path, directory: D });
        } catch {
        }
      };
      var refHeaders = (url) => {
        const h = { "User-Agent": UA };
        let ref = "";
        try {
          ref = globalThis.__refFor && globalThis.__refFor(url) || "";
        } catch {
        }
        if (ref) {
          h.Referer = ref;
          try {
            h.Origin = new URL(ref).origin;
          } catch {
          }
        }
        return h;
      };
      Filesystem.addListener("progress", (e) => {
        const j = byUrl.get(e.url);
        if (j && e.contentLength > 0) j.onBytes(e.bytes, e.contentLength);
      });
      async function pool(items, n, fn, stop) {
        let i = 0;
        await Promise.all(Array.from({ length: n }, async () => {
          while (i < items.length && !stop()) {
            const k = i++;
            await fn(items[k], k);
          }
        }));
      }
      async function dlFile(url, path, headers) {
        let last;
        for (let t = 0; t < 3; t++) {
          try {
            return await Filesystem.downloadFile({ url, path, directory: D, headers, recursive: true, progress: false });
          } catch (e) {
            last = e;
            await new Promise((r) => setTimeout(r, 500 * (t + 1)));
          }
        }
        throw last;
      }
      async function hlsDownload(url, dir, headers, job) {
        const get = async (u) => {
          const r = await nativeFetch2(u, { headers });
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text();
        };
        let text = await get(url), base = url;
        if (/#EXT-X-STREAM-INF/.test(text)) {
          const L = text.split(/\r?\n/);
          let best = null, bw = -1;
          for (let i = 0; i < L.length; i++) {
            const m = /#EXT-X-STREAM-INF:.*BANDWIDTH=(\d+)/.exec(L[i]);
            if (m && L[i + 1] && !L[i + 1].startsWith("#") && +m[1] > bw) {
              bw = +m[1];
              best = L[i + 1].trim();
            }
          }
          if (!best) throw new Error("playlist \u063A\u064A\u0631 \u0645\u062F\u0639\u0648\u0645");
          base = new URL(best, url).href;
          text = await get(base);
        }
        if (/#EXT-X-BYTERANGE/.test(text)) throw new Error("HLS \u0628\u0640 byte-range \u063A\u064A\u0631 \u0645\u062F\u0639\u0648\u0645");
        const lines = text.split(/\r?\n/), todo = [];
        let n = 0;
        const out = lines.map((l) => {
          const t = l.trim();
          if (!t) return l;
          if (t.startsWith("#")) {
            return t.replace(/URI="([^"]+)"/, (_m, u) => {
              if (/^data:/i.test(u)) return _m;
              const name2 = "k" + n++ + ".bin";
              todo.push([new URL(u, base).href, name2]);
              return 'URI="' + name2 + '"';
            });
          }
          const ext = (/\.(\w{2,4})(?:\?|$)/.exec(new URL(t, base).pathname) || [, "ts"])[1];
          const name = "s" + n++ + "." + ext;
          todo.push([new URL(t, base).href, name]);
          return name;
        });
        let done = 0;
        await pool(todo, 4, async ([u, name]) => {
          await dlFile(u, dir + "/" + name, headers);
          done++;
          job.send({ pct: Math.min(99, Math.round(done / todo.length * 100)) });
        }, () => job.cancelled);
        if (job.cancelled) throw new Error("cancelled");
        await Filesystem.writeFile({ path: dir + "/index.m3u8", directory: D, data: out.join("\n"), encoding: "utf8", recursive: true });
        return dir + "/index.m3u8";
      }
      module.exports = function install(H2, emit) {
        H2.set("dl:list", async () => {
          const out = [];
          for (const e of rd()) {
            if (!await exists(e.file)) continue;
            out.push({ ...e, fileUrl: await uriOf(e.file), posterUrl: e.posterFile && await exists(e.posterFile) ? await uriOf(e.posterFile) : "" });
          }
          for (const j of jobs.values()) out.unshift({ ...j.entry });
          return out;
        });
        H2.set("dl:cancel", async (_e, key) => {
          const j = jobs.get(key);
          if (j) {
            j.cancelled = true;
          }
          return true;
        });
        H2.set("dl:delete", async (_e, key) => {
          const l = rd(), e = l.find((x) => x.key === key);
          if (e) {
            await rm(e.isDir ? e.dir : e.file, e.isDir);
            if (e.posterFile) await rm(e.posterFile);
            wr(l.filter((x) => x.key !== key));
          }
          return true;
        });
        H2.set("dl:start", async (_e, job) => {
          job = job || {};
          const key = String(job.animeId) + ":" + String(job.num);
          if (jobs.has(key)) return { ok: false, error: "\u0627\u0644\u062A\u062D\u0645\u064A\u0644 \u062C\u0627\u0631\u064A" };
          const have = rd().find((x) => x.key === key);
          if (have && await exists(have.file)) return { ok: false, error: "\u0647\u0630\u0647 \u0627\u0644\u062D\u0644\u0642\u0629 \u0645\u062D\u0645\u0651\u0644\u0629 \u0645\u0646 \u0642\u0628\u0644" };
          const url = String(job.url || "");
          if (!/^https?:\/\//i.test(url)) return { ok: false, error: "\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" };
          const id = key.replace(/[^\w]+/g, "_") + "-" + Date.now().toString(36);
          const isHls = /\.m3u8(\?|$)/i.test(url) || job.type === "hls";
          const dir = "downloads/" + id, file = isHls ? dir + "/index.m3u8" : "downloads/" + id + ".mp4";
          const headers = refHeaders(url);
          let posterFile = "";
          try {
            if (/^https?:/i.test(job.poster || "")) {
              const pf = "downloads/p-" + id + ".jpg";
              await dlFile(job.poster, pf, { "User-Agent": UA, Referer: new URL(job.poster).origin + "/" });
              posterFile = pf;
            }
          } catch {
          }
          const entry = { key, animeId: job.animeId, name: job.name || "", poster: job.poster || "", posterFile, posterUrl: posterFile ? await uriOf(posterFile) : "", num: String(job.num), file, size: 0, t: Date.now(), status: "downloading", pct: 0, isDir: isHls, dir: isHls ? dir : "" };
          const J = { entry, cancelled: false, send(x) {
            Object.assign(entry, x || {});
            try {
              emit("dl:progress", { ...entry });
            } catch {
            }
          }, onBytes(got, total) {
            this.send({ got, total, pct: Math.min(99, Math.round(got / total * 100)) });
          } };
          jobs.set(key, J);
          (async () => {
            try {
              let size = 0;
              if (isHls) {
                await hlsDownload(url, dir, headers, J);
              } else {
                byUrl.set(url, J);
                try {
                  await dlFile(url, file, headers);
                } finally {
                  byUrl.delete(url);
                }
                if (J.cancelled) throw new Error("cancelled");
                try {
                  size = (await Filesystem.stat({ path: file, directory: D })).size || 0;
                } catch {
                }
                if (size < 200 * 1024) throw new Error("\u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u0645\u062D\u0645\u0651\u0644 \u0635\u063A\u064A\u0631 \u062C\u062F\u0627\u064B (\u0631\u0628\u0645\u0627 \u0623\u0631\u062C\u0639 \u0627\u0644\u0633\u064A\u0631\u0641\u0631 \u0635\u0641\u062D\u0629 \u0628\u062F\u0644 \u0627\u0644\u0641\u064A\u062F\u064A\u0648)");
              }
              wr([...rd().filter((x) => x.key !== key), { key, animeId: entry.animeId, name: entry.name, poster: entry.poster, posterFile, num: entry.num, file, size, t: Date.now(), status: "done", isDir: isHls, dir: entry.dir }]);
              jobs.delete(key);
              J.send({ status: "done", pct: 100, size });
            } catch (err) {
              await rm(isHls ? dir : file, isHls);
              if (posterFile) await rm(posterFile);
              jobs.delete(key);
              J.send({ status: J.cancelled ? "cancelled" : "error", error: String(err && err.message || err) });
            }
          })();
          return { ok: true, key };
        });
      };
    }
  });

  // bridge/android-hls.js
  var require_android_hls = __commonJS({
    "bridge/android-hls.js"(exports, module) {
      var { nativeFetch: nativeFetch2 } = require_native_fetch();
      var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
      var NativeLoader = class {
        constructor() {
          this.stats = { aborted: false, loaded: 0, retry: 0, total: 0, chunkCount: 0, bwEstimate: 0, loading: { start: 0, first: 0, end: 0 }, parsing: { start: 0, end: 0 }, buffering: { start: 0, first: 0, end: 0 } };
          this.context = null;
          this.ctrl = null;
        }
        destroy() {
          this.abort();
          this.context = null;
        }
        abort() {
          this.stats.aborted = true;
          try {
            this.ctrl && this.ctrl.abort();
          } catch {
          }
        }
        load(context, config, cb) {
          this.context = context;
          const s = this.stats;
          s.loading.start = performance.now();
          this.ctrl = new AbortController();
          const headers = { "User-Agent": UA };
          let ref = "";
          try {
            ref = globalThis.__refFor && globalThis.__refFor(context.url) || "";
          } catch {
          }
          if (ref) {
            headers.Referer = ref;
            try {
              headers.Origin = new URL(ref).origin;
            } catch {
            }
          }
          if (context.rangeEnd) headers.Range = "bytes=" + (context.rangeStart || 0) + "-" + (context.rangeEnd - 1);
          const timer = setTimeout(() => {
            if (!s.aborted) {
              this.abort();
              cb.onTimeout(s, context, null);
            }
          }, config.timeout || 3e4);
          nativeFetch2(context.url, { headers, signal: this.ctrl.signal }).then(async (r) => {
            clearTimeout(timer);
            if (s.aborted) return;
            if (!r.ok && r.status !== 206) return cb.onError({ code: r.status, text: "HTTP " + r.status }, context, null, s);
            const data = context.responseType === "arraybuffer" ? await r.arrayBuffer() : await r.text();
            s.loading.first = s.loading.end = performance.now();
            s.loaded = s.total = data.byteLength || data.length || 0;
            cb.onSuccess({ url: context.url, data }, s, context, null);
          }).catch((e) => {
            clearTimeout(timer);
            if (!s.aborted) cb.onError({ code: 0, text: String(e && e.message || e) }, context, null, s);
          });
        }
      };
      function install() {
        const Base = window.Hls;
        if (!Base || Base.__native) return;
        const P = new Proxy(Base, { construct(t, args) {
          const cfg = Object.assign({}, args[0] || {}, { loader: NativeLoader });
          return new t(cfg);
        } });
        P.__native = true;
        window.Hls = P;
      }
      module.exports = { install };
    }
  });

  // ../preload.js
  var require_preload = __commonJS({
    "../preload.js"() {
      var { contextBridge, ipcRenderer } = require_electron_mock();
      contextBridge.exposeInMainWorld("api", {
        get: (url) => ipcRenderer.invoke("addon:get", url),
        text: (url) => ipcRenderer.invoke("addon:text", url),
        translate: (t) => ipcRenderer.invoke("translate", t),
        anilist: (title) => ipcRenderer.invoke("anilist:info", title),
        bg: (o) => ipcRenderer.invoke("bg:set", o),
        onHidden: (cb) => ipcRenderer.on("app:hidden", () => cb()),
        notify: (o) => ipcRenderer.invoke("notify:show", o),
        onNotifyOpen: (cb) => ipcRenderer.on("notify:open", (_e, id) => cb(id)),
        anilistDesc: (names) => ipcRenderer.invoke("anilist:desc", names),
        anilistRelated: (names) => ipcRenderer.invoke("anilist:related", names),
        anilistChars: (id) => ipcRenderer.invoke("anilist:chars", id),
        cast: (title, isMovie) => ipcRenderer.invoke("cast:get", title, !!isMovie),
        castPerson: (id) => ipcRenderer.invoke("cast:person", id),
        torrent: (opts) => ipcRenderer.invoke("torrent:start", opts),
        transcode: (url) => ipcRenderer.invoke("transcode:start", url),
        acct: { me: () => ipcRenderer.invoke("acct:me"), login: (o) => ipcRenderer.invoke("acct:login", o), logout: () => ipcRenderer.invoke("acct:logout"), site: () => ipcRenderer.invoke("acct:site") },
        sync: { get: () => ipcRenderer.invoke("sync:get"), put: (b) => ipcRenderer.invoke("sync:put", b) },
        win: { min: () => ipcRenderer.invoke("win:min"), max: () => ipcRenderer.invoke("win:max"), close: () => ipcRenderer.invoke("win:close") },
        ar: {
          list: (o) => ipcRenderer.invoke("ar:list", o),
          search: (q) => ipcRenderer.invoke("ar:search", q),
          episodes: (id) => ipcRenderer.invoke("ar:episodes", id),
          streams: (ep) => ipcRenderer.invoke("ar:streams", ep),
          direct: (u) => ipcRenderer.invoke("ar:direct", u)
        },
        anilistCover: (n) => ipcRenderer.invoke("anilist:cover", n),
        dl: { list: () => ipcRenderer.invoke("dl:list"), start: (j) => ipcRenderer.invoke("dl:start", j), cancel: (k) => ipcRenderer.invoke("dl:cancel", k), remove: (k) => ipcRenderer.invoke("dl:delete", k), onProgress: (cb) => ipcRenderer.on("dl:progress", (_e, p) => cb(p)) },
        host: { resolve: (u) => ipcRenderer.invoke("host:resolve", u), check: (u) => ipcRenderer.invoke("host:check", u) },
        sd: { catalog: (o) => ipcRenderer.invoke("sd:catalog", o), meta: (id) => ipcRenderer.invoke("sd:meta", id), streams: (r) => ipcRenderer.invoke("sd:streams", r) },
        custom: { list: () => ipcRenderer.invoke("custom:list"), open: () => ipcRenderer.invoke("custom:open") },
        yt: { playlist: (ref) => ipcRenderer.invoke("yt:playlist", ref) },
        html: (url) => ipcRenderer.invoke("web:html", url),
        post: (url, form, ref) => ipcRenderer.invoke("web:post", url, form, ref),
        domains: () => ipcRenderer.invoke("sources:domains"),
        manga: (path) => ipcRenderer.invoke("manga:api", path),
        mlk: (url, post) => ipcRenderer.invoke("mlk:get", url, post),
        update: { version: () => ipcRenderer.invoke("app:version"), check: () => ipcRenderer.invoke("update:check"), install: (url) => ipcRenderer.invoke("update:install", url), onProgress: (cb) => ipcRenderer.on("update:progress", (_e, p) => cb(p)) },
        wp: { name: () => ipcRenderer.invoke("wp:name"), fs: (on) => ipcRenderer.invoke("wp:fs", on) },
        rpc: { set: (a) => ipcRenderer.invoke("rpc:set", a), enable: (on) => ipcRenderer.invoke("rpc:enable", on) },
        announce: () => ipcRenderer.invoke("announce:get"),
        zoom: { get: () => ipcRenderer.invoke("zoom:get"), set: (z) => ipcRenderer.invoke("zoom:set", z) },
        openExternal: (url) => ipcRenderer.invoke("open:external", url)
      });
    }
  });

  // bridge/entry.js
  var { Buffer: Buffer2 } = require_buffer();
  globalThis.Buffer = Buffer2;
  globalThis.global = globalThis;
  globalThis.process = globalThis.process || { env: {}, platform: "android", argv: [], versions: {}, cwd: () => "/", nextTick: (f, ...a) => setTimeout(() => f(...a), 0), on() {
  }, exit() {
  } };
  var { nativeFetch } = require_native_fetch();
  globalThis.fetch = nativeFetch;
  var electron = require_electron_mock();
  require_main();
  var H = electron.__handlers;
  var off = (msg) => async () => {
    throw new Error(msg + " \u2014 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u0639\u0644\u0649 \u0623\u0646\u062F\u0631\u0648\u064A\u062F");
  };
  var ok = (v) => async () => v;
  H.set("torrent:start", off("\u0627\u0644\u062A\u0648\u0631\u0646\u062A"));
  H.set("transcode:start", off("\u062A\u062D\u0648\u064A\u0644 \u0627\u0644\u0641\u064A\u062F\u064A\u0648"));
  require_android_dl()(H, electron.__emit);
  H.set("update:check", ok(null));
  H.set("update:install", ok({ ok: false, error: "\u062D\u0645\u0651\u0644 \u0645\u0644\u0641 APK \u0627\u0644\u062C\u062F\u064A\u062F \u064A\u062F\u0648\u064A\u0627" }));
  H.set("win:min", ok(true));
  H.set("win:max", ok(false));
  H.set("win:close", ok(true));
  H.set("wp:fs", ok(true));
  H.set("wp:name", ok("Android"));
  H.set("zoom:get", ok(1));
  H.set("zoom:set", async (_e, z) => Number(z) || 1);
  H.set("notify:show", ok(false));
  H.set("bg:set", ok(true));
  H.set("rpc:set", ok(true));
  H.set("rpc:enable", ok(true));
  H.set("custom:open", ok(""));
  H.set("open:external", async (_e, url) => {
    if (/^(https?|magnet):/i.test(url)) {
      await electron.shell.openExternal(url);
      return true;
    }
    return false;
  });
  H.set("app:version", async () => electron.app.getVersion());
  require_android_hls().install();
  require_preload();
  document.documentElement.classList.add("android");
  document.addEventListener("DOMContentLoaded", () => {
    const side = document.getElementById("side");
    if (side) document.body.appendChild(side);
  });
})();
/*! Bundled license information:

ieee754/index.js:
  (*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> *)

buffer/index.js:
  (*!
   * The buffer module from node.js, for the browser.
   *
   * @author   Feross Aboukhadijeh <https://feross.org>
   * @license  MIT
   *)

@capacitor/core/dist/index.cjs.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
