# Bramble Dash 2: The Sky Lanterns

A retro-style platformer for Android phones and the web. Fifteen sky lanterns have been stolen from the Bramble Lands: run, jump and stomp through each world, find the key in every keep, and beat its guardian to bring the light back.

All fifteen worlds are playable, with four heroes, five suits and powers, and a guardian at the end of every world:

| Worlds | Theme | Special power |
|---|---|---|
| 1–3 | Meadow, forest and hills | Fire: throw fireballs |
| 4–6 | Sky | **Wing Suit**: tap jump to flap, as often as you like |
| 7–9 | Water | **Frog Suit**: swim smoothly in any direction, leap out of the water |
| 10–12 | Desert | **Giant Beetle**: ride over quicksand and stomp spiky enemies (down + jump to hop off) |
| 13–14 | Fire | **Water Power**: put out fire enemies and cool lava into stone |
| 15 | A mix of everything | All of them |

Eat a berry to grow big first: small heroes can't use powers or suits. You carry one power at a time. A hit takes the power but leaves you big.

## Get the game on Android

1. On your phone, open the [latest release](https://github.com/mjaddi/bramble-dash-2/releases/latest) and tap **BrambleDash2.apk** to download it.
2. Open the downloaded file. Android will ask you to allow installs from your browser ("Install unknown apps"). Allow it and tap **Install**.
3. If Google Play Protect warns that it doesn't know this app, tap **More details → Install anyway**. That warning appears because the game isn't on the Play Store, not because something is wrong with it.

To update, download the newer APK and install it over the old one. Your save is kept.

## Play in a browser

Play on a computer or phone at **https://mjaddi.github.io/bramble-dash-2/**

## Controls

| | Keyboard | Phone |
|---|---|---|
| Move / climb / crouch | Arrow keys or WASD | D-pad |
| Jump (also swim, flap, twirl, wall jump) | K, Space or Z | A |
| Run / throw fire or water | J, X or Shift | B |
| Pause / menu | Enter or Esc | START |
| Change hero (on the map) | C or Tab | SELECT |
| Sound on/off | M | in the pause menu |

A game controller works on PC too.

## Secrets

The third stage of every world hides a flute in an invisible block (watch for drifting music notes). It opens a secret portal on that world's map that can take you to any other world, but only one flute can be played per adventure. Once you have played one, every spare flute turns into an extra life.

## The heroes

- **Pip**: the all-rounder. Steady and easy to control.
- **Poppy**: the power jumper. Jumps highest; press down in the air to ground-pound and smash bricks.
- **Juniper**: the acrobat. Floaty jumps you can steer; press jump again in the air to twirl and hang for a moment. She runs slower than the others.
- **Bandit**: the climber. Clings to walls, climbs them, pulls himself up onto the top and wall-jumps, but runs a bit slower.

## For developers

The game is plain JavaScript in `www/` with no build step: open `www/index.html` through any local web server. All the art is drawn by code in `tools/art/` (`npm run art` regenerates it), and `npm run apk` builds the Android app with Capacitor (needs a JDK and the Android SDK).
