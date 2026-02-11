/**
 * HTTP Examples in Node.js
 * Based on Node.js documentation:
 * - Anatomy of an HTTP Transaction
 * - Enterprise Network Configuration
 */

import http from "node:http";
import https from "https";
import { HttpsProxyAgent } from "https-proxy-agent";

// ============================================================================
// TOPIC 1: ANATOMY OF AN HTTP TRANSACTION
// ============================================================================

/**
 * Example 1: Basic Server Creation
 * The simplest way to create an HTTP server
 */
function basicServer() {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello, World!\n");
  });

  server.listen(3000, () => {
    console.log("Basic server running on http://localhost:3000");
  });

  return server;
}

/**
 * Example 2: Accessing Request Method, URL, and Headers
 * Shows how to extract information from incoming requests
 */
function requestInfoServer() {
  const server = http.createServer((req, res) => {
    const { method, url, headers } = req;

    console.log(`Method: ${method}`);
    console.log(`URL: ${url}`);
    console.log("Headers:", headers);

    // Headers are always lowercased
    const userAgent = headers["user-agent"];

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        method,
        url,
        userAgent,
      }),
    );
  });

  server.listen(3001, () => {
    console.log("Request info server running on http://localhost:3001");
  });

  return server;
}

/**
 * Example 3: Reading Request Body
 * Demonstrates how to collect data from a POST/PUT request body
 */
function requestBodyServer() {
  const server = http.createServer((req, res) => {
    let body: Buffer[] = [];

    req
      .on("data", (chunk) => {
        body.push(chunk);
      })
      .on("end", () => {
        const requestBody = Buffer.concat(body).toString();
        console.log("Request body:", requestBody);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            received: requestBody,
          }),
        );
      })
      .on("error", (err) => {
        console.error("Request error:", err);
        res.statusCode = 400;
        res.end("Bad Request");
      });
  });

  server.listen(3002, () => {
    console.log("Request body server running on http://localhost:3002");
  });

  return server;
}

/**
 * Example 4: Setting Status Codes and Headers
 * Shows different ways to configure response
 */
function statusAndHeadersServer() {
  const server = http.createServer((req, res) => {
    const { url } = req;

    // Route handling
    if (url === "/not-found") {
      res.statusCode = 404;
      res.end("Resource not found");
      return;
    }

    if (url === "/json") {
      // Method 1: Set status and headers separately
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.setHeader("X-Powered-By", "Node.js");
      res.end(JSON.stringify({ message: "Hello!" }));
      return;
    }

    if (url === "/explicit") {
      // Method 2: Use writeHead to set everything at once
      res.writeHead(200, {
        "Content-Type": "text/plain",
        "X-Custom-Header": "custom-value",
      });
      res.end("Using writeHead");
      return;
    }

    // Default response
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Try /json, /not-found, or /explicit");
  });

  server.listen(3003, () => {
    console.log("Status and headers server running on http://localhost:3003");
  });

  return server;
}

/**
 * Example 5: Echo Server with Error Handling
 * A complete example showing request/response piping and error handling
 */
function echoServer() {
  const server = http.createServer((req, res) => {
    // Handle request stream errors
    req.on("error", (err) => {
      console.error("Request error:", err);
      res.statusCode = 400;
      res.end("Bad Request");
    });

    // Handle response stream errors
    res.on("error", (err) => {
      console.error("Response error:", err);
    });

    // Simple routing: only echo POST requests to /echo
    if (req.method === "POST" && req.url === "/echo") {
      // Pipe request directly to response (streaming)
      req.pipe(res);
    } else if (req.url === "/echo") {
      res.statusCode = 405; // Method Not Allowed
      res.setHeader("Allow", "POST");
      res.end("Method not allowed. Use POST.");
    } else {
      res.statusCode = 404;
      res.end("Not Found. Try POST to /echo");
    }
  });

  server.listen(3004, () => {
    console.log("Echo server running on http://localhost:3004");
  });

  return server;
}

/**
 * Example 6: Complete Request-Response Example
 * Returns all request data as JSON
 */
function completeServer() {
  const server = http.createServer((req, res) => {
    const { method, url, headers } = req;
    let body: Buffer[] = [];

    req
      .on("error", (err) => {
        console.error("Request error:", err);
        res.statusCode = 400;
        res.end("Bad Request");
      })
      .on("data", (chunk) => {
        body.push(chunk);
      })
      .on("end", () => {
        res.on("error", (err) => {
          console.error("Response error:", err);
        });

        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");

        const responseBody = {
          method,
          url,
          headers,
          body: Buffer.concat(body).toString(),
        };

        res.end(JSON.stringify(responseBody, null, 2));
      });
  });

  server.listen(3005, () => {
    console.log("Complete server running on http://localhost:3005");
  });

  return server;
}

// ============================================================================
// TOPIC 2: ENTERPRISE NETWORK CONFIGURATION
// ============================================================================

/**
 * Example 7: Using Environment Variables for Proxy
 * To run this example, set these environment variables:
 *
 * export HTTP_PROXY=http://proxy.company.com:8080
 * export HTTPS_PROXY=http://proxy.company.com:8080
 * export NO_PROXY=localhost,127.0.0.1,.company.com
 * export NODE_USE_ENV_PROXY=1
 *
 * Or use command-line flag:
 * node --use-env-proxy script.js
 */
function makeRequestWithEnvProxy() {
  const options = {
    hostname: "api.example.com",
    port: 443,
    path: "/data",
    method: "GET",
  };

  const req = https.request(options, (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
  });

  req.end();
}

/**
 * Example 8: Programmatic Proxy Configuration
 * Configure proxy using HttpsProxyAgent
 */
function makeRequestWithProxy() {
  // Using https-proxy-agent package
  const proxyUrl = "http://proxy.company.com:8080";
  const agent = new HttpsProxyAgent(proxyUrl);

  const options = {
    hostname: "api.example.com",
    port: 443,
    path: "/data",
    method: "GET",
    agent, // Use the proxy agent
  };

  const req = https.request(options, (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
  });

  req.end();
}

/**
 * Example 9: Global Proxy Configuration
 * Configure proxy for all subsequent requests
 */
function configureGlobalProxy() {
  const proxyUrl = "http://proxy.company.com:8080";
  const httpAgent = new HttpsProxyAgent(proxyUrl);
  const httpsAgent = new HttpsProxyAgent(proxyUrl);

  // Note: This affects http/https requests but NOT fetch()
  // @ts-ignore - overriding globalAgent
  http.globalAgent = httpAgent;
  // @ts-ignore - overriding globalAgent
  https.globalAgent = httpsAgent;

  // Now all requests will use the proxy
  https.get("https://api.example.com/data", (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });
}

/**
 * Example 10: Proxy with Authentication
 * Include credentials in the proxy URL
 */
function makeRequestWithAuthenticatedProxy() {
  // Note: Use a secret manager in production, not hardcoded credentials
  const proxyUrl = "http://username:password@proxy.company.com:8080";
  const agent = new HttpsProxyAgent(proxyUrl);

  const options = {
    hostname: "api.example.com",
    port: 443,
    path: "/data",
    method: "GET",
    agent,
  };

  const req = https.request(options, (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
  });

  req.end();
}

/**
 * Example 11: Using System CA Certificates
 * Enable system certificate store
 *
 * Run with:
 * export NODE_USE_SYSTEM_CA=1
 * node script.js
 *
 * Or:
 * node --use-system-ca script.js
 */
function makeRequestWithSystemCA() {
  const options = {
    hostname: "internal.company.com",
    port: 443,
    path: "/api/data",
    method: "GET",
  };

  const req = https.request(options, (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
    console.error("If using self-signed certs, use NODE_USE_SYSTEM_CA=1");
  });

  req.end();
}

/**
 * Example 12: Custom CA Certificates per Request
 * Specify CA certificates for individual requests
 */
function makeRequestWithCustomCA() {
  // Load custom CA certificate
  const customCA = `-----BEGIN CERTIFICATE-----
... your CA certificate here ...
-----END CERTIFICATE-----`;

  const options = {
    hostname: "internal.company.com",
    port: 443,
    path: "/api/data",
    method: "GET",
    ca: [customCA], // Custom CA for this request
  };

  const req = https.request(options, (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
  });

  req.end();
}

/**
 * Example 13: Using Additional CA Certificates
 * Add extra CA certificates via environment variable
 *
 * Run with:
 * export NODE_EXTRA_CA_CERTS=/path/to/company-ca-bundle.pem
 * node script.js
 */
function makeRequestWithExtraCerts() {
  const options = {
    hostname: "internal.company.com",
    port: 443,
    path: "/api/data",
    method: "GET",
  };

  const req = https.request(options, (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
    console.error("Set NODE_EXTRA_CA_CERTS=/path/to/ca-bundle.pem");
  });

  req.end();
}

/**
 * Example 14: Combining System CA and Extra Certs
 * Use both system certificates and additional certificates
 *
 * Run with:
 * export NODE_USE_SYSTEM_CA=1
 * export NODE_EXTRA_CA_CERTS=/path/to/additional-cas.pem
 * node script.js
 */
function makeRequestWithCombinedCerts() {
  const options = {
    hostname: "internal.company.com",
    port: 443,
    path: "/api/data",
    method: "GET",
  };

  const req = https.request(options, (res) => {
    let data = "";

    res.on("data", (chunk) => {
      data += chunk;
    });

    res.on("end", () => {
      console.log("Response:", data);
    });
  });

  req.on("error", (err) => {
    console.error("Request error:", err);
  });

  req.end();
}

// ============================================================================
// EXPORT FUNCTIONS FOR TESTING
// ============================================================================

export {
  // Anatomy of an HTTP Transaction
  basicServer,
  requestInfoServer,
  requestBodyServer,
  statusAndHeadersServer,
  echoServer,
  completeServer,
  // Enterprise Network Configuration
  makeRequestWithEnvProxy,
  makeRequestWithProxy,
  configureGlobalProxy,
  makeRequestWithAuthenticatedProxy,
  makeRequestWithSystemCA,
  makeRequestWithCustomCA,
  makeRequestWithExtraCerts,
  makeRequestWithCombinedCerts,
};

// ============================================================================
// DEMO: RUN EXAMPLES
// ============================================================================

if (import.meta.url === `file://${process.argv[1]}`) {
  // Uncomment the example you want to run:

  // Anatomy of an HTTP Transaction Examples
  basicServer();
  // requestInfoServer();
  // requestBodyServer();
  // statusAndHeadersServer();
  // echoServer();
  // completeServer();

  // Enterprise Network Configuration Examples
  // makeRequestWithEnvProxy();
  // makeRequestWithProxy();
  // configureGlobalProxy();
  // makeRequestWithAuthenticatedProxy();
  // makeRequestWithSystemCA();
  // makeRequestWithCustomCA();
  // makeRequestWithExtraCerts();
  // makeRequestWithCombinedCerts();

  console.log("Uncomment an example function to run it!");
}
