---
weight: 6
date: 2022-11-07T12:00:00-05:00
description: "Full-text email search engine and indexing pipeline built with a Go CLI indexer that ingests emails into ZincSearch running in Docker, a Go (chi) REST API for querying, and a Vue frontend."
title: "Registro Mails"
featured_image: "/images/registro-mails.svg"
repo: "https://github.com/darods/registro-mails"
tags: ["Go", "Vue", "Docker", "ZincSearch", "Backend"]
---

[Repository](https://github.com/darods/registro-mails)

Registro Mails is a full-text email search engine and indexing pipeline. A Go CLI indexer reads email files and loads them into ZincSearch running in Docker. A Go REST API built with `chi` queries that index, and a Vue frontend provides the search interface.

## Architecture

* **Indexer (`index-bd`)**: a Go command-line tool that walks an input directory, splits the file list, and uploads documents to ZincSearch in parallel.
* **Search service (`index-bd` / ZincSearch)**: ZincSearch runs in Docker and stores the indexed mail corpus.
* **API (`chi-router`)**: a Go HTTP API using the `chi` router, with CORS enabled, exposing a search endpoint for the frontend.
* **Frontend (`frontend-mails`)**: a Vue application for querying indexed mail.

## Stack

* Go
* ZincSearch
* Docker
* chi
* Vue
