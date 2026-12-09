# PulseHook ⚡

**A lightweight, zero-backend HTTP API & JSON Playground built for fast browser-based API debugging.**

🔗 **Live Demo:** [https://shivabuddh563-spec.github.io/pulsehook/](https://shivabuddh563-spec.github.io/pulsehook/)

---

## 🎯 Overview

PulseHook removes the friction of testing REST APIs and inspecting JSON responses. Unlike heavy desktop clients, it runs entirely in the browser with zero server overhead—making it ideal for quick endpoint verification, payload formatting, and generating ready-to-use `cURL` or JavaScript `fetch()` snippets.

## ✨ Key Features

- **Multi-Method Request Builder:** Supports `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` requests with custom JSON headers and request bodies.
- **Real-Time Performance Metrics:** Displays HTTP status badges (`200`, `404`, `500`), exact round-trip latency in milliseconds (`ms`), and response payload size (`KB`).
- **Syntax-Highlighted JSON Inspector:** Automatically formats raw JSON responses with color-coded keys, strings, numbers, and booleans.
- **One-Click Code Export:** Converts any configured request into a copy-ready **`cURL`** command or **`JavaScript fetch()`** snippet.
- **Built-in Sample Presets:** Pre-loaded public API endpoints so reviewers can test all features in one click.
- **Persistent Request History:** Automatically saves recent API calls in `localStorage` for instant replay.

## 🛠 Tech Stack

- **Frontend:** Semantic HTML5, CSS3 (Custom Variables & Flexbox/Grid)
- **Logic & Networking:** Vanilla JavaScript (ES6+), Fetch API, Performance Timing API
- **Storage:** Browser `localStorage` API
- **Hosting:** GitHub Pages

## 🚀 Running Locally

1. Clone the repository:
   ```bash
   git clone [https://github.com/shivabuddh563-spec/pulsehook.git](https://github.com/shivabuddh563-spec/pulsehook.git)
   
