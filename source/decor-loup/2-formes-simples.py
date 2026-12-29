import torch,time,gc,os,json
from PIL import Image
from diffusers import Flux2KleinPipeline
torch.set_num_threads(4); R="black-forest-labs/FLUX.2-klein-4B"
K=" Keep exactly the same drawing, composition, camera, houses, tree, well, windmill, path, line art and every object in the same place."
P={"simple":"Redraw this village as a minimalist flat vector illustration with no outlines at all: refined simple geometric shapes, sharp faceted planes in two tones, a touch of grain shading and soft glow, deep indigo night with coral, magenta and peach accents, big creamy moon, glowing peach windows, few details, elegant and bold. Keep the same place, composition, houses, tree, well, windmill and path."}
J=[(f"{v}-simple",f"out/{v}-nuit-3.png",P["simple"],s) for v,s in (("vt",(1600,896)),("vp",(784,1664)))]
J=[j for j in J if not os.path.exists(f"out/{j[0]}.png")]
with torch.no_grad():
    if not os.path.exists("emb/ed2.pt"):
        p=Flux2KleinPipeline.from_pretrained(R,transformer=None,vae=None,torch_dtype=torch.bfloat16)
        torch.save({k:p.encode_prompt(prompt=t,device="cpu")[0].clone() for k,t in P.items()},"emb/ed2.pt"); del p; gc.collect()
    E=torch.load("emb/ed2.pt"); p=Flux2KleinPipeline.from_pretrained(R,text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16)
    for n,src,t,(w,h) in J:
        t0=time.time(); im=p(image=Image.open(src).convert("RGB").resize((w,h),3),prompt_embeds=E[n.split('-')[1]],width=w,height=h,num_inference_steps=4,guidance_scale=1.0,generator=torch.Generator().manual_seed(3)).images[0]
        im.save(f"out/{n}.png"); print(n,round(time.time()-t0),flush=True)
