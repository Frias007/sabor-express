"""Lo que puede hacer cada rol (RNF-06). Quien no tiene sesión recibe 401; con otro rol, 403."""

from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from .models import Rol

SIN_PERMISO = "Tu cuenta no tiene permiso para hacer esto."


class EsAdministrador(IsAuthenticated):
    message = SIN_PERMISO

    def has_permission(self, request, view):
        return super().has_permission(request, view) and request.user.rol == Rol.ADMINISTRADOR


def exigir_dueno(usuario):
    """El rol solo abre el panel. Si el local es suyo o no, lo dice «restaurante.dueno»."""
    if usuario.rol != Rol.DUENO:
        raise PermissionDenied(SIN_PERMISO)


def exigir_futuro_dueno(usuario):
    """Registrar o reclamar puede hacerlo cualquier cuenta, menos la de quien aprueba."""
    if usuario.rol == Rol.ADMINISTRADOR:
        raise PermissionDenied("Una cuenta de administrador no puede tener locales.")


def hacer_dueno(usuario):
    """Quien envía un registro o un reclamo ya puede entrar a su panel (RF-19)."""
    if usuario.rol == Rol.USUARIO:
        usuario.rol = Rol.DUENO
        usuario.save(update_fields=["rol"])
