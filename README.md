# Query Planner Playground

A frontend SQL execution-plan visualizer that maps query structure to estimated operators, cost, and latency.

## Features
- Clause-aware plan generation (`WHERE`, `JOIN`, `GROUP BY`, `ORDER BY`, `LIMIT`)
- Index/partition toggles that alter estimated row scans
- Canvas-based operator graph rendering
- Cost and latency modeling for performance intuition

## Run
Open `index.html` in your browser.

Review burst seed PR (2026-02-27).
