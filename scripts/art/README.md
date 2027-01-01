# Project artwork

Every picture on the site is a 3D scene written in Python and path-traced by Blender. Nothing here
calls an image model, so a change to a scene gives the same picture with only that change.

| File | What it holds |
| --- | --- |
| `kit.py` | The studio: lens, lights, materials, geometry helpers |
| `hand.py` | The two hands (the letter K and the open palm) as distance fields |
| `scenes_a.py`, `scenes_b.py` | One function per project, named after its id |
| `points.py` | Exports the opening sculptures as points for the live 3D scene |
| `render.py`, `render-all.sh` | Renders stills and loop frames |
| `export.py` | Turns renders into the WebP files in `public/art/projects` |

## Changing a picture

Blender's Python package needs Python 3.13. Keep the environment outside the repository.

```sh
python -m venv ~/art-venv && ~/art-venv/bin/pip install bpy==5.3.1 pillow numpy
cd scripts/art
~/art-venv/bin/python render.py srgan --size preview --out ~/renders/preview   # a few seconds
~/art-venv/bin/python render.py srgan --out ~/renders/full                     # about a minute on six cores
python export.py ~/renders ../../public/art/projects
```

On Windows the environment's Python is at `art-venv\Scripts\python.exe`.

## Adding a project

Add a function to `scenes_b.py` named after the project's id, with dashes as underscores. Then add its
alt text to `src/data/projectArt.ts`. The tests fail if a project has no picture or no alt text.
