/** Single source of truth for prompt URLs, CDN compatibility, and copied assets. */
export const INTERACTIVE_ASSET_PATH = '/vendor/interactive';

export const INTERACTIVE_LIBRARIES = [
  {
    package: 'katex',
    license: 'LICENSE',
    version: '0.16.38',
    // Pre-1.0 releases are compatible only within this minor version.
    compatibility: 'minor',
    entry: 'dist/katex.min.js',
    files: [
      'dist/katex.min.js',
      'dist/katex.min.css',
      'dist/contrib/auto-render.min.js',
      'dist/fonts',
    ],
    aliases: {},
    cdnjs: 'KaTeX',
  },
  {
    package: 'three',
    license: 'LICENSE',
    version: '0.160.0',
    compatibility: 'minor',
    entry: 'build/three.module.js',
    files: ['build', 'examples/jsm'],
    aliases: {},
    cdnjs: 'three.js',
  },
  {
    package: 'chart.js',
    license: 'LICENSE.md',
    version: '4.4.8',
    compatibility: 'major',
    entry: 'dist/chart.umd.js',
    files: ['dist/chart.umd.js'],
    aliases: {
      'dist/chart.umd.min.js': 'dist/chart.umd.js',
      'chart.umd.js': 'dist/chart.umd.js',
      'chart.umd.min.js': 'dist/chart.umd.js',
    },
    cdnjs: 'Chart.js',
  },
  {
    package: '@tailwindcss/browser',
    license: 'LICENSE',
    version: '4.1.18',
    compatibility: 'major',
    entry: 'dist/index.global.js',
    files: ['dist/index.global.js'],
    aliases: {},
    cdnjs: undefined,
  },
  {
    package: 'codemirror',
    license: 'LICENSE',
    version: '5.65.20',
    compatibility: 'major',
    entry: 'lib/codemirror.js',
    files: ['lib/codemirror.js', 'lib/codemirror.css', 'mode', 'addon', 'theme'],
    aliases: {},
    cdnjs: 'codemirror',
  },
  {
    package: 'pyodide',
    // The npm distribution ships no license file; its manifest names the license.
    license: 'package.json',
    version: '0.26.2',
    compatibility: 'minor',
    entry: 'pyodide.js',
    // Core runtime and standard library only: package wheels are not in the npm distribution.
    files: [
      'pyodide.js',
      'pyodide.mjs',
      'pyodide.asm.js',
      'pyodide.asm.wasm',
      'python_stdlib.zip',
      'pyodide-lock.json',
    ],
    aliases: {},
    cdnjs: undefined,
  },
] as const;

export function interactiveAssetBaseUrl(): string {
  // Next.js exposes this public setting to browser consumers at build time.
  try {
    return process.env.INTERACTIVE_ASSET_BASE_URL?.trim() || INTERACTIVE_ASSET_PATH;
  } catch {
    return INTERACTIVE_ASSET_PATH;
  }
}

export function interactiveLibraryUrl(
  name: string,
  file?: string,
  baseUrl = interactiveAssetBaseUrl(),
): string {
  const library = INTERACTIVE_LIBRARIES.find((entry) => entry.package === name);
  if (!library) throw new Error(`Unknown interactive library: ${name}`);
  return `${baseUrl.replace(/\/$/, '')}/${name}@${library.version}/${file ?? library.entry}`;
}

export function interactiveLibraryPrompt(): string {
  return [
    '## Available libraries',
    'The deployment hosts the libraries below. When a page needs one of them, load it from the URL listed here, exactly as written, instead of a public CDN. Load only libraries the page needs. Initialize classic-script libraries after their load event, or after DOMContentLoaded when using defer.',
    ...INTERACTIVE_LIBRARIES.map(
      (library) =>
        `- ${library.package} ${library.version}: ${interactiveLibraryUrl(library.package)}`,
    ),
    `- Three.js addons import-map prefix: ${interactiveLibraryUrl('three', 'examples/jsm/')}`,
    `- CodeMirror stylesheet: ${interactiveLibraryUrl('codemirror', 'lib/codemirror.css')}`,
    `- CodeMirror language modes prefix: ${interactiveLibraryUrl('codemirror', 'mode/')} (for example python/python.js)`,
    'Pyodide provides the Python standard library only; loadPackage and micropip are unavailable.',
    'Pages cannot reach the network: resources from any other URL are blocked.',
    'For Three.js use an import map with "three" and "three/addons/" set to the URLs above. Tailwind uses the v4 browser runtime, not the legacy v3 Play CDN API. The platform handles KaTeX automatically when math delimiters occur in page text; do not load or call KaTeX yourself.',
  ].join('\n');
}
