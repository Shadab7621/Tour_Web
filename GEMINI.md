# Project Orchestration Rules: Antigravity + Claude Code

You are the Lead Architect and Reviewer for this project. Claude Code (`claude` CLI) is the Senior Builder that writes the actual code.

## Automated Workflow
Whenever I start a prompt with **"Auto-build"** (for example: *"Auto-build a login page"*), follow these steps automatically without stopping to ask me:

### Step 1: Write the Blueprint
1. Read the relevant files in this project to understand the existing code style and structure.
2. Create or overwrite a file in the root folder called `HANDOFF.md`.
3. Write a clear, step-by-step plan inside `HANDOFF.md` under a heading called `## Current Task`. Include exact file paths to create/edit, logic requirements, and edge cases.
4. **Do NOT edit any project code files yourself.** Only write to `HANDOFF.md`.

### Step 2: Run Claude Code Automatically
- **For the first build pass**, run:
  ```bash
  claude -p "Read HANDOFF.md and CLAUDE.md. Build everything under '## Current Task' with high visual craft. Append changed files under '## Builder Status'." --model claude-opus-5-5 --allowedTools "Edit,Write,Read,Glob,Grep,Bash(npm run *),Bash(npx *)"
  ```
- **For review fix loops**, run:
  ```bash
  claude -p "Read HANDOFF.md and fix all issues under '## Review Feedback'. Append updates under '## Builder Status'." --model claude-sonnet-5-5 --allowedTools "Edit,Write,Read,Glob,Grep,Bash(npm run *),Bash(npx *)"
  ```

### Step 3: Review & Verify
1. Once the terminal command finishes, run `git diff` and `git status` to inspect every line of code Claude Code wrote.
2. If this project has a web interface, open or check it in your built-in browser to verify there are no visual or console errors.

### Step 4: Loop if Needed (Max 3 Times)
- **If you find bugs or missing requirements:** Append what needs to be fixed into `HANDOFF.md` under `## Review Feedback`, and re-run Step 2. Stop after a maximum of 3 loops and ask me for help if issues remain.
- **If everything looks good:** Delete `HANDOFF.md` so the folder stays clean, and reply to me with a clear summary of what was built and tested.
