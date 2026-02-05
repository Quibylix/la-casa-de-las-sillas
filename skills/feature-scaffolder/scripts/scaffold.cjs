const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const featureGroup = args.find(arg => !arg.startsWith('--'));
const moduleName = args.filter(arg => !arg.startsWith('--'))[2]; // If 3rd non-flag arg exists
const flags = args.filter(arg => arg.startsWith('--'));

if (!featureGroup) {
  console.error("Usage: node scaffold.cjs <feature-group> [module-name] [--action] [--component] [--schema]");
  console.error("Example: node scaffold.cjs auth login --action --component");
  process.exit(1);
}

// If user provided 3 args like "auth login", the 2nd is moduleName
const finalModuleName = args[1] && !args[1].startsWith('--') ? args[1] : null;

const featureDir = path.join(process.cwd(), 'src', 'features', featureGroup);
const folders = ['actions', 'components', 'schemas', 'utils', 'constants'];

folders.forEach(folder => {
  fs.mkdirSync(path.join(featureDir, folder), { recursive: true });
});

if (!finalModuleName) {
  console.log(`✅ Feature group '${featureGroup}' structure ready.`);
  process.exit(0);
}

const toPascal = (str) => str.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
const toCamel = (str) => str.split('-').map((word, index) => index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)).join('');

const pascalModule = toPascal(finalModuleName);
const camelModule = toCamel(finalModuleName);
const assetsDir = path.join(__dirname, '..', 'assets');

function createFile(template, folder, ext) {
  const destPath = path.join(featureDir, folder, `${finalModuleName}.${ext}`);
  if (fs.existsSync(destPath)) {
    console.warn(`⚠️  Skipping: ${path.relative(process.cwd(), destPath)} already exists.`);
    return;
  }
  let content = fs.readFileSync(path.join(assetsDir, template), 'utf8');
  content = content.replace(/{{Name}}/g, pascalModule).replace(/{{name}}/g, camelModule).replace(/{{kebab}}/g, finalModuleName);
  fs.writeFileSync(destPath, content);
  console.log(`Created: ${path.relative(process.cwd(), destPath)}`);
}

// Only create if flags are present, or if NO flags are present (default to all for backward compatibility but encourage flags)
const noFlags = flags.length === 0;

if (noFlags || flags.includes('--action')) {
  createFile('action.template.ts', 'actions', 'action.ts');
}
if (noFlags || flags.includes('--component')) {
  createFile('component.template.tsx', 'components', 'component.tsx');
}
if (noFlags || flags.includes('--schema')) {
  createFile('schema.template.ts', 'schemas', 'schema.ts');
}

console.log(`\n✅ Module '${finalModuleName}' updated in '${featureGroup}'`);
