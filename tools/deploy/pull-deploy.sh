#!/bin/sh
# Pull deploy for study-hub.ch, run ON the Infomaniak server by a scheduled task (every 5 minutes).
# It fetches main from GitHub with a read-only deploy key and copies it into the website folder,
# with the same exclusions as .github/workflows/deploy-infomaniak.yml. Uses no GitHub Actions minutes,
# so it keeps working when the repository is private.
#
# One-time setup (see tools/deploy/README.md):
#   1. ssh-keygen -t ed25519 -N '' -f ~/.ssh/studyhub_pull   (on the server)
#   2. GitHub repo -> Settings -> Deploy keys -> add ~/.ssh/studyhub_pull.pub, read-only
#   3. git clone git@github.com:mrisrijgd1/ETH-StudyHub.git ~/studyhub-data/deploy-repo
#      (with GIT_SSH_COMMAND='ssh -i ~/.ssh/studyhub_pull -o IdentitiesOnly=yes')
#   4. Infomaniak Manager -> Web hosting -> Scheduled tasks (Tâches planifiées): every 5 minutes,
#      command: sh ~/studyhub-data/deploy-repo/tools/deploy/pull-deploy.sh
set -eu
REPO="$HOME/studyhub-data/deploy-repo"
SITE="$HOME/sites/study-hub.ch/"
LOG="$HOME/studyhub-data/deploy.log"
LOCK="$HOME/studyhub-data/deploy.lock"
export GIT_SSH_COMMAND="ssh -i $HOME/.ssh/studyhub_pull -o IdentitiesOnly=yes -o BatchMode=yes"

mkdir "$LOCK" 2>/dev/null || exit 0          # another run is still busy
trap 'rmdir "$LOCK"' EXIT

cd "$REPO"
git fetch -q origin main
OLD=$(git rev-parse HEAD)
NEW=$(git rev-parse origin/main)
[ "$OLD" = "$NEW" ] && [ "${1:-}" != "--force" ] && exit 0

git reset -q --hard "$NEW"
rsync -rl --delete \
  --exclude='.git/' --exclude='.github/' --exclude='connector/' --exclude='handoff/' \
  --filter='P /.user.ini' --filter='P /_private/' --filter='P /ebooks/' \
  ./ "$SITE"
echo "$(date -u +%FT%TZ) deployed ${NEW} (was ${OLD})" >> "$LOG"
tail -n 500 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
