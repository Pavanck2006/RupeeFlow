const METHODS = new Set(["GET", "HEAD", "POST", "PUT", "DELETE"]);

const getBackendApiBase = () => {
  const configuredUrl = process.env.BACKEND_API_URL?.trim();
  if (!configuredUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const backendUrl = new URL(configuredUrl);
  if (
    backendUrl.protocol !== "https:" ||
    !backendUrl.pathname.replace(/\/+$/, "").endsWith("/api") ||
    backendUrl.search ||
    backendUrl.hash
  ) {
    throw new Error("BACKEND_API_URL must be an HTTPS API base URL ending in /api.");
  }
  return configuredUrl.replace(/\/+$/, "");
};

export default async function handler(req, res) {
  if (!METHODS.has(req.method)) {
    res.setHeader("Allow", [...METHODS].join(", "));
    return res.status(405).json({ success: false, error: "Method not allowed." });
  }

  const accessAssertion = req.headers["cf-access-jwt-assertion"];
  if (typeof accessAssertion !== "string" || !accessAssertion) {
    return res.status(401).json({
      success: false,
      error: "Private access gateway required.",
    });
  }

  try {
    const requestUrl = new URL(req.url, `https://${req.headers.host || "localhost"}`);
    if (!requestUrl.pathname.startsWith("/api/")) {
      return res.status(404).json({ success: false, error: "Route not found." });
    }

    const apiSuffix = requestUrl.pathname.slice("/api".length);
    const upstreamUrl = `${getBackendApiBase()}${apiSuffix}${requestUrl.search}`;
    const headers = new Headers({
      "Cf-Access-Jwt-Assertion": accessAssertion,
    });
    if (typeof req.headers["content-type"] === "string") {
      headers.set("Content-Type", req.headers["content-type"]);
    }
    if (typeof req.headers.accept === "string") {
      headers.set("Accept", req.headers.accept);
    }
    if (typeof req.headers.origin === "string") {
      headers.set("Origin", req.headers.origin);
    }

    let body;
    if (!["GET", "HEAD"].includes(req.method) && req.body !== undefined) {
      body = Buffer.isBuffer(req.body)
        ? req.body
        : typeof req.body === "string"
          ? req.body
          : JSON.stringify(req.body);
    }

    const upstream = await fetch(upstreamUrl, {
      method: req.method,
      headers,
      body,
    });

    res.statusCode = upstream.status;
    for (const header of ["content-type", "content-disposition", "cache-control"]) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }
    if (upstream.status === 204 || upstream.status === 304) {
      return res.end();
    }
    return res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error("Backend API proxy request failed:", error.message);
    if (!res.headersSent) {
      return res.status(502).json({
        success: false,
        error: "Backend API is unavailable.",
      });
    }
    return res.end();
  }
}
