# India Credit Card Desk

A phone-first, single-page tool for comparing Indian credit cards by what they actually pay back.

**Open `index.html`** (or turn on GitHub Pages for this repo). No build step, no server, no tracking.

## What it does

- **Points to %** – type "N points per ₹X" and a point value; see the % back, how redemption changes it, and the common ways a headline rate leaks.
- **All cards** – 152 cards from 21 issuers, with rates across 15 kinds of spend, monthly caps, fees, forex, lounges and 2025–26 changes.
- **Compare 3** – any three cards side by side.
- **Choose** – set a month of spending; the tool tests card sets and shows the best one, two and three, after fees.
- **My wallet** – add the cards you hold; see which card to pay with for each kind of spend.

## How far to trust the data

Data was checked to **26 November 2026**. Every card carries a mark:

| Mark | Meaning | Cards |
|---|---|---|
| Filled dot | Checked against 2026 sources | 17 |
| Half dot | Partly checked for 2026 | 79 |
| Ring | Older public terms – confirm with the bank | 56 |

- Rates are estimates at the point value shown on each card (often ₹1 a point, which holds only for travel redemptions).
- Banks change terms often. Check the issuer's own page before applying or moving spending.
- It is not every card in India: niche co-brands and some bank-specific cards are left out.
- This is information, not financial advice.

## Files

- `index.html` – page and styles
- `cards.js` – the card database (edit this to update a card)
- `engine.js` – turns card rules and a spend pattern into rupees a year
- `app.js` – the five views

Your wallet and spend settings are saved only in your own browser.
