import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';

const files = process.argv.slice(2);
if (!files.length) throw new Error('Pass one or more .test.ts files.');
const { chromium } = await import(process.env.CSS_TEST_PLAYWRIGHT
  ? pathToFileURL(process.env.CSS_TEST_PLAYWRIGHT).href : 'playwright');
const skill = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modules = ['skillpies-testing', 'dom-testing'];
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CSS_TEST_BROWSER ? { executablePath: process.env.CSS_TEST_BROWSER } : {}),
});
let passed = 0;
let failed = 0;
try {
  for (const file of files) {
    if (!file.endsWith('.test.ts')) throw new Error(`Expected a .test.ts file: ${file}`);
    const source = stripTypeScriptTypes(await readFile(file, 'utf8'));
    for (const width of [1280, 375]) {
      let count;
      for (let index = 0; count === undefined || index < count; index++) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        try {
          await page.goto(pathToFileURL(resolve(dirname(file), 'index.html')).href);
          for (const name of modules) {
            await page.addScriptTag({ path: resolve(skill, 'references/testing', `${name}.cjs`) });
          }
          const result = await page.evaluate(async ({ source, index, modules }) => {
            const tests = [];
            const registry = globalThis.__SP_DEVELOPMENT_ENVIRONMENT_TEST_HELPERS__;
            globalThis.__cssTestModules = {};
            const urls = [];
            try {
              for (const name of modules) {
                const helper = registry[name]({ register: (name, fn) => tests.push({ name, fn }) });
                globalThis.__cssTestModules[name] = helper.exports;
                const code = Object.keys(helper.exports).map(key =>
                  `export const ${key} = globalThis.__cssTestModules[${JSON.stringify(name)}][${JSON.stringify(key)}];`
                ).join('\n');
                const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
                urls.push(url);
                source = source.replaceAll(`'${name}'`, JSON.stringify(url)).replaceAll(`"${name}"`, JSON.stringify(url));
              }
              const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
              urls.push(url);
              await import(url);
              if (!tests.length) throw new Error('No tests registered.');
              const test = tests[index];
              try {
                await Promise.race([
                  Promise.resolve().then(() => test.fn()),
                  new Promise((_, reject) => setTimeout(() => reject(new Error('Test exceeded 10 seconds')), 10000)),
                ]);
                return { count: tests.length, name: test.name };
              } catch (error) {
                return { count: tests.length, name: test.name, error: error.message };
              }
            } finally {
              urls.forEach(url => URL.revokeObjectURL(url));
            }
          }, { source, index, modules });
          count = result.count;
          if (result.error || errors.length) {
            failed++;
            console.error(`FAIL ${file} (${width}px): ${result.name}: ${result.error || errors.join('; ')}`);
          } else {
            passed++;
            console.log(`PASS ${file} (${width}px): ${result.name}`);
          }
        } finally {
          await page.close();
        }
      }
    }
  }
} finally {
  await browser.close();
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
