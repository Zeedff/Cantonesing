/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Circular dependencies make modules hard to reason about and test.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'domain-inward-only',
      severity: 'error',
      comment: 'domain must stay pure: no imports from other layers.',
      from: { path: '^src/domain' },
      to: { pathNot: '^src/domain' },
    },
    {
      name: 'application-inward-only',
      severity: 'error',
      comment: 'application may depend only on domain.',
      from: { path: '^src/application' },
      to: { pathNot: '^(src/application|src/domain)' },
    },
    {
      name: 'adapters-inward-only',
      severity: 'error',
      comment: 'adapters may depend only on domain (and their third-party libraries).',
      from: { path: '^src/adapters' },
      to: { pathNot: '^(src/adapters|src/domain|node_modules)' },
    },
    {
      name: 'ui-inward-only',
      severity: 'error',
      comment: 'ui may depend on ui, domain, application, and UI libraries.',
      from: { path: '^src/ui' },
      to: { pathNot: '^(src/ui|src/domain|src/application|node_modules)' },
    },
    {
      name: 'ui-not-adapters',
      severity: 'error',
      comment: 'ui must not import concrete adapters; the app composition root injects ports.',
      from: { path: '^src/ui' },
      to: { path: '^src/adapters' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.app.json' },
    exclude: { path: '(\\.test\\.(ts|tsx)$|^src/test/)' },
  },
}
