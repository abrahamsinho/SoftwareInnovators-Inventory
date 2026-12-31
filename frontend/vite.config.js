function assetFileNames(asset) {
  const sourcePath = asset.originalFileNames[0]?.replace(/\\/g, '/');
  if (sourcePath?.match(/(?:^|\/)src\/assets\/Iconos\//)) {
    return 'Iconos/[name]-[hash][extname]';
  }

  const softwarePath = sourcePath?.match(/(?:^|\/)src\/assets\/Softwares\/([^/]+)\//);
  if (softwarePath) return `Softwares/${softwarePath[1]}/[name]-[hash][extname]`;

  return 'assets/[name]-[hash][extname]';
}

export default {
  esbuild: { jsx: 'automatic' },
  server: { port: 5173, proxy: { '/api': 'http://localhost:4000' } },
  build: { rollupOptions: { output: { assetFileNames } } }
};
