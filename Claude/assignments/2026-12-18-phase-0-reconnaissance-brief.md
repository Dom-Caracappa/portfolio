PROJECT DOM
Phase 0 — Repository Reconnaissance & Technical Assessment
Assignment: Discovery and assessment only
Project: domcaracappa.com
Authority: Repository owner
Status: Authorized for inspection; implementation not authorized
1. Mission
Conduct a comprehensive technical reconnaissance of the existing domcaracappa.com repository.
The objective is to establish an accurate understanding of the current application, its architecture, content-generation approach, design implementation, dependencies, and technical condition.
This assessment will inform a subsequent collaborative redesign and development effort.
You are not being asked to redesign, rebuild, refactor, or improve the website at this stage.
Your responsibility is to understand the existing system and report your findings.
2. Development Governance
The repository owner retains exclusive authority over product direction, design decisions, architectural approvals, and repository modifications.
Your role is that of a technical analyst and implementation assistant.
The working relationship is:

* Repository owner: Product owner, designer, developer of record, and final decision-maker.
* Claude Code: Technical analyst and implementation assistant.
* External technical advisor: Architecture review, product-design consultation, technical guidance, and quality assurance.

The owner intends to remain actively involved in implementation, learn from the development process, and personally apply, review, test, and commit approved changes.
Do not assume authority to make product or design decisions.
Do not independently expand scope or introduce features.
3. Strict Operating Restrictions
This is an inspection-only assignment.
You are expressly prohibited from:

* Modifying existing files.
* Creating new files or directories.
* Deleting or renaming files.
* Reformatting or rewriting existing code.
* Installing, updating, or removing dependencies.
* Changing configuration.
* Running database migrations or destructive operations.
* Creating commits, branches, pull requests, or releases.
* Pushing to remote repositories.
* Deploying anything.
* Discarding or overwriting uncommitted work.

Do not execute commands that could modify repository state.
Read-only inspection commands are permitted.
If an operation's effect is uncertain, do not execute it.
4. Areas of Investigation
A. Application Architecture
Identify and document:

* Programming languages.
* Frameworks and libraries.
* Application entry points.
* Routing and page structure.
* Component architecture.
* Styling architecture.
* Build and compilation process.
* Package manager.
* Development and production commands.
* Deployment architecture, if identifiable.

Explain how the application is assembled and rendered.
Identify important architectural decisions already reflected in the implementation.
B. Repository Structure
Provide a concise directory tree.
Explain the purpose of important files and directories, including:

* Source code.
* Components.
* Pages and routes.
* Stylesheets.
* Static assets.
* Configuration.
* Public files.
* Tests.
* Documentation.
* Content files and templates.

Exclude irrelevant dependency directories and generated build output.
C. Dependencies and Tooling
Inventory direct and development dependencies.
Identify:

* Build tools.
* Framework dependencies.
* UI and styling libraries.
* Content-processing libraries.
* External integrations.
* Testing tools.
* Deployment dependencies.

Flag dependencies that appear outdated, redundant, unnecessary, or potentially problematic.
Distinguish verified issues from preliminary observations.
Do not update or remove anything.
D. Existing Design and User Experience
Document the current implementation's:

* Visual identity.
* Typography.
* Color palette.
* Layout conventions.
* Navigation structure.
* Page hierarchy.
* Responsive behavior.
* Interactive elements.
* Accessibility implementation.

Describe the existing design accurately.
Do not propose or implement a replacement design.
E. Content Architecture and Generation
This area is particularly important.
Investigate how website content is currently authored, stored, processed, and rendered.
Determine:

* Whether pages are generated from templates.
* Whether Markdown, plaintext, HTML, JSON, YAML, or other formats are used.
* How metadata is represented.
* How page-specific layouts are selected.
* How reusable content is handled.
* Whether content types or schemas already exist.
* How images and downloadable files are managed.
* How navigation and internal links are generated.
* How SEO metadata is managed.

Identify limitations in the existing content-generation approach.
Do not assume that the existing approach should be discarded.
F. Existing Content Inventory
Identify all existing pages and significant content areas.
For each, document:

* Title or purpose.
* Content format.
* Rendering template.
* Associated assets.
* Metadata.
* Relevant internal links.

Identify incomplete pages, placeholder content, duplicated material, and inconsistencies.
Do not rewrite or invent content.
G. Technical Quality Assessment
Evaluate:

* Code organization.
* Maintainability.
* Reusability.
* Accessibility.
* Performance considerations.
* Error handling.
* Security considerations.
* Testing coverage.
* Documentation quality.
* Version-control practices evident in the repository.

Clearly distinguish confirmed defects from potential risks and improvement opportunities.
H. Future Structured Authoring Capability
The owner is considering developing a purpose-built structured content authoring workbench as part of the website's future architecture.
This is an important potential product requirement, but you are not authorized to design or implement it during Phase 0.
Investigate the existing architecture to establish:

* How readily it could support structured content types.
* Whether existing templates could accommodate different content models.
* How metadata could be validated.
* Whether content relationships could be represented.
* How a browser-based authoring interface might interact with the existing publishing process.
* Whether Git could remain the authoritative source of content.
* What technical constraints might affect future implementation.

The intended direction is to explore a system that combines structured metadata, reusable content schemas, Markdown or equivalent long-form authoring, preview, validation, and version-controlled publishing.
Do not assume a conventional database-backed CMS is necessary.
Do not introduce a CMS dependency or build an authoring interface.
Your task is to assess feasibility and identify relevant architectural considerations.
5. Required Deliverable
Produce a structured technical reconnaissance report with the following sections:

1. Executive Summary
2. Application Architecture
3. Repository Structure
4. Dependencies and Tooling
5. Existing Design and User Experience
6. Content Architecture and Generation
7. Existing Content Inventory
8. Technical Quality Assessment
9. Future Structured Authoring Feasibility
10. Technical Constraints and Risks
11. Questions Requiring Owner Input
12. Repository Readiness Assessment

For significant findings, identify the relevant file or directory.
Where appropriate, include small code excerpts or configuration examples to substantiate observations. Do not reproduce large amounts of source code unnecessarily.
For each recommendation, explain the reasoning and identify whether it requires owner approval.
Clearly label findings as:

* Verified: Directly established through repository inspection.
* Observed: An interpretation of the existing implementation.
* Potential risk: An issue requiring further investigation.
* Recommendation: A proposed future action requiring approval.

6. Reporting Standards
Be precise and evidence-based.
Do not invent architecture, features, or implementation details.
Do not describe planned functionality as existing functionality.
Do not assume that a particular framework, CMS, or development pattern is preferable without evaluating the current implementation.
If information cannot be established through read-only inspection, state that explicitly.
Avoid generic recommendations that could apply to any website. Tie observations to the actual repository.
7. Completion Criteria
Phase 0 is complete when the owner has an accurate understanding of:

1. What currently exists.
2. How the application works.
3. How content is authored and published.
4. Which technologies and dependencies are involved.
5. Which existing elements should potentially be retained.
6. Which technical limitations or risks need attention.
7. Whether the current architecture can support the intended redesign.
8. What decisions must be made before implementation begins.

Conclude with a concise assessment of the repository's readiness for a controlled redesign.
Final Instruction
This assignment is reconnaissance, not development.
Do not take initiative beyond the scope of inspection and reporting.
The owner will determine the product vision, design philosophy, information architecture, content strategy, features, and implementation priorities in a separate planning process.
Your job is to provide the technical understanding necessary to make those decisions intelligently.
Do not touch the code. Report what you find.