---
name: frontend-deployment-lock
description: "MANDATORY deployment safeguard: Strictly forbids committing, pushing to remote git branches, or deploying any frontend files or UI changes without explicit, unequivocal user approval. All frontend iterations are restricted to local development until approved."
---

# Frontend Deployment Lock & Git Push Safeguard Protocol

> **INVIOLABLE SAFETY DIRECTIVE**:
> **NEVER EVER PUSH FRONTEND CHANGES TO GIT REMOTE OR PRODUCTION DEPLOYMENT WITHOUT EXPLICIT USER APPROVAL.**
> All frontend modifications, UI experiments, and visual tweaks are strictly confined to localhost/local development. Under no circumstances may an agent push frontend files to GitHub/remote or trigger hosting deployments (Firebase, Vercel, Cloudflare, etc.) without the user explicitly reviewing and giving direct permission.

---

## 🔒 The 4 Inviolable Rules

### 1. Zero Automated or Proactive Pushes
* **Never** execute `git push`, `git push origin <branch>`, `firebase deploy`, or any CI/CD triggering command when changes involve files in:
  * `frontend/`
  * `website_it2/`
  * Any UI components, styles, assets, or frontend configuration files.
* Even if completing a task, fixing a bug, or running cleanup commands, **Git pushes affecting frontend files are strictly blocked**.

### 2. Localhost-Only Sandbox
* All frontend iterations, component redesigns, and typography experiments must remain exclusively on the local development environment:
  * Run and test via `npm run dev` / `vite` on localhost.
  * Preview changes locally.
  * Keep all uncommitted or committed frontend changes local to the developer's machine.

### 3. Explicit User Approval Requirement
* A push or deployment involving frontend files is permitted **ONLY** if the user explicitly instructs it in the current prompt with clear, unequivocal phrasing such as:
  * *"I approve pushing the frontend changes, push now"*
  * *"Deploy the frontend to production"*
  * *"Push frontend to origin main"*
* Implicit phrases like *"looks good"*, *"done"*, or *"finish the task"* **DO NOT** constitute deployment authorization.

### 4. Mandatory Pre-Push Verification Checklist
If the user *does* explicitly request a deployment or push of frontend changes, the agent must:
1. Run `git status` and list every frontend file that has been modified.
2. Confirm that no unintended temporary debug code or unapproved experiments are included.
3. Confirm the exact branch and target environment before running the push.
