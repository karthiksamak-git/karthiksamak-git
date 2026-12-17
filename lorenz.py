"""Run 'python lorenz.py' to redraw the experiment in the profile README.

Both trajectories use the classical Lorenz parameters and fourth-order
Runge-Kutta. Only the initial x coordinate changes. No dependencies.
"""
from pathlib import Path


def lorenz(x, y, z):
    return 10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z


def advance(state, velocity, dt):
    return tuple(q + dt * dq for q, dq in zip(state, velocity))


def step(state, dt):
    a = lorenz(*state)
    b = lorenz(*advance(state, a, dt / 2))
    c = lorenz(*advance(state, b, dt / 2))
    d = lorenz(*advance(state, c, dt))
    average = [(i + 2*j + 2*k + m) / 6 for i, j, k, m in zip(a, b, c, d)]
    return advance(state, average, dt)


def trajectory(x, steps=8000, dt=0.005):
    state = (x, 1.0, 1.0)
    yield state
    for _ in range(steps):
        state = step(state, dt)
        yield state


def draw():
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 354">',
        '<title>Two trajectories of the Lorenz system, x versus time</title>',
        '<rect width="1200" height="354" rx="16" fill="#0b1024"/>',
        '<g font-family="Consolas,monospace" font-size="23" fill="#c4cdec">',
    ]
    for t in range(0, 41, 5):
        x = 60 + t * 27
        svg.append(f'<path d="M{x} 76v216" stroke="#242e4e"/>')
        svg.append(f'<text x="{x}" y="326" text-anchor="middle">{t}</text>')
    svg.append('<path d="M60 184h1080" stroke="#47516d"/>')
    svg.append('<text x="17" y="191">x</text><text x="1172" y="326">t</text>')

    for index, (initial, color) in enumerate([(1.0, "#68f5dc"), (1.000001, "#cda0ff")]):
        left = 60 + index * 330
        svg.append(f'<circle cx="{left}" cy="42" r="7" fill="{color}"/>')
        svg.append(f'<text x="{left + 19}" y="50" fill="{color}">x(0) = {initial}</text>')
        points = [
            f"{60 + i * 0.135:.1f},{184 - 5.25*x:.1f}"
            for i, (x, _, _) in enumerate(trajectory(initial)) if i % 5 == 0
        ]
        svg.append(f'<polyline fill="none" stroke="{color}" stroke-width="3" '
                   f'opacity=".88" points="{" ".join(points)}"/>')
    svg.append('</g></svg>')
    target = Path(__file__).parent / "assets" / "divergence.svg"
    target.write_text("\n".join(svg) + "\n", encoding="utf-8")


if __name__ == "__main__":
    draw()
