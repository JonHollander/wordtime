"""Build the editable master and render isolated layers. Run from repository root."""

import bpy as b, math as m, os, random
from math import pi, cos, sin
from mathutils import Vector

random.seed(4)
b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = int(os.getenv("SAMPLES", "32"))
s.cycles.max_bounces = 4
s.cycles.use_denoising = False
s.render.film_transparent = True
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
s.world = b.data.worlds.new("Workshop")
s.world.use_nodes = True
s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.22, 0.25, 0.31, 1)
s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.85
out = os.path.abspath("art/bakes")
os.makedirs(out, exist_ok=True)


def group(name):
    global col
    col = b.data.collections.new(name)
    s.collection.children.link(col)


def link(data, x, y, z):
    o = b.data.objects.new(data.name, data)
    col.objects.link(o)
    o.location = (x, -y, z)
    return o


group("Studio")
cam = link(b.data.cameras.new("Portrait"), 500, 820, 2300)
s.camera = cam
cam.data.type = "ORTHO"
cam.data.clip_end = 5000


def light(x, y, z, w, h, p, c, aim):
    d = b.data.lights.new("Strip", "AREA")
    d.shape = "RECTANGLE"
    d.size = w
    d.size_y = h
    d.energy = p * 35000
    d.color = c
    o = link(d, x, y, z)
    o.rotation_euler = (
        (Vector((aim[0], -aim[1], 60)) - o.location).to_track_quat("-Z", "Y").to_euler()
    )


light(230, -180, 690, 680, 155, 80, (1, 0.89, 0.74), (500, 600))
light(80, 620, 1050, 200, 620, 32, (1, 0.76, 0.48), (500, 740))
light(-310, 570, 270, 125, 1400, 40, (0.5, 0.72, 1), (200, 700))
light(1250, 450, 520, 80, 1250, 65, (0.72, 0.84, 1), (700, 700))
light(690, 950, 900, 290, 110, 22, (1, 0.81, 0.58), (500, 760))
light(510, 1540, 320, 610, 55, 32, (1, 0.19, 0.018), (500, 1130))
light(420, 80, 1500, 1160, 100, 80, (1, 0.92, 0.84), (500, 400))
light(980, 1200, 540, 86, 860, 26, (0.62, 0.74, 1), (480, 920))


def mat(name, c, metal=0, rough=0.33, grain=0, glow=0):
    a = b.data.materials.new(name)
    a.use_nodes = True
    n = a.node_tree.nodes
    wire = a.node_tree.links.new
    p = n["Principled BSDF"]
    v = p.inputs
    v["Base Color"].default_value = (*c, 1)
    v["Metallic"].default_value = metal
    v["Roughness"].default_value = rough
    v["Emission Color"].default_value = (*c, 1)
    v["Emission Strength"].default_value = glow
    if grain:
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = 0.14
        t.inputs["Detail"].default_value = 5
        wire(n.new("ShaderNodeTexCoord").outputs["Object"], t.inputs["Vector"])
        q = n.new("ShaderNodeBump")
        q.inputs["Strength"].default_value = grain
        q.inputs["Distance"].default_value = 0.9
        wire(t.outputs[0], q.inputs["Height"])
        wire(q.outputs[0], v["Normal"])
        r = n.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].color = (*(i * 0.16 for i in c), 1)
        r.color_ramp.elements[1].color = (*c, 1)
        wire(t.outputs[0], r.inputs[0])
        wire(r.outputs[0], v[0])
    return a


gold = mat("Burnished brass", (0.93, 0.49, 0.12), 0.78, 0.25, 0.14)
edge = mat("Polished lip", (1, 0.61, 0.22), 0.8, 0.18)
copper = mat("Copper", (0.74, 0.23, 0.081), 0.8, 0.21, 0.09)
steel = mat("Blued steel", (0.18, 0.245, 0.315), 0.79, 0.27, 0.2)
iron = mat("Cast iron", (0.06, 0.094, 0.14), 0.66, 0.45, 0.52)
black = mat("Oxide", (0.009, 0.006, 0.005), 0.35, 0.52)
ink = mat("Enamel black", (0.005, 0.003, 0.002), 0, 0.6)
cream = mat("Porcelain", (1, 0.85, 0.54), 0, 0.19, 0, 0.38)
paper = mat("Vellum", (1, 0.78, 0.42), 0, 0.55, 0, 0.24)
red = mat("Vermilion", (0.8, 0.018, 0.005), 0.32, 0.22)
glass = mat("Glass", (0.93, 0.97, 1), 0, 0.065)
glass.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value = 1
fire = mat("Ember", (1, 0.11, 0.004), 0.2, 0.38, 0, 0.65)
font = b.data.fonts.load("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf")


def solid(name, verts, faces, x, y, z, a, bev=0, angle=0):
    d = b.data.meshes.new(name)
    d.from_pydata(verts, [], faces)
    d.materials.append(a)
    d.update()
    o = link(d, x, y, z)
    o.rotation_euler.z = -angle
    if bev:
        mod = o.modifiers.new("Chamfer", "BEVEL")
        mod.width = bev
        mod.segments = 3
        mod.harden_normals = True
        o.modifiers.new("Weighted", "WEIGHTED_NORMAL")
    return o


def box(x, y, z, w, h, d, a, bv=0, rot=0):
    return solid(
        "Plate",
        [
            (i * w / 2, j * h / 2, k * d / 2)
            for k in (-1, 1)
            for i, j in [(1, 1), (-1, 1), (-1, -1), (1, -1)]
        ],
        [(3, 2, 1, 0), (4, 5, 6, 7)]
        + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)],
        x,
        y,
        z,
        a,
        bv,
        rot,
    )


def ring(x, y, z, r, width, h, a, bv=0, n=96, start=0, end=2 * pi):
    v = []
    f = []
    for i in range(n + 1):
        t = start + (end - start) * i / n
        for R, Z in [
            (r, -h / 2),
            (r, h / 2),
            (max(0.01, r - width), h / 2),
            (max(0.01, r - width), -h / 2),
        ]:
            v.append((R * cos(t), R * sin(t), Z))
        if i:
            for j in range(4):
                k = 4 * (i - 1) + j
                l = 4 * (i - 1) + (j + 1) % 4
                f.append((k, k + 4, l + 4, l))
    o = solid("Turned rim", v, f, x, y, z, a, bv)
    for i, p in enumerate(o.data.polygons):
        p.use_smooth = i % 2 == 0
    return o


def disc(x, y, z, r, h, a, bv=0, n=64):
    return ring(x, y, z, r, r, h, a, bv, n)


def bolt(x, y, z, r=10):
    disc(x, y, z, r + 2, 5, black, 1, 24)
    disc(x, y, z + 3, r, 8, edge, 3, 24)
    box(x, y, z + 7, 1.6 * r, 2, 1, black, 0, random.random() * pi)


def label(t, x, y, z, size, a):
    d = b.data.curves.new(t, "FONT")
    d.font = font
    d.body = t
    d.align_x = "CENTER"
    d.align_y = "CENTER"
    d.size = size
    d.extrude = 0.7
    d.materials.append(a)
    link(d, x, y, z)


def tube(points, r, a):
    d = b.data.curves.new("Pipe", "CURVE")
    d.dimensions = "3D"
    d.bevel_depth = r
    d.bevel_resolution = 5
    p = d.splines.new("BEZIER")
    p.bezier_points.add(len(points) - 1)
    for q, (x, y, z) in zip(p.bezier_points, points):
        q.co = (x, -y, z)
        q.handle_left_type = q.handle_right_type = "AUTO"
    d.materials.append(a)
    link(d, 0, 0, 0)


def radial(x, y, z, r, t, w, h, a, bv=0):
    box(x + r * cos(t), y + r * sin(t), z, w, h, 6, a, bv, t)


def gear(x, y, z, r, count):
    ring(x, y, z, r, 16, 15, gold, 2)
    disc(x, y, z, 24, 14, steel, 3)
    for j in range(count):
        radial(x, y, z, r + 5, j * 2 * pi / count, 14, 3 * r / count, gold, 1)
    for j in range(6):
        radial(x, y, z, r / 2, j * pi / 3, r, 12, gold, 2)
    bolt(x, y, z + 10)


X, Y = 500, 602
group("cabinet")
box(500, 820, -80, 1100, 1800, 95, iron, 20)
box(500, 824, -30, 884, 1620, 80, steel, 33)
box(500, 824, 9, 825, 1560, 12, iron, 6)
for side in [-1, 1]:

    def x(d):
        return 500 + side * d

    tube(
        [
            (x(456), -50, 33),
            (x(456), 290, 33),
            (x(505), 395, 33),
            (x(506), 780, 33),
            (x(441), 945, 33),
            (x(443), 1220, 33),
            (x(476), 1430, 33),
            (x(476), 1700, 33),
        ],
        32,
        copper,
    )
    for d, y in [(456, 90), (456, 242), (445, 961), (445, 1170), (476, 1490)]:
        box(x(d), y, 32, 89, 59, 83, steel, 10)
        for off in [-27, 27]:
            box(x(d), y + off, 37, 100, 16, 95, gold, 6)
        bolt(x(d), y, 79, 8)
    tube(
        [
            (x(342), 1680, 50),
            (x(343), 1410, 50),
            (x(402), 1280, 50),
            (x(402), 1080, 50),
            (x(336), 1050, 50),
        ],
        18,
        copper,
    )
    for y in range(298, 1600, 115):
        bolt(x(401), y, 22, 7)
    for d in [300, 344]:
        tube([(x(d), -40, 25), (x(d), 170, 25), (x(d - 95), 272, 25)], 15, copper)
        box(x(d), 103, 25, 41, 24, 42, gold, 5)
# engraved marquee and odometer
for z, w, h, a in [(63, 467, 103, black), (77, 451, 93, edge), (88, 428, 73, gold)]:
    box(500, 72, z, w, h, 24, a, 11)
for x in [302, 698]:
    bolt(x, 72, 103, 7)
label("WORDTIME", 500, 72, 102, 74, ink)
box(500, 163, 53, 340, 89, 62, gold, 18)
box(500, 163, 87, 318, 71, 14, black, 6)
for i in range(6):
    box(375 + i * 50, 163, 96, 48, 67, 11, iron, 5)
# wheel well
disc(X, Y, 21, 394, 9, black)
for r, w, z, a in [
    (404, 14, 42, steel),
    (394, 9, 56, edge),
    (386, 29, 48, gold),
    (359, 6, 58, edge),
]:
    ring(X, Y, z, r, w, 18, a, 3, 180)
for i in range(120):
    t = i * pi / 60
    radial(X, Y, 56, 372, t, 19 if i % 5 == 0 else 9, 2, black)
    if i % 10 == 0:
        bolt(X + 373 * cos(t), Y + 373 * sin(t), 65, 6)
for i in range(6):
    t = i * pi / 3
    gear(X + 212 * cos(t), Y + 212 * sin(t), 38, 94 if i % 2 else 81, 26)
# letter feed
box(846, 134, 79, 128, 324, 69, black, 24)
for x in [785, 907]:
    tube([(x, -20, 119), (x, 205, 119), (x - 72, 309, 119)], 12, edge)
for y in [15, 218]:
    box(846, y, 135, 159, 26, 23, gold, 7)
    for x in [786, 906]:
        bolt(x, y, 149, 6)
# bonus sight glass
box(500, 1053, 40, 730, 92, 69, steel, 21)
box(500, 1053, 77, 654, 71, 20, black, 8)
for x in [167, 833]:
    for i in [-19, 0, 19]:
        box(x + i, 1053, 80, 18, 110 if i else 90, 86, gold if i else copper, 8)
for y in [1022, 1084]:
    box(500, y, 99, 608, 6, 9, edge, 2)
box(500, 1100, 111, 182, 46, 17, gold, 8)
label("BONUS", 500, 1100, 122, 38, ink)
# furnace and grate
box(500, 1525, 35, 784, 414, 64, steel, 29)
box(500, 1560, 77, 719, 386, 38, black, 16)
for r, w, a, z in [(389, 48, iron, 86), (355, 14, copper, 99), (343, 12, steel, 95)]:
    o = ring(500, 1550, z, r, w, 28, a, 5, 96, 0, pi)
    o.scale.y = 0.65
for i in range(15):
    t = (i + 0.5) * pi / 15
    bolt(500 + 373 * cos(t), 1550 - 240 * sin(t), 107, 8)
for x in [129, 871]:
    box(x, 1610, 81, 62, 200, 48, steel, 12)
for i in range(-4, 5):
    box(500 + 65 * i, 1341 + i * i * 5, 99, 25, 92, 34, iron, 10)
for i in range(135):
    x = random.randint(178, 822)
    y = random.randint(1554, 1612)
    disc(
        x,
        y,
        84 + i * 0.47,
        random.randint(10, 34),
        17,
        fire if i % 5 == 0 else iron,
        7,
        8,
    )
box(500, 1631, 175, 780, 57, 32, steel, 13)
for x in range(160, 861, 85):
    bolt(x, 1622, 193, 7)
group("rotor")
ring(X, Y, 68, 318, 41, 20, steel, 5)
ring(X, Y, 78, 284, 8, 12, edge, 2)
for i in range(6):
    t = i * pi / 3 - pi / 2
    radial(X, Y, 69, 210, t, 170, 40, gold, 2)
    x = X + 274 * cos(t)
    y = Y + 274 * sin(t)
    disc(x, y, 80, 101, 26, black, 6)
    ring(x, y, 96, 99, 12, 18, gold, 4)
group("gauge")
disc(X, Y, 95, 188, 42, steel, 9)
for r, w, z, a in [(181, 18, 119, gold), (168, 7, 127, edge), (160, 7, 122, black)]:
    ring(X, Y, z, r, w, 16, a, 3, 144)
disc(X, Y, 117, 156, 11, paper, 3, 128)
for i in range(51):
    t = pi * (0.775 + 1.45 * i / 50)
    radial(X, Y, 122, 143, t, 17 if i % 5 == 0 else 8, 3 if i % 5 == 0 else 1.6, ink)
    if i % 5 == 0:
        label(str(i * 2), X + 117 * cos(t), Y + 117 * sin(t), 125, 32, ink)
label("STEAM", 500, 673, 125, 42, ink)
for i in range(8):
    bolt(X + 174 * cos(i * pi / 4), Y + 174 * sin(i * pi / 4), 132, 5)
group("needle")
radial(X, Y, 140, 54, -0.64, 154, 8, red, 2)
disc(X, Y, 146, 19, 12, gold, 5)
disc(X, Y, 156, 10, 6, edge, 2)
for i in range(6):
    group("key" + str(i))
    t = i * pi / 3 - pi / 2
    x = X + 274 * cos(t)
    y = Y + 274 * sin(t)
    disc(x, y, 107, 89, 23, edge, 6)
    disc(x, y, 118, 85, 12, copper, 4)
    disc(x, y, 127, 82, 28, cream, 13)
group("tray")
box(500, 1220, 58, 733, 164, 38, gold, 17)
box(500, 1220, 80, 703, 145, 18, gold, 9)
box(500, 1280, 122, 735, 50, 86, gold, 12)
for x in [146, 854]:
    box(x, 1222, 120, 26, 154, 80, gold, 9)
    bolt(x, 1277, 166)
for x in [246, 754]:
    box(x, 1143, 147, 46, 32, 34, gold, 7)
for y in [1141, 1294]:
    box(500, y, 142, 704, 9, 21, edge, 4)
group("marble")
b.ops.mesh.primitive_uv_sphere_add(
    segments=64, ring_count=40, radius=67, location=(500, -1200, 182)
)
o = b.context.object
col.objects.link(o)
s.collection.objects.unlink(o)
o.data.materials.append(glass)
for p in o.data.polygons:
    p.use_smooth = True
# Sample lettering and glass are isolated so production bakes stay reusable.
group("Preview - CAT")
for i, char in enumerate("ATRESC"):
    t = i * pi / 3 - pi / 2
    label(char, 500 + 274 * cos(t), 602 + 274 * sin(t), 143, 168, ink)
for i, char in enumerate("001240"):
    label(char, 375 + i * 50, 162, 103, 66, cream)
for i, char in enumerate("PN"):
    disc(846, 167 - i * 100, 155, 46, 17, cream, 8)
    label(char, 846, 167 - i * 100, 166, 74, ink)
for i, char in enumerate("CAT"):
    x = 500 + (i - 1) * 151
    if i != 1:
        other = o.copy()
        col.objects.link(other)
        other.location.x = x
    label(char, x, 1200, 250, 114, cream)
box(350, 1053, 88, 300, 50, 7, fire, 3)
box(500, 1053, 94, 595, 54, 8, glass, 4)


def frame(x, y, w, h):
    cam.location.xy = (x, -y)
    cam.data.ortho_scale = max(w, h)
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100


frame(500, 820, 1000, 1640)
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=os.path.abspath("art/Wordtime.blend"), compress=True)
for name, rect in dict(
    cabinet=(500, 820, 1000, 1640),
    rotor=(500, 602, 760, 760),
    gauge=(500, 602, 380, 380),
    key0=(500, 328, 184, 184),
    tray=(500, 1220, 760, 190),
    marble=(500, 1200, 140, 140),
).items():
    if name not in os.getenv("PARTS", "cabinet rotor gauge key0 tray marble").split():
        continue
    for c in s.collection.children:
        c.hide_render = c.name not in ("Studio", name)
    frame(*rect)
    s.render.filepath = out + "/" + name + ".png"
    b.ops.render.render(write_still=True)
