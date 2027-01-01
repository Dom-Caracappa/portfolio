---
# Has its own page at /work/pi-hole-setup/, with links to the live docs and the source.
# The page's text is Dom's own, from the published guide and an earlier draft of it (decision 0067).
title: Pi-Hole Setup
summary: A quick guide to creating a Pi-Hole for your home network.
kind: project
date: "2025-07-30"
practice: [technical-communication]
topics: [network-security, technical-documentation]
tools: [Pi-hole, Raspberry Pi]
artifacts:
  - label: "Live documentation on GitHub Pages"
    href: https://dom-caracappa.github.io/pi-hole-setup/
    format: HTML
  - label: "Source code on GitHub"
    href: https://github.com/Dom-Caracappa/pi-hole-setup
    format: HTML
---

Turning your Raspberry Pi 4 into a Pi-hole server (and potentially expanding it to run other network services like DHCP, Unbound, or even a local dashboard) is a fantastic way to improve your home network and learn about networking fundamentals.

## Who this is for

- Beginners new to Raspberry Pi or home networking
- Intermediate users who want a reusable setup reference

## What the guide covers

1. **Prep and Plan:** what is needed
2. **Install the OS:** Raspberry Pi OS Lite — a headless version of the OS that reduces resource overhead
3. **Install Pi-hole:** including *Unbound*, which will be used as our private recursive DNS resolver
4. **Route Traffic Through Pi-hole:** and what to do if your router doesn't allow custom DNS
5. **Final Testing Checklist**

## How it works

Instead of your devices going to Google, Cloudflare, or your ISP's DNS to resolve domains, they go to your Pi-hole, which checks your blocklists, then (optionally) passes allowed queries to Unbound.
