const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const featureGroup = args.find((arg) => !arg.startsWith("--"));
const moduleName = args.filter((arg) => !arg.startsWith("--"))[1];
const flags = args.filter((arg) => arg.startsWith("--"));

if (!featureGroup) {
  console.error(
    "Usage: node scaffold.cjs <feature-group> [module-name] [--api] [--component] [--schema] [--service]",
  );
  console.error(
    "Example: node scaffold.cjs auth login --api --component --service",
  );
  process.exit(1);
}

const finalModuleName = moduleName || null;

const featureDir = path.join(process.cwd(), "src", "features", featureGroup);
const folders = ["components", "schemas", "utils", "constants", "services", "api"];

folders.forEach((folder) => {
  fs.mkdirSync(path.join(featureDir, folder), { recursive: true });
});

if (!finalModuleName) {
  console.log(`✅ Feature group '${featureGroup}' structure ready.`);
  process.exit(0);
}

const toPascal = (str) =>
  str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
const toCamel = (str) =>
  str
    .split("-")
    .map((word, index) =>
      index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join("");

const pascalModule = toPascal(finalModuleName);
const camelModule = toCamel(finalModuleName);
const assetsDir = path.join(__dirname, "..", "assets");

function createFile(template, destPath) {
  if (fs.existsSync(destPath)) {
    console.warn(
      `⚠️  Skipping: ${path.relative(process.cwd(), destPath)} already exists.`,
    );
    return;
  }
  let content = fs.readFileSync(path.join(assetsDir, template), "utf8");
  content = content
    .replace(/{{Name}}/g, pascalModule)
    .replace(/{{name}}/g, camelModule)
    .replace(/{{kebab}}/g, finalModuleName)
    .replace(/{{group}}/g, featureGroup);

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, content);
  console.log(`Created: ${path.relative(process.cwd(), destPath)}`);
}

const noFlags = flags.length === 0;

if (noFlags || flags.includes("--api")) {
  createFile(
    "api.template.ts",
    path.join(
      process.cwd(),
      "src",
      "app",
      "api",
      featureGroup,
      finalModuleName,
      "route.ts",
    ),
  );
  createFile(
    "api-bridge.template.ts",
    path.join(featureDir, "api", `${finalModuleName}.api.ts`),
  );
}
if (noFlags || flags.includes("--component")) {
  createFile(
    "component.template.tsx",
    path.join(featureDir, "components", `${finalModuleName}.component.tsx`),
  );
}
if (noFlags || flags.includes("--schema")) {
  createFile(
    "schema.template.ts",
    path.join(featureDir, "schemas", `${finalModuleName}.schema.ts`),
  );
}
if (noFlags || flags.includes("--service")) {
  createFile(
    "service.template.ts",
    path.join(featureDir, "services", `${finalModuleName}.service.ts`),
  );
}

console.log(
  `\n✅ Module '${finalModuleName}' updated in '${featureGroup}' (API + Service)`,
);
