"""¿Está abierto? Se calcula con las filas de horario_restaurante (Figura 15).

La semana se ve como un reloj de 10.080 minutos que empieza el lunes a las 00:00. Así,
cruzar la medianoche, incluso la del domingo, no necesita un caso especial.
"""

from django.utils import timezone

DIA = 24 * 60
SEMANA = 7 * DIA


def minuto_de_la_semana(momento):
    """El lunes a la 1:00 a. m. es el minuto 60. Vale la hora de Barinas."""
    aqui = timezone.localtime(momento)
    return aqui.weekday() * DIA + aqui.hour * 60 + aqui.minute


def inicio_del(turno):
    return turno.dia * DIA + turno.abre.hour * 60 + turno.abre.minute


def le_queda(turno, minuto):
    """Cuántos minutos le quedan a un turno. Si responde 0 o menos, no está en curso."""
    abre = turno.abre.hour * 60 + turno.abre.minute
    cierra = turno.cierra.hour * 60 + turno.cierra.minute
    # Si cierra a la misma hora que abre, el turno dura las 24 horas.
    duracion = (cierra - abre) % DIA or DIA
    return duracion - (minuto - inicio_del(turno)) % SEMANA


def se_cruzan(turnos):
    """Si algún turno empieza antes de que termine otro. Pegados sí pueden estar."""
    return any(
        uno is not otro and le_queda(uno, inicio_del(otro)) > 0 for uno in turnos for otro in turnos
    )


def estado_del_horario(turnos, momento):
    """Dice si el local está abierto y cuándo cambia.

    «cambio» es la próxima hora de cierre, si está abierto, o de apertura, si está cerrado.
    """
    ahora = minuto_de_la_semana(momento)
    estado = {
        "hoy": ahora // DIA,
        "abierto": False,
        "siempre": False,
        "sin_horario": not turnos,
        "cambio": None,
    }
    if not turnos:
        return estado

    def quedan(minuto):
        return max(0, *(le_queda(turno, minuto) for turno in turnos))

    def dentro_de(minutos):
        minuto = (ahora + minutos) % SEMANA
        return {
            "hora": f"{minuto % DIA // 60:02}:{minuto % 60:02}",
            "dia": minuto // DIA,
            "en_dias": (ahora % DIA + minutos) // DIA,
        }

    faltan = quedan(ahora)
    if faltan == 0:
        proxima = min((inicio_del(turno) - ahora) % SEMANA for turno in turnos)
        return {**estado, "cambio": dentro_de(proxima)}

    # Si otro turno empieza justo al terminar este, el local sigue abierto.
    while faltan < SEMANA:
        extra = quedan(ahora + faltan)
        if extra == 0:
            return {**estado, "abierto": True, "cambio": dentro_de(faltan)}
        faltan += extra
    return {**estado, "abierto": True, "siempre": True}
