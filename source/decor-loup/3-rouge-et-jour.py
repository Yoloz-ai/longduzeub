import torch,time,gc,os,json
from PIL import Image
from diffusers import Flux2KleinPipeline
torch.set_num_threads(4); R="black-forest-labs/FLUX.2-klein-4B"
K=" Keep exactly the same drawing, composition, camera, houses, tree, well, windmill, path, line art and every object in the same place."
P={"jour":"Turn this night scene into a bright early morning: clear light blue sky with a soft peach glow near the horizon, a warm golden sun in place of the moon, white clouds, no stars, fresh green grass and trees, sunlit houses, windows no longer lit, lanterns off."+K,
"rouge":"Turn this scene into a terrifying blood moon night: deep crimson and dark red sky, the moon becomes a huge glowing blood red moon, dark red clouds, everything lit by red moonlight with black shadows, all windows dark and lanterns off, thin red mist on the ground."+K}
P={k:t+" Keep the same minimalist flat vector style without outlines." for k,t in P.items()}
P["rouge"]+=" The moon is a plain flat red disc."
J=[(f"{v}-{k}-simple",f"out/{v}-simple.png",P[k],s) for v,s in (("vt",(1600,896)),("vp",(784,1664))) for k in ("rouge","jour")]
J=[j for j in J if not os.path.exists(f"out/{j[0]}.png")]
with torch.no_grad():
    if not os.path.exists("emb/ed3.pt"):
        p=Flux2KleinPipeline.from_pretrained(R,transformer=None,vae=None,torch_dtype=torch.bfloat16)
        torch.save({k:p.encode_prompt(prompt=t,device="cpu")[0].clone() for k,t in P.items()},"emb/ed3.pt"); del p; gc.collect()
    E=torch.load("emb/ed3.pt"); p=Flux2KleinPipeline.from_pretrained(R,text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16)
    for n,src,t,(w,h) in J:
        t0=time.time(); im=p(image=Image.open(src).convert("RGB").resize((w,h),3),prompt_embeds=E[n.split('-')[1]],width=w,height=h,num_inference_steps=4,guidance_scale=1.0,generator=torch.Generator().manual_seed(3)).images[0]
        im.save(f"out/{n}.png"); print(n,round(time.time()-t0),flush=True)
