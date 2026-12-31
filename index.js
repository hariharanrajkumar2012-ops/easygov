const path = require("node:path");

process.chdir(path.join(__dirname, "backend"));

import("./backend/index.js").catch((error) => {
  console.error("Failed to start EasyGov:", error);
  process.exitCode = 1;
});
