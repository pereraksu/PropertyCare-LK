import { existsSync, readFileSync, readdirSync } from "node:fs";

process.env.NODE_ENV = "production";
process.env.CLIENT_URL = "https://propertycare.example.invalid";
process.env.JWT_SECRET = "ci-only-secret-not-for-real-deployment";
process.env.MONGODB_URI =
    "mongodb://127.0.0.1:27017/isolated-ci-test";

const results = [];

function check(name, passed) {
    results.push({
        Test: name,
        Passed: Boolean(passed)
    });
}

check("Non-root runtime", process.getuid() !== 0);

check(
    "Backend build exists",
    existsSync("dist/server.js")
);

check(
    "Frontend build exists",
    existsSync("../client/dist/index.html")
);

check(
    "Environment files absent",
    !existsSync(".env") &&
    !existsSync("../client/.env") &&
    !existsSync("../.env")
);

const imported = await import("./dist/app.js");
const app = imported.default.default ?? imported.default;

const server = app.listen(0, "127.0.0.1");

await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
});

try {
    const base =
        `http://127.0.0.1:${server.address().port}`;

    const indexHtml = readFileSync(
        "../client/dist/index.html",
        "utf8"
    );

    let response = await fetch(base + "/");

    check(
        "React homepage",
        response.status === 200 &&
        await response.text() === indexHtml
    );

    response = await fetch(base + "/dashboard");

    check(
        "React Router deep link",
        response.status === 200 &&
        await response.text() === indexHtml
    );

    const asset = readdirSync("../client/dist/assets")
        .find(name => name.endsWith(".js"));

    response = await fetch(base + "/assets/" + asset);

    check("Static assets", response.status === 200);

    response = await fetch(base + "/api/auth/me");

    check(
        "Authentication protection",
        response.status === 401
    );

    response = await fetch(base + "/api/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: "{}"
    });

    check("CSRF protection", response.status === 403);

    response = await fetch(base + "/api/health");

    check(
        "Disconnected database health check",
        response.status === 503
    );
} finally {
    await new Promise(resolve => server.close(resolve));
}

console.table(results);

const passed = results.filter(item => item.Passed).length;

console.log({
    TotalTests: results.length,
    Passed: passed,
    Failed: results.length - passed
});

process.exitCode = passed === results.length ? 0 : 1;
