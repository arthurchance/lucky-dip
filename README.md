# ✳ Lucky Dip

<a href="https://arthurchance.github.io/lucky-dip/"><img src="./gallery/try-it-live.svg" alt="TRY IT LIVE" width="460"></a>

[Open Lucky Dip in your browser](https://arthurchance.github.io/lucky-dip/) · No download or sign-in required.

**A video toy by BRAINCLUB 5000** · 16 effects · Runs offline

Drop in a clip. Pick a name that makes you laugh. See what happens to the picture.

**[Download the app](https://github.com/arthurchance/lucky-dip/releases/download/v1.0.0/Lucky-Dip.html)** · [Download ZIP](https://github.com/arthurchance/lucky-dip/releases/download/v1.0.0/Lucky-Dip.zip) · [Download the 30-second trailer](https://github.com/arthurchance/lucky-dip/releases/download/v1.0.0/Lucky-Dip-Trailer.mp4)

*The preview, looping GIFs and trailer contain rapid movement and flashing effects.*

[![Five seconds from the Lucky Dip trailer showing the pad grid and a chase through shifting colours, glass cells and glowing contours](gallery/preview.webp)](https://github.com/arthurchance/lucky-dip/releases/download/v1.0.0/Lucky-Dip-Trailer.mp4)

*Click the preview to download the full 30-second film with sound. The trailer uses a stylised view of the controls.*

## Start here

For offline use, download **Lucky-Dip.html** and double-click it to open it in a desktop browser. If you downloaded the ZIP, unzip it and open **index.html** with the other files beside it. Your footage stays on your computer.

Choose **Load video** or try the demo. **Surprise me** picks a different effect. **Remix** changes the settings of the one you’re using. Tap **Original** to compare.

## Find an effect

**Rename all** changes the words on the pads. The icons and positions stay put. Count from left to right across each row of four, starting at the top left. The yellow labels below show the matching icon and position.

Each GIF loops the same two seconds of the chase at 90% intensity. Watch the runner’s feet, then the brickwork. Some effects follow movement. Others bend the whole street. The names below come from the effects engine.

| 01 · Head Crash | 02 · Afterlife |
| :--- | :--- |
| ![Head Crash applied to the chase](gallery/1.gif) | ![Afterlife applied to the chase](gallery/2.gif) |
| Slips horizontal strips sideways. Raise **Tear** to break the picture into wider jumps. | Feeds the last image back into the next one. Raise **Echo** to leave a trail behind the runner. |

| 03 · Time Loom | 04 · Foldback |
| :--- | :--- |
| ![Time Loom applied to the chase](gallery/3.gif) | ![Foldback applied to the chase](gallery/4.gif) |
| Weaves horizontal bands from different moments. Raise **Delay** to pull a moving subject out of sync. | Mirrors the picture across a moving seam. Watch the runner split into twins as the fold passes. |

| 05 · Bit Fever | 06 · Sea Legs |
| :--- | :--- |
| ![Bit Fever applied to the chase](gallery/5.gif) | ![Sea Legs applied to the chase](gallery/6.gif) |
| Cuts down the number of colours and flips colour values. Move **Crush** slowly to find sudden palette changes. | Bends straight lines into rolling waves. Try **Wave** on brickwork or a skyline. |

| 07 · Colour Leak | 08 · Possession |
| :--- | :--- |
| ![Colour Leak applied to the chase](gallery/7.gif) | ![Possession applied to the chase](gallery/8.gif) |
| Pulls red and blue away from green. Raise **Split** to leave coloured outlines on high-contrast edges. | Combines torn scan lines, reflections and delayed frames. Lower the intensity to let the original scene show through. |

| 09 · Feral Field | 10 · Temporal Parasite |
| :--- | :--- |
| ![Feral Field applied to the chase](gallery/9.gif) | ![Temporal Parasite applied to the chase](gallery/10.gif) |
| Draws bright, curling filaments around a moving centre. Drag across the picture to steer it. | Uses motion to spread patches of earlier frames. Drag over a moving subject to start a new patch. |

| 11 · Fault Choir | 12 · Glass Hive |
| :--- | :--- |
| ![Fault Choir applied to the chase](gallery/11.gif) | ![Glass Hive applied to the chase](gallery/12.gif) |
| Twists slices of different moments into a spiral. Drag the centre off to one side to bend the whole street around it. | Splits the scene into a honeycomb of lenses. Drag to gather the cells around a detail. |

| 13 · Relief Press | 14 · Datamosh |
| :--- | :--- |
| ![Relief Press applied to the chase](gallery/13.gif) | ![Datamosh applied to the chase](gallery/14.gif) |
| Turns brightness into height, tracing the scene like an engraving. Drag to tilt the surface. | Simulates compression glitches by carrying old blocks along with movement. Raise **Refresh** to repair the picture more often. |

| 15 · Pixel Sort | 16 · Suture |
| :--- | :--- |
| ![Pixel Sort applied to the chase](gallery/15.gif) | ![Suture applied to the chase](gallery/16.gif) |
| Sorts pixels within a brightness range. Set **Axis** below 50 for horizontal streaks or 50 and above for vertical ones. | Opens stitched seams into earlier frames wherever the image moves. Drag to pull one open. |

## Try a three-stage stack

1. Pick **09 · Feral Field**. Drag the centre onto the runner.
2. Open **Advanced controls**, press **Stack next pick**, then choose **10 · Temporal Parasite**. It now reacts to the moving filaments.
3. Enable **Stutter**. Choose **Last**, **1/8** and **Bounce** at **144 BPM**. The finished image rocks backwards and forwards.
4. Move Stutter to **First**. Now the two effects keep evolving over a repeating piece of footage.

## Play the controls

| Control | What it does |
| :--- | :--- |
| Earlier / Later | Move the selected effect through the stack while the clip plays. |
| Mute / Solo | Skip one effect or show only the soloed effects. |
| Lock / Randomness | Keep favourite sliders fixed and choose how far the others can move on each remix. |
| Auto remix | Change the selected effect every half beat to eight beats at your chosen tempo. |
| Undo roll / Reset | Take back the latest remix or restore the selected effect’s starting settings. |
| Random colours | Generate a four-colour palette. Edit individual swatches or fade the palette out with the blend slider. |
| Stutter | Repeat a slice in Loop, Bounce or Freeze mode before, between or after effects. |
| 16-step sequencer | Switch the effect stack on and off in sixteenth notes. **Scatter** creates a random rhythm. |

## Save a clip

Use **Record** to capture a live performance. Use **Export** to process the entire loaded clip from the beginning. Keep the tab visible until the download finishes. This edition uses your browser’s built-in recorder and saves WebM when MP4 recording is unavailable. For longer clips, check a short sample first.

## Inside

Plain HTML, CSS and JavaScript. No account, server, build tools or network access required. The demo image is embedded in the page so it can be processed offline. The effects live in field.js, lab.js, trio.js and player.js. The controls and recorder live in advanced.js and export.js.

## A note on aesthetics

Watch the runner’s foot hit the pavement. Freeze the picture just before it lands and the runner hangs in the air. Freeze it just after and you feel the weight of the landing. Same effect, a few frames apart.

That’s why the pads have ridiculous names. If a button says *Datamosh*, you probably already have a picture in your head. If it says *Velvet Pigeon*, you have to look.

Let chance suggest the look. You decide when it belongs in the shot, how long it lasts and what the audience gets to see when it disappears.

**BRAINCLUB 5000**
