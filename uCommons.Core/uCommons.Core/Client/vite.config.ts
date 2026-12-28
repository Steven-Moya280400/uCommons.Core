import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

const outDir = '../wwwroot/App_Plugins/uCommons.Core';

function fingerprintManifest(): Plugin {
  return {
    name: 'fingerprint-umbraco-package',
    apply: 'build',
    writeBundle(_, bundle) {
      const hash = createHash('sha256');
      for (const name of Object.keys(bundle).sort()) {
        const file = bundle[name];
        hash.update(name).update(file.type === 'chunk' ? file.code : file.source);
      }

      const version = hash.digest('hex').slice(0, 10);
      const manifest = readFileSync('public/umbraco-package.json', 'utf8');
      writeFileSync(`${outDir}/umbraco-package.json`, manifest.replace(/(\/App_Plugins\/[^"]+\.js)"/g, `$1?v=${version}"`));
    },
  };
}

export default defineConfig({
  base: '/App_Plugins/uCommons.Core/',
  plugins: [fingerprintManifest()],
  build: {
    lib: {
      entry: { 'ucommons-core': 'src/index.ts', 'ucommons-core-manifests': 'src/manifests.ts' },
      formats: ['es'],
      fileName: (_, name) => `${name}.js`,
    },
    outDir,
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: { external: [/^@umbraco/] },
  },
});
