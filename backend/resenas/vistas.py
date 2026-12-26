from rest_framework.decorators import api_view
from rest_framework.response import Response

from restaurantes.models import Restaurante
from restaurantes.vistas import el_restaurante

from .serializadores import ResenaSerializador


@api_view(["GET"])
def resenas_del_restaurante(request, id):
    """GET /restaurantes/15/resenas: de la más nueva a la más vieja, sin las ocultas (RF-07)."""
    resenas = (
        el_restaurante(Restaurante.objects, id)
        .resenas.visibles()
        .select_related("usuario", "respuesta")
    )
    return Response(ResenaSerializador(resenas.order_by("-fecha", "-id"), many=True).data)
