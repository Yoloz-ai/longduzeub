import json
S="Hand drawn 2D cartoon game background, dark ink outlines with slightly wobbly hatching, digital painted flat colors with soft shading, simplified and charming, not realistic. Night scene: deep violet and indigo sky, big white full moon, drifting clouds, small stars, warm yellow light in a few windows and hanging lanterns."
A="wide view of an original crooked village square: leaning timber framed houses with plum purple tiled roofs on both left and right sides, a stone well with a little wooden roof slightly right of center, a huge gnarled old oak tree on the left with a wooden bench, a dirt path leading up a hill to a windmill in the distance, dark pine forest behind, cobbled ground. Empty of people and animals. The center of the picture is open and uncluttered"
B="tall vertical view of an original crooked village square: leaning timber framed houses with plum purple tiled roofs on the left and right edges, large open sky with the moon at the top, a huge gnarled old oak branch entering from the left, a dirt path winding up a hill to a windmill in the distance, dark pine forest behind, a stone well with a little wooden roof in the lower middle, cobbled ground filling the bottom third. Empty of people and animals"
N=" No text, no letters, no logo, no frame."
J=[]
for s in (3,21):
  J.append(dict(n=f"vt-nuit-{s}",p=f"{S} Subject: {A}.{N}",w=1920,h=1088,s=s))
  J.append(dict(n=f"vp-nuit-{s}",p=f"{S} Subject: {B}.{N}",w=832,h=1760,s=s))
json.dump(J,open("jobsV.json","w"))
