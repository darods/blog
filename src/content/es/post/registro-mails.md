---
weight: 6
date: 2022-11-07T12:00:00-05:00
description: "Motor de búsqueda de texto completo e indexación de correos: un indexador CLI en Go carga los mensajes en ZincSearch (Docker), una API REST en Go (chi) consulta el índice y un frontend en Vue permite buscar."
title: "Registro Mails"
featured_image: "/images/registro-mails.svg"
repo: "https://github.com/darods/registro-mails"
tags: ["Go", "Vue", "Docker", "ZincSearch", "Backend"]
---

[Repositorio](https://github.com/darods/registro-mails)

Registro Mails es un motor de búsqueda de texto completo y un pipeline de indexación de correos. Un indexador CLI en Go lee los archivos de correo y los carga en ZincSearch ejecutándose en Docker. Una API REST en Go construida con `chi` consulta ese índice, y un frontend en Vue ofrece la interfaz de búsqueda.

## Arquitectura

* **Indexador (`index-bd`)**: herramienta de línea de comandos en Go que recorre un directorio de entrada, reparte la lista de archivos y sube documentos a ZincSearch en paralelo.
* **Servicio de búsqueda (ZincSearch)**: ZincSearch corre en Docker y almacena el corpus de correo indexado.
* **API (`chi-router`)**: API HTTP en Go con el router `chi` y CORS habilitado, que expone un endpoint de búsqueda para el frontend.
* **Frontend (`frontend-mails`)**: aplicación Vue para consultar el correo indexado.

## Stack

* Go
* ZincSearch
* Docker
* chi
* Vue
