# Sports Analytics Platform

A mobile sports analytics app that helps users explore NBA player performance and betting-related context through interactive data visualizations and natural-language queries.

The goal of this project is to make player performance trends and market information easier to understand without manually digging through box scores, stat tables, or sportsbook apps.

---

## What This App Solves

Most sports stat and betting platforms:
- Show raw numbers with limited context
- Make it difficult to compare situational splits
- Do not combine performance trends with current market lines
- Require users to manually track line movement

This app aims to centralize those insights in one place by combining player analytics with live odds context.

---

## Core Features

### Player Data Explorer
- Search for NBA players
- View recent game performance using bar charts
- Apply performance filters such as:
    - Last N games
    - Home vs away
    - Rest / back-to-back games
    - Opponent context
- Hit-rate calculations against a reference line
- DNP handling (games not played are excluded from analysis)

#### Market & Odds Context
- Integrates an odds API to display **current market lines**
- Allows users to compare player performance directly against live lines
- Designed to help users make more informed decisions by combining data and market context

> **Note:** Line movement tracking is not fully implemented yet.  
> The current plan is to move odds logic to a backend service so lines can be polled over time, allowing users to see how much a line has moved rather than only the current value.

---

### AI Sports Query Engine
- Accepts natural-language questions (example:  
  `"Curry last 5 games points trending up or down"`)
- Parses queries into structured statistical intents
- Computes answers using game-level data
- Designed to be explainable and deterministic rather than a black box

#### Currently Supported Intents
- Player season averages
- Last N games statistics (with exact values)
- Home vs away performance
- Performance trends (up/down)
- General split-based performance queries

---

## Tech Stack

- **React Native (Expo)**
- **TypeScript (TS / TSX)**
- REST APIs for sports data and odds
- Custom data normalization and stat computation
- Chart-based data visualization

---

## Coming Soon / Planned Improvements

- Move odds and line tracking logic to a backend service
- Enable line movement tracking by polling market lines over time
- Expand AI query coverage, including:
    - Shooting percentages
    - Turnovers and steals
    - Performance in wins vs losses
    - Rest / fatigue splits
    - Conference and division splits
    - Performance against specific teams or opponents
    - Season-based filtering
    - Minutes-based performance splits
    - DNP tracking and summaries
- Additional chart polish and seasonal comparison views
- Continued improvements to AI intent parsing and accuracy

---

## Notes

This project is built as a single codebase with modular subsystems for analytics, odds context, and query parsing.  
The focus is on correctness, clarity, and real-world usability rather than premature optimization.
