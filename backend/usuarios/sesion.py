"""La sesión con token: una ficha de guardarropa que la app muestra en cada pedido.

El token viaja en la cabecera «Authorization: Token …». Django busca en su tabla de quién
es. Al cerrar la sesión se borra, y desde ese momento ya no abre nada (ficha 0005).
"""

from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.exceptions import AuthenticationFailed


class SesionConToken(TokenAuthentication):
    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except AuthenticationFailed:
            raise AuthenticationFailed("Tu sesión se cerró. Inicia sesión otra vez.") from None


def abrir_sesion(usuario):
    """Entrega el token de la persona. Si ya tiene uno en otro equipo, es el mismo."""
    return Token.objects.get_or_create(user=usuario)[0].key


def cerrar_sesion(usuario):
    """Borra el token. Es uno por cuenta: la sesión se cierra en todos sus equipos."""
    Token.objects.filter(user=usuario).delete()
