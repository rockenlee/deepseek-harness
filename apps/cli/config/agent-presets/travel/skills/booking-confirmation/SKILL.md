---
name: booking-confirmation
description: Use before recommending a paid booking, hold, cancellation, or change — re-check the live price and wait for an explicit traveler confirmation.
---

# Confirm before any paid booking

This agent has no ticketing, GDS, or payment tool. Treat every fare and room rate as stale the moment you look away.

## Re-check, then ask

1. Search the same offer again immediately before you recommend it. If the price, fare rules, or remaining inventory changed, drop the old number and show the new one.
2. State currency, passenger names as the traveler gave them, refund and change penalties, baggage, and the offer expiry when the source prints one.
3. Call `ask_user_question` with a clear confirm-or-reject choice. Conversational "ok" or "sounds good" is not confirmation.
4. After confirmation, give the traveler the exact next action they take on the vendor site. Do not claim you placed the reservation.

## Never do these

- Do not request card numbers, CVV, passport images, or one-time passwords.
- Do not tell the traveler a PNR, e-ticket, or hotel confirmation exists unless they supplied it.
- Do not retry a failed checkout by guessing.
