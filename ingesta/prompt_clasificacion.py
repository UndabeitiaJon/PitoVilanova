# ingesta/prompt_clasificacion.py

REGLAS = {
    1: "El terreno de juego: dimensiones, marcas, líneas, anchura, área penal, área de meta, punto penal, semicírculo, banderines de esquina, porterías, postes, travesaño, redes, detección automática de goles, DAG, área técnica, publicidad en el campo, superficie, césped natural, césped artificial, césped híbrido",
    2: "El balón: características, medidas, circunferencia, peso, presión, esférico, materiales, calidad FIFA, balón defectuoso, balón pinchado, cambio de balón, balones adicionales, balón con tecnología conectada",
    3: "Los jugadores: número de jugadores, mínimo siete jugadores, guardameta, capitán, lista de jugadores, suplentes, sustitución, jugador sustituido, oportunidades de sustitución, límite de diez segundos para salir, espera de un minuto para entrar, amistosos internacionales, cambio de guardameta, jugador expulsado antes o después del saque inicial, persona no autorizada, agente externo, gol con persona extra en el campo",
    4: "El equipamiento de los jugadores: equipamiento obligatorio, camiseta, pantalones cortos, medias, espinilleras, canilleras, calzado, colores, guardameta, seguridad, accesorios permitidos no peligrosos, prohibición de joyería peligrosa, collares, anillos, pendientes, cinta adhesiva, ropa interior térmica, equipamiento electrónico, sistemas de seguimiento, EPTS, eslóganes, mensajes políticos o religiosos",
    5: "El árbitro: autoridad del árbitro, decisiones arbitrales, ventaja, ventaja tras reanudación incorrecta, medidas disciplinarias, lesiones, tratamiento médico, salida de un minuto del lesionado, excepciones al guardameta, protocolo del VAR, incidentes revisables, segunda amarilla errónea, confusión de identidad, fuera de juego semiautomatizado, SAOT, cámaras corporales, señales del árbitro, diálogo exclusivo con el capitán, interferencia externa",
    6: "Los otros miembros del equipo arbitral: árbitros asistentes, juez de línea, cuarto árbitro, árbitros asistentes adicionales, árbitro asistente de reserva, VAR, árbitro asistente de video, AVAR, revisión en el área de revisión, RRA, banderín, señalización de fuera de juego, control de sustituciones, control del área técnica",
    7: "La duración del partido: periodos de juego, dos tiempos de cuarenta y cinco minutos, descanso, quince minutos, recuperación de tiempo perdido, tiempo añadido, prolongación para ejecución de penal, pausas de hidratación de noventa segundos, pausas de refresco, partido suspendido definitivamente",
    8: "Inicio y reanudación del juego: saque inicial, saque de centro, sorteo con moneda, elección de campo o saque, gol directo desde saque inicial, balón a tierra, procedimiento de balón a tierra, balón toca al árbitro, contacto con agente externo, distancia de cuatro metros, infracciones en el saque inicial",
    9: "Balón en juego: balón en juego, balón fuera de juego, línea de meta, línea de banda, cruzar completamente la línea por aire o suelo, juego detenido por el árbitro, rebote en postes, travesaño, banderín de esquina, contacto con miembro del equipo arbitral sin salir del campo",
    10: "El resultado de un partido: gol válido, gol marcado, balón traspasa completamente la línea de meta, equipo ganador, empate, tiempo suplementario, prórroga, goles en campo contrario, tanda de penales, tiros desde el punto penal, orden de lanzadores, exclusión para igualar jugadores, cambio de guardameta en tanda",
    11: "El fuera de juego: posición de fuera de juego, infracción de fuera de juego, penúltimo adversario, mitad del campo adversario, interferir en el juego, interferir en un adversario, ganar ventaja de posición, desviación, salvada deliberada, juego voluntario del defensor, recepción directa de saque de meta, saque de banda o saque de esquina, línea de visión",
    12: "Faltas y conducta incorrecta: tiro libre directo, tiro libre indirecto, imprudencia, temeridad, uso excesivo de la fuerza, zancadilla, empujón, carga, sujetar, golpear, escupir, morder, mano voluntaria, mano en posición antinatural, mano accidental del goleador inmediato, tarjeta amarilla, amonestación, tarjeta roja, expulsión, DOGSO, ocasión manifiesta de gol, SPA, ataque prometedor, conducta violenta, juego brusco y grave, simulación, protestas, taparse la boca de forma provocadora, infracciones del guardameta, ocho segundos con las manos, cesión con el pie, infracciones en el área técnica",
    13: "Tiros libres: tiro libre directo, tiro libre indirecto, señal de brazo levantado, balón inmóvil, distancia de nueve con quince metros, barrera, distancia de un metro de la barrera, tiro libre dentro del área penal, doble toque del ejecutor, adelanto de adversarios, ejecución rápida, gol directo o indirecto",
    14: "El penal: tiro penal, punto penal, ejecución del penal, finta ilegal, paradiña, posición del guardameta en la línea de meta, adelanto del guardameta, invasión de área de atacantes o defensores, doble toque accidental con ambos pies o pie de apoyo, repetición de penal, infracción simultánea de lanzador y guardameta, lanzamiento hacia atrás",
    15: "El saque de banda: reanudación desde la banda, lanzamiento con ambas manos, detrás y por encima de la cabeza, pies sobre la línea de banda o exterior, punto de salida del balón, distancia de dos metros del adversario, no válido gol directo, cuenta atrás de cinco segundos por retraso, cambio de saque al adversario, doble toque del lanzador",
    16: "El saque de meta: saque de puerta, balón en área de meta, balón en juego al ser pateado y moverse con claridad, adversarios fuera del área penal, gol directo en portería contraria, autogol no válido, cuenta atrás de cinco segundos por retraso deliberado, sanción con saque de esquina, doble toque del ejecutor",
    17: "El saque de esquina: córner, cuadrante de esquina, banderín de esquina inamovible, gol directo en portería contraria, gol olímpico, autogol no válido, distancia de nueve con quince metros, balón en juego al ser pateado y moverse con claridad, doble toque del ejecutor, sanción por ocho segundos del guardameta o retraso en saque de meta",
}

# Valores permitidos: los usará clasificar.py para validar la respuesta del modelo
REGLAS_VALIDAS = set(REGLAS.keys())
CONFIANZAS_VALIDAS = {"alta", "media", "baja"}

# Desempates: se aplican cuando una pregunta encaja en varias reglas.
DESEMPATE = """\
REGLAS DE DESEMPATE (aplícalas en este orden cuando dudes entre varias reglas):
1. Elige la regla cuyo texto determina la respuesta correcta, no la que solo
   aporta el contexto de la jugada.
2. Si la pregunta es sobre la sanción o la infracción que se comete (falta,
   tarjeta, mano, DOGSO), es la Regla 12, aunque ocurra en un penal, un tiro
   libre o un saque. Si es sobre cómo se ejecuta la reanudación (posiciones,
   distancias, quién puede tocar el balón), es la regla de esa reanudación
   (13, 14, 15, 16 o 17).
3. Doble toque del ejecutor: pertenece a la regla de la reanudación en la que
   ocurre (13, 14, 15, 16 o 17), no a la 12.
4. VAR: si pregunta por el protocolo, los incidentes revisables o cuándo se
   puede intervenir, es la Regla 5. Si pregunta por quién es el VAR/AVAR o sus
   funciones como miembro del equipo arbitral, es la Regla 6.
5. Ocho segundos del guardameta con el balón en las manos: Regla 12. Retraso
   del saque de meta o de esquina: Reglas 16 o 17.
6. Cuántos jugadores como mínimo, sustituciones o guardameta: Regla 3.
7. Si sigues dudando, elige la más probable y marca la confianza como "media"
   o "baja". No inventes reglas fuera del rango 1-17.
"""


def construir_prompt_sistema():
    """Texto fijo: reglas + desempate + formato de salida."""
    lista = "\n".join(f"{n}. {texto}" for n, texto in REGLAS.items())
    return f"""\
Eres un experto en las 17 Reglas de Juego de la IFAB. Clasifica cada pregunta
de examen de arbitraje en UNA sola regla, del 1 al 17.

REGLAS:
{lista}

{DESEMPATE}
FORMATO DE RESPUESTA:
Devuelve ÚNICAMENTE un array JSON, sin texto antes ni después ni bloques de
código, con un objeto por pregunta del lote y con el mismo id que se te dio:
[{{"id": <id de la pregunta>, "regla": <1-17>, "confianza": "alta"|"media"|"baja"}}]
"""


def construir_prompt_usuario(lote):
    """lote: lista de dicts con 'id', 'enunciado' y 'opciones' (dict a-d)."""
    bloques = []
    for p in lote:
        ops = "\n".join(f"  {letra}) {texto}" for letra, texto in p["opciones"].items())
        bloques.append(f"ID {p['id']}: {p['enunciado']}\n{ops}")
    return "Clasifica estas preguntas:\n\n" + "\n\n".join(bloques)


if __name__ == "__main__":
    # Para revisar el prompt antes de gastar nada en la API
    print(construir_prompt_sistema())
    ejemplo = [{
        "id": 1,
        "enunciado": "Ejemplo de enunciado",
        "opciones": {"a": "Opción A", "b": "Opción B", "c": "Opción C", "d": "Opción D"},
    }]
    print("\n--- PROMPT DE USUARIO (ejemplo) ---")
    print(construir_prompt_usuario(ejemplo))