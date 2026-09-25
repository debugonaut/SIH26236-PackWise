# Frontend Deployment & Remote Push Lock

> **CRITICAL RULE**:
> **NEVER EVER PUSH FRONTEND CHANGES TO DEPLOYMENT OR REMOTE WITHOUT EXPLICIT USER APPROVAL.**

1. **Strict Localhost Boundary**: All frontend changes (`frontend/**`, `website_it2/**`, visual assets, and client configs) must remain strictly on localhost / local development.
2. **Blocked Commands**: You are strictly prohibited from executing `git push` (or `firebase deploy`, `vercel --prod`, etc.) whenever frontend files have been modified, created, or touched.
3. **Explicit Approval Gate**: Only if the user explicitly gives direct, unambiguous authorization (e.g. *"I approve pushing frontend changes, go ahead and push"*) are you permitted to push.
4. **No Assumptions**: Completing a task or making tests pass never implies permission to push frontend files.
