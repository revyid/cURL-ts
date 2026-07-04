"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  curl: () => curl,
  parseCurlCommand: () => parseCurlCommand,
  toCurl: () => toCurl
});
module.exports = __toCommonJS(index_exports);

// src/parser.ts
var FLAGS_WITH_VALUE = /* @__PURE__ */ new Set([
  "-X",
  "--request",
  "-H",
  "--header",
  "-d",
  "--data",
  "--data-raw",
  "--data-binary",
  "--data-urlencode",
  "-F",
  "--form",
  "-A",
  "--user-agent",
  "-u",
  "--user",
  "-b",
  "--cookie",
  "-c",
  "--cookie-jar",
  "-e",
  "--referer",
  "--max-time",
  "--connect-timeout",
  "--retry",
  "--retry-delay"
]);
function parseCurlCommand(command) {
  const tokens = tokenize(command);
  let start = 0;
  if (tokens.length > 0 && (tokens[0] === "curl" || tokens[0].endsWith("/curl"))) start = 1;
  const options = {
    url: "",
    headers: {},
    verbose: false,
    redirect: "error",
    userAgent: "curl/7.81.0",
    includeHeaders: false,
    insecure: false,
    compressed: false
  };
  let i = start;
  while (i < tokens.length) {
    const token = tokens[i];
    if (token.startsWith("--") && token.includes("=")) {
      const eqIdx = token.indexOf("=");
      const flag = token.substring(0, eqIdx);
      const value = token.substring(eqIdx + 1);
      if (flag === "--request" || flag === "-X") options.method = value;
      else if (flag === "--header" || flag === "-H") addHeader(options, value);
      else if (flag === "--data" || flag === "--data-raw" || flag === "--data-binary") addData(options, value);
      else if (flag === "--data-urlencode") addUrlEncode(options, value);
      else if (flag === "--form" || flag === "-F") addForm(options, value);
      else if (flag === "--user-agent" || flag === "-A") options.userAgent = value;
      else if (flag === "--user" || flag === "-u") options.user = value;
      else if (flag === "--cookie" || flag === "-b") options.cookie = value;
      else if (flag === "--cookie-jar" || flag === "-c") options.cookieJar = value;
      else if (flag === "--referer" || flag === "-e") options.referer = value;
      else if (flag === "--max-time" || flag === "--connect-timeout") options.timeout = parseFloat(value) * 1e3;
      i++;
      continue;
    }
    if (token.startsWith("-") && !token.startsWith("--") && token.length > 2) {
      const flags = token.substring(1).split("");
      for (const ch of flags) {
        const flag = "-" + ch;
        if (FLAGS_WITH_VALUE.has(flag)) {
          options.method = flag === "-X" ? tokens[++i] : options.method;
          if (flag === "-H") addHeader(options, tokens[++i]);
          else if (flag === "-d") addData(options, tokens[++i]);
          else if (flag === "-F") addForm(options, tokens[++i]);
          else if (flag === "-A") options.userAgent = tokens[++i];
          else if (flag === "-u") options.user = tokens[++i];
          else if (flag === "-b") options.cookie = tokens[++i];
          else if (flag === "-c") options.cookieJar = tokens[++i];
          else if (flag === "-e") options.referer = tokens[++i];
        } else if (flag === "-X") {
          options.method = tokens[++i];
        } else if (flag === "-H") {
          addHeader(options, tokens[++i]);
        } else if (flag === "-d") {
          addData(options, tokens[++i]);
        } else if (flag === "-F") {
          addForm(options, tokens[++i]);
        } else if (flag === "-A") {
          options.userAgent = tokens[++i];
        } else if (flag === "-u") {
          options.user = tokens[++i];
        } else if (flag === "-b") {
          options.cookie = tokens[++i];
        } else if (flag === "-c") {
          options.cookieJar = tokens[++i];
        } else if (flag === "-e") {
          options.referer = tokens[++i];
        } else if (flag === "-v") options.verbose = true;
        else if (flag === "-k") options.insecure = true;
        else if (flag === "-L") options.redirect = "follow";
        else if (flag === "-i") options.includeHeaders = true;
        else if (flag === "-I") options.method = "HEAD";
        else if (flag === "-s") {
        } else if (flag === "-G") {
          options.method = "GET";
        } else if (flag === "--compressed") options.compressed = true;
      }
      i++;
      continue;
    }
    switch (token) {
      case "-X":
      case "--request":
        options.method = tokens[++i];
        break;
      case "-I":
      case "--head":
        options.method = "HEAD";
        break;
      case "-H":
      case "--header":
        addHeader(options, tokens[++i]);
        break;
      case "-d":
      case "--data":
      case "--data-raw":
      case "--data-binary":
        addData(options, tokens[++i]);
        break;
      case "--data-urlencode":
        addUrlEncode(options, tokens[++i]);
        break;
      case "-F":
      case "--form":
        addForm(options, tokens[++i]);
        break;
      case "-A":
      case "--user-agent":
        options.userAgent = tokens[++i];
        break;
      case "-u":
      case "--user":
        options.user = tokens[++i];
        break;
      case "-L":
      case "--location":
        options.redirect = "follow";
        break;
      case "-v":
      case "--verbose":
        options.verbose = true;
        break;
      case "-i":
      case "--include":
        options.includeHeaders = true;
        break;
      case "-G":
      case "--get":
        options.method = "GET";
        break;
      case "-b":
      case "--cookie":
        options.cookie = tokens[++i];
        break;
      case "-c":
      case "--cookie-jar":
        options.cookieJar = tokens[++i];
        break;
      case "-e":
      case "--referer":
        options.referer = tokens[++i];
        break;
      case "-k":
      case "--insecure":
        options.insecure = true;
        break;
      case "--compressed":
        options.compressed = true;
        break;
      case "-s":
      case "--silent":
        break;
      // ignore
      case "--max-time":
      case "--connect-timeout":
        options.timeout = parseFloat(tokens[++i]) * 1e3;
        break;
      default:
        if (!options.url && !token.startsWith("-")) options.url = token;
        break;
    }
    i++;
  }
  if (!options.url) throw new Error("No URL provided in curl command.");
  return options;
}
function addHeader(opts, value) {
  const colonIdx = value.indexOf(":");
  if (colonIdx === -1) {
    opts.headers[value.trim()] = "";
  } else {
    const key = value.substring(0, colonIdx).trim();
    const val = value.substring(colonIdx + 1).trim();
    opts.headers[key] = val;
  }
}
function addData(opts, value) {
  if (!opts.body) opts.body = value;
  else if (typeof opts.body === "string") opts.body += "&" + value;
  if (!opts.method) opts.method = "POST";
}
function addUrlEncode(opts, value) {
  if (!opts.queryParams) opts.queryParams = {};
  const eqIdx = value.indexOf("=");
  if (eqIdx > -1) {
    opts.queryParams[value.substring(0, eqIdx)] = decodeURIComponent(value.substring(eqIdx + 1));
  }
  if (!opts.method) opts.method = "POST";
}
function addForm(opts, value) {
  if (!opts.body || !Array.isArray(opts.body)) opts.body = [];
  opts.body.push([value.split("=")[0], value.includes("=") ? value.split("=").slice(1).join("=") : ""]);
  if (!opts.method) opts.method = "POST";
}
function tokenize(command) {
  const tokens = [];
  let current = "";
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  for (let i = 0; i < command.length; i++) {
    const char = command[i];
    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }
    if (char === "\\" && !inSingle) {
      if (inDouble && i + 1 < command.length && command[i + 1] === '"') {
        current += '"';
        i++;
        continue;
      }
      if (i + 1 < command.length && command[i + 1] === "\n") {
        i++;
        continue;
      }
      escaped = true;
      continue;
    }
    if (char === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }
    if (char === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }
    if ((char === " " || char === "	" || char === "\n" || char === "\r") && !inSingle && !inDouble) {
      if (current) {
        tokens.push(current);
        current = "";
      }
      continue;
    }
    current += char;
  }
  if (current) tokens.push(current);
  return tokens;
}

// src/browser.ts
function toCurl(options) {
  const parts = ["curl"];
  const method = options.method?.toUpperCase() || "GET";
  if (method !== "GET") parts.push(`-X ${method}`);
  if (options.verbose) parts.push("-v");
  if (options.insecure) parts.push("-k");
  if (options.redirect === "follow") parts.push("-L");
  if (options.includeHeaders) parts.push("-i");
  if (options.userAgent !== "curl/7.81.0") parts.push(`-A "${options.userAgent}"`);
  if (options.user) parts.push(`-u "${options.user}"`);
  if (options.cookie) parts.push(`-b "${options.cookie}"`);
  if (options.cookieJar) parts.push(`-c "${options.cookieJar}"`);
  if (options.referer) parts.push(`-e "${options.referer}"`);
  Object.entries(options.headers).forEach(([k, v]) => parts.push(`-H "${k}: ${v}"`));
  if (options.body) {
    if (typeof options.body === "string") parts.push(`-d '${options.body}'`);
    else if (Array.isArray(options.body)) options.body.forEach(([k, v]) => parts.push(`-F "${k}=${v}"`));
  }
  parts.push(`"${options.url}"`);
  return parts.join(" ");
}
async function curl(input, proxyUrl) {
  const start = performance.now();
  const options = typeof input === "string" ? parseCurlCommand(input) : input;
  if (proxyUrl) {
    const res2 = await fetch(proxyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(options)
    });
    const data = await res2.json();
    if (data.error) throw new Error(data.error);
    return data;
  }
  const { method = "GET", url, headers = {}, body, userAgent = "curl/7.81.0" } = options;
  const rh = new Headers(headers);
  rh.set("User-Agent", userAgent);
  const res = await fetch(url, {
    method: method.toUpperCase(),
    headers: rh,
    body: !["GET", "HEAD"].includes(method.toUpperCase()) ? typeof body === "string" ? body : JSON.stringify(body) : void 0
  });
  const rb = await res.json();
  return {
    status: res.status,
    statusText: res.statusText,
    headers: Object.fromEntries(res.headers.entries()),
    body: rb,
    url: res.url,
    ok: res.ok,
    duration: Math.round(performance.now() - start),
    curlCommand: toCurl(options)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  curl,
  parseCurlCommand,
  toCurl
});
