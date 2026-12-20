// ── Préambule Python TI-83 Premium CE Édition Python ─────────────────────────
// Injecté dans Pyodide avant chaque exécution de script utilisateur.
// Définit les modules TI : ti_system, ti_draw, ti_plotlib.
// _js_draw_ctx est un global positionné depuis JS (canvas 2D context) avant run.

export const TI_PYTHON_PREAMBLE = `
import math, random, time

# ── ti_system : disp(), get_key() ──────────────────────────────────────────────
class _TiSystem:
    def disp(self, *args):
        parts = []
        for a in args:
            parts.append(str(a))
        print(" ".join(parts))
    def get_key(self):
        return 0

ti_system = _TiSystem()

# ── ti_draw : tracé vectoriel sur l'écran 320×240 ──────────────────────────────
class _TiDraw:
    def _ctx(self):
        g = globals()
        return g.get('_js_draw_ctx')
    def clear(self):
        c = self._ctx()
        if c:
            c.clearRect(0, 0, 320, 240)
            c.fillStyle = "rgb(0,0,0)"
            c.strokeStyle = "rgb(0,0,0)"
            c.lineWidth = 1
            c.font = "12px monospace"
    def set_color(self, r, g, b):
        c = self._ctx()
        if c:
            col = "rgb(" + str(int(r)) + "," + str(int(g)) + "," + str(int(b)) + ")"
            c.strokeStyle = col
            c.fillStyle = col
    def set_pen(self, w, style=0):
        c = self._ctx()
        if c:
            c.lineWidth = w
    def draw_line(self, x1, y1, x2, y2):
        c = self._ctx()
        if c:
            c.beginPath()
            c.moveTo(x1, y1)
            c.lineTo(x2, y2)
            c.stroke()
    def fill_rect(self, x, y, w, h):
        c = self._ctx()
        if c:
            c.fillRect(x, y, w, h)
    def draw_rect(self, x, y, w, h):
        c = self._ctx()
        if c:
            c.strokeRect(x, y, w, h)
    def fill_circle(self, x, y, r):
        c = self._ctx()
        if c:
            c.beginPath()
            c.arc(x, y, r, 0, 6.2832)
            c.fill()
    def draw_circle(self, x, y, r):
        c = self._ctx()
        if c:
            c.beginPath()
            c.arc(x, y, r, 0, 6.2832)
            c.stroke()
    def draw_string(self, s, x, y):
        c = self._ctx()
        if c:
            c.font = "12px monospace"
            c.fillText(str(s), x, y)
    def draw_text(self, s, x, y, size=12):
        c = self._ctx()
        if c:
            c.font = str(size) + "px monospace"
            c.fillText(str(s), x, y)
    def get_pixel(self, x, y):
        return 0
    def set_pixel(self, x, y):
        c = self._ctx()
        if c:
            c.fillRect(x, y, 1, 1)
    def paint_buffer(self):
        pass

ti_draw = _TiDraw()

# ── ti_plotlib : graphiques statistiques avec repère mathématique ─────────────
class _TiPlotLib:
    def __init__(self):
        self._xmin = -10
        self._xmax = 10
        self._ymin = -10
        self._ymax = 10
    def _ctx(self):
        g = globals()
        return g.get('_js_draw_ctx')
    def _tx(self, x):
        return (x - self._xmin) / (self._xmax - self._xmin) * 320
    def _ty(self, y):
        return 240 - (y - self._ymin) / (self._ymax - self._ymin) * 240
    def window(self, xmin, xmax, ymin, ymax):
        self._xmin = xmin
        self._xmax = xmax
        self._ymin = ymin
        self._ymax = ymax
    def clear(self):
        c = self._ctx()
        if c:
            c.clearRect(0, 0, 320, 240)
            c.fillStyle = "rgb(255,255,255)"
            c.fillRect(0, 0, 320, 240)
    def color(self, r, g, b):
        c = self._ctx()
        if c:
            col = "rgb(" + str(int(r)) + "," + str(int(g)) + "," + str(int(b)) + ")"
            c.strokeStyle = col
            c.fillStyle = col
    def axes(self):
        c = self._ctx()
        if c:
            c.strokeStyle = "rgb(100,100,100)"
            c.lineWidth = 1
            x0 = self._tx(0)
            y0 = self._ty(0)
            c.beginPath()
            c.moveTo(0, y0)
            c.lineTo(320, y0)
            c.moveTo(x0, 0)
            c.lineTo(x0, 240)
            c.stroke()
    def grid(self, n=10):
        c = self._ctx()
        if c:
            c.strokeStyle = "rgb(220,220,220)"
            c.lineWidth = 0.5
            c.beginPath()
            for i in range(n+1):
                x = i * 320 / n
                c.moveTo(x, 0)
                c.lineTo(x, 240)
                y = i * 240 / n
                c.moveTo(0, y)
                c.lineTo(320, y)
            c.stroke()
    def plot(self, x, y, marker=0):
        c = self._ctx()
        if c:
            c.fillRect(self._tx(x) - 1, self._ty(y) - 1, 3, 3)
    def line(self, x1, y1, x2, y2):
        c = self._ctx()
        if c:
            c.beginPath()
            c.moveTo(self._tx(x1), self._ty(y1))
            c.lineTo(self._tx(x2), self._ty(y2))
            c.stroke()
    def scatter(self, xs, ys, marker=0):
        for i in range(min(len(xs), len(ys))):
            self.plot(xs[i], ys[i], marker)
    def label(self, s, x, y, position=0):
        c = self._ctx()
        if c:
            c.font = "10px monospace"
            c.fillText(str(s), self._tx(x), self._ty(y))
    def title(self, s):
        c = self._ctx()
        if c:
            c.font = "12px monospace"
            c.fillText(str(s), 10, 15)
    def show(self):
        pass

ti_plotlib = _TiPlotLib()
`;