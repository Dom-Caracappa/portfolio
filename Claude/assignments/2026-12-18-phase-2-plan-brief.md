Let's do the Phase 2 technical foundation plan first.
Concept E is approved as the visual direction. The Claude artifact is our visual reference and should be treated as the design authority unless I explicitly approve a change.
For Phase 2, I want a thorough assessment and proposed implementation sequence covering:

* Existing technical debt identified during Phase 0.
* Build and deployment reliability.
* Node.js and package-manager version pinning.
* CI and preview deployment strategy.
* Existing stylesheet and page-title defects.
* Accessibility, performance, and validation foundations.
* Dependency and configuration review.
* Backup, rollback, and production release considerations.

A few boundaries:

1. This is a planning assignment only. Do not modify files or configuration.
2. Do not install dependencies, upgrade packages, or change the deployment configuration.
3. Separate essential foundation work from optional improvements.
4. Identify dependencies between proposed changes.
5. Explain the risks of leaving each identified issue unresolved.
6. Preserve the existing content, experiments, and useful historical material.
7. Do not begin implementing the design or modifying the homepage.

Keep Astro as the presumptive framework unless the assessment identifies a compelling reason to reconsider it.
Importantly, keep Content Collections and the broader content-model implementation in Phase 4. You may identify prerequisites or architectural implications during Phase 2, but don't expand the technical foundation assignment into a content architecture redesign.
Return a prioritized plan with proposed changes, affected files, dependencies, testing requirements, and acceptance criteria.
I will review and authorize individual implementation steps separately.
Once Phase 2 is agreed and completed, we'll develop the formal Concept E design system specification in Phase 3.