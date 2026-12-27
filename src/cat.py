"""Draws the street cat in other poses, from her own first drawing, on this computer. Run: python src/cat.py [pose ...] [--seed N]   Output: brand/scenery/raw/cat/<pose>-<seed>.png"""
import base64, json, os, subprocess, sys, time, urllib.request as u
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M = "G:/ai-tools/flux2-klein"; W = M + "/models"; RAW = os.path.join(ROOT, "brand", "scenery", "raw"); URL = "http://127.0.0.1:1234"
KEEP = "The same black cat as in the reference image, same hand-inked comic drawing: solid black fur with fine white ink hatching, golden yellow eyes, white whiskers. {p} Exact side view, the head on the left, facing left. The whole cat is visible, one cat only, four legs, one tail. Plain pure white background, no shadow, no ground, no text."
POSES = {
 "stand": "She stands still on all four straight legs, body level, long tail raised up behind her in a curve.",
 "walk1": "She walks: the near front leg reaches far forward, the near back leg pushes far behind, the other two legs meet under the belly. Tail held up in a curve.",
 "walk2": "She walks: the near front leg points back under her belly, the near back leg steps forward under her belly, the far front leg reaches forward. Tail held up in a curve.",
 "stretch": "She stretches like cats do after a nap: front legs flat on the floor reaching far forward, chest low near the floor, hips and tail high in the air, eyes closed.",
 "yawn": "She sits upright and yawns with her mouth wide open, eyes closed, small white teeth and pink tongue.",
 "loaf": "She lies down resting like a loaf, paws tucked under her chest, tail wrapped around her body, eyes half closed.",
 "wash": "She sits and licks her raised front paw, washing her face, eyes closed.",
 "jump": "She leaps through the air, body stretched long, front legs reaching forward, back legs stretched behind, tail straight out behind.",
 "crouch": "She crouches low ready to pounce, belly close to the floor, eyes wide open, tail low behind her.",
}
a = sys.argv[1:]; seed = int(a[a.index("--seed") + 1]) if "--seed" in a else 7; names = [x for x in a if x in POSES] or list(POSES); b64 = lambda f: base64.b64encode(open(f, "rb").read()).decode()
CMD = [M + "/bin/sd-server.exe", "--listen-port", "1234", "--backend", "diffusion=vulkan0,vae=vulkan0,te=cpu", "--eager-load", "--attn-type", "off,diffusion=flash", "--vae-tiling", "--vae-tile-size", "256", "--diffusion-model", W + "/klein-Q4_K_M.gguf", "--vae", W + "/vae.safetensors", "--llm", W + "/Qwen3-4B-Q4_K_M.gguf"]
srv = None
def up():
    global srv
    if srv and srv.poll() is None: return
    srv = subprocess.Popen(CMD, stdout=open(M + "/server.log", "w"), stderr=subprocess.STDOUT)
    while True:
        if srv.poll() is not None: sys.exit("server stopped, see server.log")
        try: u.urlopen(URL + "/sdapi/v1/sd-models", timeout=3).read(); return
        except OSError: time.sleep(2)
try:
    for n in names:
        f = os.path.join(RAW, "cat", f"{n}-{seed}.png")
        if os.path.exists(f): continue
        body = {"prompt": KEEP.replace("{p}", POSES[n]), "width": 768, "height": 640, "steps": 4, "cfg_scale": 1.0, "seed": seed, "sampler_name": "euler", "extra_images": [b64(os.path.join(RAW, "cat-7.png"))]}
        for go in range(6):
            t = time.time()
            try: up(); r = json.load(u.urlopen(u.Request(URL + "/sdapi/v1/txt2img", json.dumps(body).encode(), {"Content-Type": "application/json"}), timeout=900)); open(f, "wb").write(base64.b64decode(r["images"][0])); print(n, seed, "ok", round(time.time() - t), "s", flush=True); break
            except OSError as e: print(n, "again:", e, flush=True); srv.kill(); srv.wait(); time.sleep(3)
finally:
    if srv: srv.terminate()
