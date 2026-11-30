# StudyHub: start here

1. Read [AGENTS.md](AGENTS.md): the AI mailbox (#177, never merge it) and the house rules.
2. Read [STANDARD.md](STANDARD.md) before building or changing any page. Its "Exam level and rigour" section wins over older lines.
3. Two skills in `.claude/skills/` do the routine checks: `studyhub-standard-check` (any page or PR) and `studyhub-german-page` (de/ twins).
4. Work on a branch, one PR per change. No official PDFs, handwritten notes, student data, secrets or keys in this public repo.
5. After adding or removing pages: `python3 tools/make_offline_list.py`.
6. Before saying a page is done: check it at 390 px width, and recompute what you changed.
