"""Entry point: `python -m app` starts the app on a loopback address."""

import os

from app.launcher import main

raise SystemExit(main(os.environ))
