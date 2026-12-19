E0 UPDATE — NETLIFY PRODUCTION VERIFICATION
I inspected the Netlify dashboard directly.
1. Production deployment — verified
The currently published production deployment is:

* Site: `tech-writing-portfolio`
* Branch: `main`
* Commit: `3b70135c911097466cdcf3259f92c768d6117376`
* Deploy ID: `6ae2ae3f72e3ecada1c1f71a`
* Build ID: `6ae2ae3f72e3ecada1c1f718`
* Deployment: October 28, 2026
* Status: Published successfully

2. Build environment — verified

* Node.js: `22.23.4`
* npm: `10.9.9`
* pnpm: `10.30.3`
* Astro: `5.6.1`
* Build image: `noble-new-builds`
* Build command: `pnpm build`
* Publish directory: `dist`
* Build result: successful
* Build duration: approximately 3.7 seconds

Additional observations:

* Netlify ignored install scripts for `esbuild@0.25.2` and `sharp@0.33.5`.
* Browserslist data was reported as 18 months old.
* Neither warning prevented the production deployment.

3. Deployment history — investigation result
The Netlify Deploys page was inspected with:

* Status filter: Any status
* Time-frame filter: Any time frame

Only the currently published deployment appeared.
Searching for the earlier commit `bdc481a` returned no deployments.
The owner confirms that the normal workflow was pushing commits to GitHub and allowing Netlify to automatically build and publish them. Production was also used as the testing environment.
The owner believes the missing historical deployment records may be attributable to Netlify's deployment-retention policy. This is plausible, but the account plan and exact retention period have not been verified.
Record the earlier deployment history as unavailable in Netlify. Do not characterize the missing deployments as failed or assume they were never created.
GitHub commit history remains available and is the authoritative record of source changes.
4. Decisions and boundaries

* Do not request or use a Netlify personal access token.
* Do not change Netlify configuration.
* Do not lock automatic publishing.
* Do not create or push tags yet.
* Preserve the existing `pre-overhaul-2026` tag.

5. Next action
Update the E0 configuration record with the verified deployment and build information.
Prepare the proposed annotated tag:
`baseline/pre-phase2`
Target commit:
`3b70135c911097466cdcf3259f92c768d6117376`
Include the deploy ID and deployment date in the proposed tag message.
Return the final E0 report, identifying any remaining Netlify settings that still require manual verification.
Do not execute the tag command or make any repository or Netlify changes. E0 remains subject to owner review and approval.