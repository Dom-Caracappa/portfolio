E2 is authorized under the previously agreed modified scope.
Approved implementation:

1. Pin pnpm to 10.30.3 using the packageManager field in package.json.
2. Set the Node engine constraint to Node 22.23.x.
3. Create .nvmrc specifying Node 22.23.4.
4. Verify consistency with Netlify's production environment.

The pnpm-workspace.yaml investigation is authorized, but changing its build-script permissions is NOT authorized yet.
Do not enable esbuild or sharp scripts until you have established whether they are necessary and explained the security implications.
Additional boundaries:

* No dependency upgrades.
* No lockfile changes without explanation and approval.
* Run frozen-lockfile installation and production build.
* Compare against E1.
* Report all modified files and test results.
* Confirm clean Git status.
* No commits, pushes, tags, deployments, or progression to E3.

Proceed with E2 and return the results for review.