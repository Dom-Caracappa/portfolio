---
# Has its own page at /work/fastapi-docs-example/, with links to the live docs and the source.
# The page's text is Dom's own, from the project's README and documentation (decision 0067).
title: FastAPI Docs Example
summary: This project is a test environment to learn API documentation with FastAPI and Sphinx.
kind: project
date: "2025-06-02"
practice: [technical-communication]
topics: [technical-documentation]
tools: [FastAPI, reStructuredText, Sphinx]
artifacts:
  - label: "Live documentation on GitHub Pages"
    href: https://dom-caracappa.github.io/fastapi-docs-starter/
    format: HTML
  - label: "Source code on GitHub"
    href: https://github.com/Dom-Caracappa/fastapi-docs-starter
    format: HTML
---

## Features

- REST API endpoints: `/`, `/info`, `/health`, `/echo`, `/fact`, `/math-fact`
- Dynamic API docs built with Sphinx
- Hosted on GitHub Pages

## How it works

This project uses GitHub Actions to automatically build and deploy the Sphinx-generated documentation to GitHub Pages. Every time changes are pushed to the `main` branch, GitHub Actions runs a workflow:

1. Checkout the repository.
2. Set up Python and install dependencies.
3. Build the Sphinx HTML documentation.
4. Deploy the generated HTML files to the `gh-pages` branch using `ghp-import`.
