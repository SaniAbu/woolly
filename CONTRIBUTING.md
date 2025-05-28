# Contributing

## Git
- Commit messages should follow the form `<tag>: Does something.`. Tags are
  exactly the set of {`feat`, `fix`, `chore`, `refactor`, `docs`}. The message
  should be a normal present tense sentence.
- Branches should be named `<tag>/<description>`. Tags are exactly the set of
  {`feat`, `fix`, `chore`, `refactor`, `docs`}, and `<description>` is a short
  `kebab-case` title for the branch.
- PRs should always be reviewed by at least one person who has not worked on the
  branch.
- Commits on `master` are not allowed! All changes must be made through PRs.

## CI/CD
- Before every `feat` merge into `master`, update the version number in
  `Cargo.toml` (which follows semantic versioning) and enable tests as 
  appropriate.

