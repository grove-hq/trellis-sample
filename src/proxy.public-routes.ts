// The routes src/proxy.ts lets through with no session, and the methods each
// takes. Anything else needs one. Kept free of imports so the coverage check
// can load it.

export type PublicRoute = {
  /** An exact path, `:name` for one segment, or a trailing `:name*`. */
  readonly path: string;
  /** A page takes GET only: a server action is a POST to the page that uses it. */
  readonly methods: readonly ("GET" | "POST" | "PUT" | "PATCH" | "DELETE")[];
  readonly why: string;
};

export const publicRoutes: readonly PublicRoute[] = [
  {
    path: "/login",
    methods: ["GET"],
    why: "The sign-in form, shown when no session exists yet.",
  },
  {
    path: "/api/login",
    methods: ["POST"],
    why: "Creates the session, so no session exists yet.",
  },
  {
    path: "/api/health",
    methods: ["GET"],
    why: "Uptime checks call it with no session; it returns no data.",
  },
];

const PATTERN = /^(\/[\w.-]+|\/:\w+)*(\/:\w+\*)?$/;

export function pathMatcher(pattern: string): (pathname: string) => boolean {
  if (!PATTERN.test(pattern)) throw new Error(`publicRoutes: unsupported path pattern '${pattern}'`);
  const source = pattern
    .split("/")
    .slice(1)
    .map((segment) => {
      if (/^:\w+\*$/.test(segment)) return "(?:/[^/]+)*";
      if (segment.startsWith(":")) return "/[^/]+";
      return `/${segment.replace(/[.]/g, "\\.")}`;
    })
    .join("");
  const regexp = new RegExp(`^${source}/?$`);
  return (pathname) => regexp.test(pathname);
}

const compiled = publicRoutes.map((route) => ({ route, matches: pathMatcher(route.path) }));

/** The entry that makes this request public, or undefined when it needs a session. */
export function publicRouteFor(pathname: string, method: string): PublicRoute | undefined {
  // HEAD is GET with no body.
  const asked = method === "HEAD" ? "GET" : method;
  return compiled.find(({ route, matches }) => matches(pathname) && route.methods.some((m) => m === asked))?.route;
}
