import torch,time,gc,os,sys,json
from diffusers import Flux2KleinPipeline
torch.set_num_threads(4)
R="black-forest-labs/FLUX.2-klein-4B"
jobs=json.load(open(sys.argv[1])); jobs=[j for j in jobs if not os.path.exists(f"out/{j['n']}.png")]
os.makedirs("out",exist_ok=True); os.makedirs("emb",exist_ok=True)
import hashlib
h=lambda p:"emb/"+hashlib.md5(p.encode()).hexdigest()+".pt"
todo=[j for j in jobs if not os.path.exists(h(j['p']))]
if todo:
    pipe=Flux2KleinPipeline.from_pretrained(R,transformer=None,vae=None,torch_dtype=torch.bfloat16)
    with torch.no_grad():
        for j in todo:
            t=time.time(); e,_=pipe.encode_prompt(prompt=j['p'],device="cpu"); torch.save(e.clone(),h(j['p'])); print("enc",round(time.time()-t,1),flush=True)
    del pipe; gc.collect()
pipe=Flux2KleinPipeline.from_pretrained(R,text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16)
with torch.no_grad():
    for j in jobs:
        t=time.time()
        im=pipe(prompt_embeds=torch.load(h(j['p'])),width=j['w'],height=j['h'],num_inference_steps=4,guidance_scale=1.0,generator=torch.Generator().manual_seed(j.get('s',7))).images[0]
        im.save(f"out/{j['n']}.png"); print(j['n'],round(time.time()-t,1),flush=True)
