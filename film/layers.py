# The footage of the portfolio tour: 1,300 pictures, most of them with a see-through background (140 MB).
# layers.py pack     plates/tour -> footage/tour: one small video per layer, colour above, transparency below; single pictures as they are
# layers.py unpack   and back again (unpack.sh does this)
import os, re, sys, json, shutil, subprocess as sp, numpy as np, cv2
H = os.path.dirname(os.path.abspath(__file__)); A, B = f'{H}/plates/tour', f'{H}/footage/tour'; FF = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y']

def groups(d):
    g = {}
    for f in sorted(os.listdir(d)):
        m = re.fullmatch(r'(?:(\w+)-)?(\d{3})\.webp', f); g.setdefault((m[1] or 'f') if m else None, []).append(f)
    return g

def pack():
    index = {}
    for d, _, files in os.walk(A):
        if not files: continue
        r = os.path.relpath(d, A); os.makedirs(f'{B}/{r}', exist_ok=True)
        for k, L in groups(d).items():
            if k is None or len(L) < 5:
                for f in L: shutil.copyfile(f'{d}/{f}', f'{B}/{r}/{f}')
                continue
            P = [cv2.imread(f'{d}/{f}', -1) for f in L]; w, h = max(p.shape[1] for p in P), max(p.shape[0] for p in P); a = any(p.shape[2] == 4 for p in P); W, Z = w + w % 2, h + h % 2
            index[f'{r}/{k}'] = dict(files=L, size=[list(p.shape[1::-1]) for p in P] if len({p.shape for p in P}) > 1 else [w, h], box=[W, Z], alpha=a)
            q = sp.Popen(FF + ['-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{Z * (2 if a else 1)}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p10le', '-colorspace', 'bt709', '-c:v', 'libsvtav1', '-preset', '6', '-crf', '21', '-g', '300', f'{B}/{r}/{k}.mp4'], stdin=sp.PIPE, stderr=sp.DEVNULL)
            for p in P:
                y, x = p.shape[:2]; c = cv2.copyMakeBorder(p[..., :3], 0, Z - y, 0, W - x, cv2.BORDER_REPLICATE)
                if a: c = np.vstack([c, cv2.merge([cv2.copyMakeBorder(p[..., 3] if p.shape[2] == 4 else np.full((y, x), 255, np.uint8), 0, Z - y, 0, W - x, cv2.BORDER_CONSTANT)] * 3)])
                q.stdin.write(c.tobytes())
            q.stdin.close(); q.wait(); print(f'{r}/{k}: {len(L)} pictures, {os.path.getsize(f"{B}/{r}/{k}.mp4") // 1024} KB', flush=True)
    json.dump(index, open(f'{B}/index.json', 'w'))

def unpack():
    index = json.load(open(f'{B}/index.json'))
    for d, _, files in os.walk(B):
        r = os.path.relpath(d, B); os.makedirs(f'{A}/{r}', exist_ok=True)
        for f in files:
            if f != 'index.json' and not f.endswith('.mp4'): shutil.copyfile(f'{d}/{f}', f'{A}/{r}/{f}')
    for k, I in index.items():
        W, Z = I['box']; rows = Z * (2 if I['alpha'] else 1); q = sp.Popen(FF + ['-i', f'{B}/{k}.mp4', '-vf', 'scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=sp.PIPE)
        for i, f in enumerate(I['files']):
            p = np.frombuffer(q.stdout.read(W * rows * 3), np.uint8).reshape(rows, W, 3); w, h = I['size'][i] if isinstance(I['size'][0], list) else I['size']; c = p[:h, :w]
            if I['alpha']: s = p[Z:Z + h, :w, 1]; c = np.dstack([c, np.where(s > 250, 255, np.where(s < 4, 0, s))]).astype(np.uint8)
            cv2.imwrite(f'{A}/{os.path.dirname(k)}/{f}', c, [cv2.IMWRITE_WEBP_QUALITY, 94])
        q.stdout.close(); q.wait(); print(f"{k}: {len(I['files'])} pictures", flush=True)

{'pack': pack, 'unpack': unpack}[sys.argv[1]]()
