# Akaza

The four parts concatenate in filename order into a ZIP. The build verifies the SHA-256 digest, reads akaza.json and installs the packaged assets. The source was akaza.swf from fighter1.7z, with portraits and the hurt sample from Jump_Mugen_Web.zip.

The 28 actions use the label spans of the original 30 fps timeline. There are 1,051 source ticks. Each action references frame compositions (rects and layers), which in turn reference lossless sprite regions (sprites). Each layer has its own registration offset. The original transparent margins have been cropped after resolving the placement. Symbol 107 is an ambient effect and is omitted from the combat body. Only embedded MP3 start events are included. Scripts, colour transforms, dynamic camera effects and scripted projectiles are not emulated. Damage and hit detection use the adapted browser rules.

Run review.cjs against the assembled local site on port 8765 for layer bounds, timing, ground commands, aerial recovery, distance, normal chains and dash checks. The smoke suite also uses keyboard and touch events.
