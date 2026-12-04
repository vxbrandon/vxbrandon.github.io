# Je-Yong Lee’s research site

## Publish on GitHub Pages

1. Create a public repository named YOUR-USERNAME.github.io under your GitHub account.
2. Extract this archive and commit its contents directly to the root of the main branch. The configuration file and index.md should sit at the top level.
3. Open Settings → Pages → Build and deployment. Select Deploy from a branch, main, and /(root), then save. Check the Pages deployment in Actions and open the site URL shown in Settings → Pages.
4. If you use a project repository instead, set baseurl in _config.yml to /REPOSITORY-NAME before publishing.

## Preview and write

With Ruby and Bundler installed, run `bundle install`, then `bundle exec jekyll serve`. Open http://localhost:4000. Run `bundle exec jekyll build` for a production build.

The homepage is index.md. Add a Markdown file named YYYY-MM-DD-short-title.md under _posts. Copy the example post’s front matter and set its title and description. The homepage and Writing page update automatically.

## Enable comments

Enable Discussions in the public repository’s settings. Install the giscus GitHub App for that repository and use https://giscus.app to select the repository and a discussion category such as Announcements. Copy data-repo, data-repo-id, data-category and data-category-id into the four corresponding giscus fields in _config.yml. Commit the change. The comment box appears under each research note. Readers sign in with GitHub to participate.
