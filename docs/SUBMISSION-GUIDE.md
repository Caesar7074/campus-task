# Submission checklist (Windows / VS Code)

1. Extract the archive into a new folder.
2. Install Node.js, Git, VS Code and either MongoDB Community Server or set up MongoDB Atlas.
3. Open the project folder using **File > Open Folder** in VS Code.
4. Run `npm ci` in the terminal.
5. Copy `server/.env.example` to `server/.env` with `Copy-Item server/.env.example server/.env`. Put your database URI in the private file.
6. Run `npm run dev`, open http://localhost:5173, and test the workflows. Optionally run `npm run seed` in another terminal.
7. Initialize a Git repository and commit the starting source. This helps Code0 inspect the project.
8. Follow CODE0-WORKSHEET.md and carry out four real Code0 activities. Record the results in README.md.
9. Rerun the tests and build. Add real screenshots as needed, with private information obscured.
10. Create a new **Public** GitHub repository named `campus-task` (or any name your college requests). Do not initialize it with a README, .gitignore or license if pushing the existing project.
11. Use the commands below, substituting your own username. Never put an access token or password in the repository.

## Initial commit (before Code0 activities)

```bash
git init -b main
git add .
git commit -m "Initial CampusTask MERN application"
```

If Git requests your name and email, use `git config user.name "Your Name"` and `git config user.email "your-email@example.com"` with your actual details (GitHub noreply email is fine).

## After Code0 activities

```bash
git status
git add .
git commit -m "Complete Code0 review and verification"
git remote add origin https://github.com/YOUR_USERNAME/campus-task.git
git push -u origin main
```

Use the normal Git credential/browser sign-in if prompted. Verify the repository is public, README renders, screenshots show, and the source tree includes client and server. Confirm that no .env file, node_modules or database credentials were pushed.

Submit the actual GitHub URL to your instructor only after successful push and completion of the Code0 log.
