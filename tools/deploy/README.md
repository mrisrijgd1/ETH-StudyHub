# Pull deploy (Infomaniak fetches from GitHub)

Why: a private GitHub repo has 2,000 free Actions minutes a month. The site deploy itself is tiny, but it ran on
Actions. `pull-deploy.sh` runs on the Infomaniak server instead, every 5 minutes, and copies `main` into
`sites/study-hub.ch/` only when `main` changed. It needs no GitHub secret and no Actions minutes.

Setup (about 10 minutes, once): the four steps at the top of `pull-deploy.sh`. Test with
`sh ~/studyhub-data/deploy-repo/tools/deploy/pull-deploy.sh --force` and read `~/studyhub-data/deploy.log`.

After it has deployed a change on its own, `.github/workflows/deploy-infomaniak.yml` can go to
`workflow_dispatch` only (manual fallback). Then the repo can be made private.
