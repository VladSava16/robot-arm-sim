# 🦾 3D Robotic Arm Simulator

An interactive web-based simulator for robotic arm kinematics, built with React and Three.js.
Configure joint types, move sliders, and watch the arm respond in real time — with live
end-effector position calculated via forward kinematics.

![Robot Arm Simulator](./preview.png)

## Features

- **Configurable joint chain** — add or remove joints (up to 6), each independently configurable
- **Revolute & prismatic joints** — toggle any joint between rotational and linear motion
- **Real-time 3D visualization** — hierarchical Three.js scene mirrors the DH kinematic chain
- **Forward kinematics readout** — live X/Y/Z end-effector position computed from DH parameters
- **Orbit controls** — rotate, zoom, and pan the 3D view freely

## Tech Stack

| Layer | Technology |
|---|---|
| UI & state | React 18, Vite |
| 3D rendering | Three.js, @react-three/fiber, @react-three/drei |
| Kinematics math | Custom FK module (`fk.js`) — DH parameter matrices |

## How It Works

The arm is modeled as a hierarchical chain of `Group` nodes in Three.js — directly analogous
to the DH transformation chain `T = T₁ × T₂ × ... × Tₙ`. Each joint group applies either
a rotation (revolute) or translation (prismatic) relative to its parent frame.

Forward kinematics are computed independently in `src/fk.js` by multiplying 4×4 homogeneous
transformation matrices for each joint, then extracting the translation vector of the final frame.

## Getting Started
```bash
npm install
npm run dev
```

## Controls

| Control | Action |
|---|---|
| Drag slider | Move joint |
| Click joint type button | Toggle revolute ↔ prismatic |
| `+` / `−` buttons | Add or remove joints |
| Reset | Return all joints to 0 |
| Mouse drag (3D view) | Orbit camera |
| Scroll | Zoom |

## Academic Context

Built as a portfolio project during an Erasmus+ exchange semester at
Budapest University of Technology and Economics (BME), applying concepts
from a Robotics course — specifically Denavit-Hartenberg parameters and
forward kinematics.