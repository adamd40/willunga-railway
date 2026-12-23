# Derived evidence
Worked out while building the 3D line, 2026-12-23. Made from the 1949 aerials, the LiDAR, the 1936 diagram and the photos in this project. Nothing here is a new original source.

## Files
- aerial_1949_*.jpg + .jgw: 1949 aerials straightened to the map, 0.5 m per pixel, GDA94 / MGA zone 54 (EPSG:28354). They open in place in QGIS. Position error is mostly 5 to 20 m away from the line, less beside it. The source is about 4 m per pixel and watermarked, so use them for layout, not detail. (c) SA Government.
- strip_*.jpg: the same aerials unrolled along the track, used for fences, trees and yards.
- aerial_noarlunga_station_close.jpg: Noarlunga station area in 1949.
- check_*.jpg: what was read from the aerials, drawn over them.
- bridge_measuring_1 to 3.jpg: parts of the bridge photos used for scaling.
- route_as_built.csv: corrected centre line, Morphett Vale to Pedler Creek. Heights are track-bed level; the top of the rail is about 0.5 m higher. Use this instead of data/route_v1.csv there.

## Added for Moana and Pedler Creek (2026-12-23)
- aerial_1959_moana and aerial_1959_pedler_creek (.jpg + .jgw): 1959 aerials, survey 325, frames 9173, 9172, 9272 and 9273, straightened to the map. About 2 m per pixel at source, so sharper than the 1949 set. Fits the road junctions still in the LiDAR to within about 9 m. Watermarked previews, (c) SA Government. The original previews are in reference/aerial-1959/quicklooks.
- strip_moana.jpg, check_moana.jpg, check_pedler_creek.jpg: as above. In the check pictures yellow circles are trees as read, red boxes are buildings.
- route_as_built.csv now runs from Morphett Vale to Pedler Creek, 14.8 km.

### What was found
- The modern trail is NOT the railway between Noarlunga and Pedler Creek. The railway curved left at about 330 m radius just past Seaford Road, then ran dead straight for about 2.3 km, E = 271121 - 0.197 x (N - 6102895) near Moana, and rejoined the trail at about E271640 N6101080.
- The 1936 grades match the ground within about 1 m from Noarlunga to the second curve. From there to Pedler Creek the surviving bed was used, fitted within about 0.5 m.
- Seaford Road: the road crossed over the railway cutting on a bridge at E271176 N6104058, at about 34 degrees to the track. Cutting about 5 to 6 m deep.
- Moana platform: a pale strip about 48 m long on the east side, just north of the road crossing, matches the 1928 photo and the 1936 mileage 25.50.
- South Road at Pedler Creek: level crossing at about E271913 N6101057, with the road winding down beside the line. No road bridge there in 1954 (Adam, 2026-12-23), and the 1959 aerial agrees.
- Pedler Creek rail bridge: opening about 13.8 m wide and 6.8 m deep, at E273054 N6100491, still in the LiDAR. Single steel girder span on concrete abutments (LibrariesSA 1434084, 1968). Girder depth about 1.6 m, scaled from the railcar in that photo.

## Onkaparinga bridge
| Item | Value | Basis |
|---|---|---|
| Overall length | about 69 m | photos give 68 to 72 m, LiDAR banks 71 m at most; OpenStreetMap says 65.6 m |
| Spans | 3 | photos |
| Girder depth | about 1.75 m | photos (earlier guess 1.3 m) |
| Stiffener spacing | about 1.5 m | photos (earlier guess 0.75 m) |
| Sleeper spacing | about 0.49 m | photos |
| Girder underside | about 4.2 m AHD | photos and LiDAR |
| Rail level | about 6.3 m AHD | 1936 diagram and LiDAR |
| River piers | about 5.5 m long, 1.6 m wide at the top, tapered | photos |
| Centre | E272079.2 N6104770.1 | LiDAR |
All scaled, none taped. Measure on site to confirm.

## Noarlunga station
- Platform on the west side, about 111 m long, centre about E271860 N6104597, from the 1949 aerial. The LiDAR still shows a low bank there.
- The 1936 mileage (24.21) falls within about 50 m of it.
- Siding and goods yard on the east side. Goods shed walls, hut and siding length are estimated.
- Past the station the modern trail leaves the railway. The railway ran straight on: N = 6104754 - 0.7905 x (272058.5 - E).

## Doubtful sources
- photos/noarlunga/noarlunga-station-1925-800.jpeg shows vineyard hills and a deep cutting that do not fit this site. It may be another station, possibly Reynella. Not used.
- 1936 diagram, miles 22.97 to 23.24: our transcription has 1 in 562, but the ground falls steadily at about 1 in 58 to 62. Probably misread; check the PDF.
- 1936 summit south of Morphett Vale is mile 20.66, not 20.89. data/gradients_1936.csv still has the old figure.

## Bridge and station photos: file name to library id
Matched by content, not by a printed number. The two side views of engine 240 (N4069, N4073) could be swapped.
| File | Library id |
|---|---|
| N4069 | 1433636 |
| N4073 | 1433647 |
| N4086 | 1433667 |
| N4101 | 1433682 |
| N4238 | 1434048 |
| N4242 | 1434052 |
| N4243 | 1434053 |
| N3444 | 1432327 |
| N4078 | 1433652 |

## Added 2026-12-23 (second pass: Hackham, Noarlunga, bridges)
- hackham_1959_9280_crossing.jpg, hackham_1959_9280_village.jpg, hackham_1959_trees.jpg: 1959 frame 325/9280 lined up on the track by hand (good to about 5 m near the line). Source of the village trees, hedges and orchard grids.
- noarlunga_shed_1959_and_1949.jpg: frame 325/9270 beside the 1949 mosaic. A small building stands at the south end of the platform strip, west side, in both.
- noarlunga_goods_shed_model_vs_film.jpg: 1968 film frame beside the model from the same place.
- The Hackham "Down side of the South Road level crossing" photo (Dec 1966) was taken from the high west bank about E274596 N6108065, looking to Willunga.
- Noarlunga distances from the north end of the platform, scaled from N3444, N4078 and the film: shelter 23 m, palm 34 m (east side), nameboard 43 m, raised platform ends 84 m, ramp to 95 m, footpath 98 m, goods shed centre 104 m. Good to about 5 m.
