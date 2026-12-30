# Neap

A concept site for a fictional underwater hotel. Nine villas stand on a ring of pier; each has a deck above the tide and a bedroom six metres below it. The mouse wheel plays the whole visit like a film.

**Live:** https://servicecentrnational003-afk.github.io/neap-concept/

[![Neap at night](promo/cover.jpg)](https://servicecentrnational003-afk.github.io/neap-concept/)

- Pick any of the nine villas and the camera flies to it, slips under the water and comes out in that villa's own bedroom
- Scroll on: through the doorway to the bath, up to the deck, out to the dive centre and the reef
- Scroll back and the film runs backwards
- Drag the time of day from afternoon to a starry night
- Every villa has its own interior: pearl pink, rammed earth, teal and mahogany, black basalt, pale ash, terracotta, lilac, emerald tile
- A booking form that works out the price (it is a concept, so nothing is sent)

Plain HTML, CSS and JavaScript, WebGL for the light and water on the photos, no libraries. Each clip has a keyframe on every frame, so scrolling can stop anywhere.

To run it locally, serve the folder (`python -m http.server`) and open `index.html`.

The hotel, its villas and prices are invented. Pictures were generated with AI in Google Flow, and the camera moves between them with Wan 2.2. Fonts: Reem Kufi and Figtree from Google Fonts.