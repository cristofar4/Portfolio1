# The edit: which part of which scene plays when. The sound, the checks and the encoder all read it from here.
# edit.py wide|tall   lines the finished frames up in film order: cut/<version>/00000.jpg, 00001.jpg, ...
import os, sys
FPS, LEAD = 30, 240                          # a frame's file number in out/ is its scene time x 30 + 240
CUT = ((-8, 42, -8),                         # scene time from, to, and where that starts in the film
       (100, 116, 42),                       # the portfolio opened up
       (42, 50, 58),                         # pencil line to live
       (120, 136, 66),                       # every screen, and while you sleep
       (50, 64, 82))                         # bring your idea, the name, lights out
assert all(p[2] + p[1] - p[0] == q[2] for p, q in zip(CUT, CUT[1:])), 'there is a hole in the edit'
T0, T1 = CUT[0][2], CUT[-1][2] + CUT[-1][1] - CUT[-1][0]

def film(t):
    """scene time -> film time. A sound just outside a scene belongs to the nearest one."""
    a, b, f = min(CUT, key=lambda c: 0 if c[0] <= t < c[1] else min(abs(t - c[0]), abs(t - c[1])) + 1e-6)
    return f + t - a

if __name__ == '__main__':
    here, v = os.path.dirname(os.path.abspath(__file__)), sys.argv[1]; d = f'{here}/cut/{v}'; os.makedirs(d, exist_ok=True); lost = []
    for f in os.listdir(d): os.unlink(f'{d}/{f}')
    for a, b, f in CUT:
        for i in range((b - a) * FPS):
            s = f'{here}/out/{v}/{a * FPS + i + LEAD:05d}.jpg'
            if os.path.exists(s): os.symlink(s, f'{d}/{(f - T0) * FPS + i:05d}.jpg')
            else: lost.append(a * FPS + i)
    print(f'{v}: {len(os.listdir(d))} frames, {(T1 - T0) // 60}:{(T1 - T0) % 60:02d}'); sys.exit(f'{len(lost)} frames are missing, the first is story frame {lost[0]}' if lost else 0)
