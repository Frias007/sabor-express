#!/usr/bin/env python
"""El control remoto de Django: crear las tablas, cargar los datos, ejecutar las pruebas…"""

import os
import sys

if __name__ == "__main__":
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    from django.core.management import execute_from_command_line

    execute_from_command_line(sys.argv)
