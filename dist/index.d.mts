/**
 * curl-parser.ts — Shared curl command parser.
 * Handles all common curl flags, short flag combos, --flag=value syntax,
 * quoted strings, escaped characters, line continuations, and edge cases.
 */
interface CurlOptions {
    method?: string;
    url: string;
    headers: Record<string, string>;
    body?: string | Record<string, string> | [string, string][];
    queryParams?: Record<string, string>;
    timeout?: number;
    verbose: boolean;
    user?: string;
    redirect: 'follow' | 'error' | 'manual';
    userAgent: string;
    referer?: string;
    cookie?: string;
    cookieJar?: string;
    includeHeaders: boolean;
    insecure: boolean;
    compressed: boolean;
}
declare function parseCurlCommand(command: string): CurlOptions;

/**
 * curl-ts/browser — Browser-side curl executor.
 * Executes parsed curl options via fetch (direct or proxy).
 */

interface CurlResponse<T = any> {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: T;
    url: string;
    ok: boolean;
    duration: number;
    curlCommand: string;
}
declare function toCurl(options: CurlOptions): string;
/**
 * Execute a curl command in the browser.
 * @param input - curl command string or CurlOptions object
 * @param proxyUrl - optional proxy endpoint URL (for bypassing CORS)
 */
declare function curl<T = any>(input: CurlOptions | string, proxyUrl?: string): Promise<CurlResponse<T>>;

export { type CurlOptions, type CurlResponse, curl, parseCurlCommand, toCurl };
