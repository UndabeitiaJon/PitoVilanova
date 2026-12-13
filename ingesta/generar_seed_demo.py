# ingesta/generar_seed_demo.py
"""Genera db/seed_demo.sql con preguntas originales (2 por regla)."""
import hashlib
from pathlib import Path

# (regla, enunciado, [correcta, incorrecta, incorrecta, incorrecta])
PREGUNTAS = [
    (1, "¿A qué distancia de la línea de meta, entre los postes, se marca el punto penal?",
        ["11 metros", "9,15 metros", "12 metros", "5,5 metros"]),
    (1, "¿Cuáles son las medidas interiores reglamentarias de una portería de fútbol 11?",
        ["7,32 m de ancho por 2,44 m de alto", "7,00 m de ancho por 2,40 m de alto",
         "8,00 m de ancho por 2,44 m de alto", "7,32 m de ancho por 2,60 m de alto"]),

    (2, "¿Entre qué valores debe estar la circunferencia del balón?",
        ["Entre 68 y 70 cm", "Entre 62 y 66 cm", "Entre 64 y 68 cm", "Entre 70 y 74 cm"]),
    (2, "El balón se pincha durante el juego en una jugada normal, sin que se esté ejecutando "
        "ninguna reanudación. ¿Cómo se reanuda el juego?",
        ["Con un balón a tierra, con el balón de reemplazo",
         "Con un tiro libre indirecto para el equipo que no lo tocó en último lugar",
         "Con un saque de centro",
         "No se detiene el juego hasta que el balón salga del terreno de juego"]),

    (3, "¿Cuál es el número mínimo de jugadores que debe tener cada equipo para que el partido "
        "pueda comenzar o continuar?",
        ["Siete", "Ocho", "Nueve", "Seis"]),
    (3, "¿Qué condición debe cumplirse para que un jugador de campo cambie su puesto con el guardameta?",
        ["Que se informe al árbitro antes y que el cambio se haga durante una interrupción del juego",
         "Que se haga en cualquier momento si el guardameta está de acuerdo",
         "Que lo autorice el cuarto árbitro con el balón en juego",
         "Que solo se haga durante el descanso"]),

    (4, "¿Cuál de los siguientes elementos no forma parte del equipamiento obligatorio básico de un jugador?",
        ["Los guantes", "Las espinilleras", "Las medias", "El calzado"]),
    (4, "Un jugador lleva una prenda térmica bajo la camiseta oficial. ¿De qué color debe ser la "
        "manga de esa prenda?",
        ["Del mismo color principal que la manga de la camiseta",
         "De cualquier color, siempre que sea liso",
         "Blanca en todos los casos",
         "Del color de los pantalones cortos"]),

    (5, "¿Hasta cuándo puede el árbitro modificar una decisión que considera errónea?",
        ["Mientras el juego no se haya reanudado y no haya señalado el final del período "
         "abandonando el terreno de juego",
         "Hasta que termine el partido",
         "Solo si se lo solicita el capitán",
         "Nunca puede modificar una decisión"]),
    (5, "El árbitro concede ventaja tras una falta, pero la ventaja prevista no se materializa "
        "en pocos segundos. ¿Qué debe hacer?",
        ["Sancionar la falta original", "Reanudar con un balón a tierra",
         "Anular la falta y dejar continuar el juego", "Esperar a que el balón salga del campo"]),

    (6, "¿Cuál de las siguientes funciones corresponde al cuarto árbitro?",
        ["Supervisar el procedimiento de sustitución",
         "Señalar las posiciones de fuera de juego",
         "Indicar si el balón ha cruzado la línea de meta en un penal",
         "Decidir las sanciones disciplinarias"]),
    (6, "Cuando el balón sale completamente del terreno de juego, ¿qué debe indicar el árbitro asistente?",
        ["A qué equipo corresponde la reanudación",
         "El tiempo añadido que se jugará",
         "Qué jugador cometió la falta anterior",
         "Si el partido debe suspenderse"]),

    (7, "¿Cuál es la duración máxima del descanso entre los dos tiempos?",
        ["15 minutos", "10 minutos", "20 minutos", "5 minutos"]),
    (7, "Al finalizar el primer tiempo se señala un penal. ¿Qué ocurre con la duración del período?",
        ["Se prolonga hasta que se haya ejecutado el penal",
         "Termina el tiempo y el penal se ejecuta al inicio del segundo",
         "El penal se anula",
         "Se añaden cinco minutos obligatorios"]),

    (8, "¿Puede marcarse un gol directamente desde un saque de centro?",
        ["Sí, en la portería contraria", "No, nunca",
         "Sí, pero solo en la propia portería", "Solo si lo toca antes otro jugador"]),
    (8, "En un balón a tierra, ¿cuándo está el balón en juego?",
        ["Cuando toca el suelo", "Cuando lo toca un jugador",
         "Cuando el árbitro hace sonar el silbato", "Cuando recorre al menos un metro"]),

    (9, "¿Cuándo está el balón fuera de juego (no en juego)?",
        ["Cuando ha traspasado completamente una línea de banda o de meta, por el suelo o por el aire",
         "Cuando toca la línea de banda o de meta",
         "Cuando más de la mitad del balón supera la línea",
         "Únicamente cuando el árbitro detiene el juego"]),
    (9, "El balón golpea en el poste y vuelve al terreno de juego. ¿Qué ocurre?",
        ["El balón sigue en juego", "Se concede saque de esquina",
         "Se detiene el juego y se reanuda con balón a tierra", "Se concede saque de meta"]),

    (10, "¿Cuándo se considera que se ha marcado un gol?",
        ["Cuando el balón traspasa completamente la línea de meta, entre los postes y bajo el "
         "travesaño, sin infracción previa del equipo atacante",
         "Cuando el balón toca la red aunque no haya traspasado la línea",
         "Cuando el balón supera la mitad de la línea de meta",
         "Cuando lo señala el público"]),
    (10, "En una tanda de penales, ¿cuándo puede terminar antes de que ambos equipos hayan lanzado cinco?",
        ["Cuando un equipo ha marcado más goles de los que el otro podría alcanzar con los "
         "lanzamientos que le quedan",
         "Nunca: siempre se lanzan cinco por equipo",
         "Cuando un equipo falla dos penales",
         "Cuando un equipo marca tres goles seguidos"]),

    (11, "Un jugador en posición adelantada recibe el balón directamente de un saque de banda. ¿Qué se señala?",
        ["Nada: no hay infracción de fuera de juego en un saque de banda",
         "Tiro libre indirecto", "Tiro libre directo", "Saque de banda para el adversario"]),
    (11, "Para valorar si un jugador está en posición de fuera de juego, ¿qué partes del cuerpo se tienen en cuenta?",
        ["La cabeza, el cuerpo y los pies, pero no las manos ni los brazos",
         "Cualquier parte, incluidos los brazos", "Solo los pies", "Solo la cabeza"]),

    (12, "¿Cómo se sanciona a un jugador que escupe a un adversario?",
        ["Con expulsión", "Con amonestación",
         "Solo con tiro libre directo, sin tarjeta", "Con una advertencia verbal"]),
    (12, "Un guardameta recoge con las manos un balón que un compañero le ha cedido "
         "voluntariamente con el pie. ¿Qué se señala?",
        ["Tiro libre indirecto para el equipo adversario", "Penal",
         "Tiro libre directo para el equipo adversario", "Balón a tierra"]),

    (13, "¿A qué distancia mínima del balón deben situarse los adversarios en un tiro libre?",
        ["9,15 metros", "5 metros", "7 metros", "11 metros"]),
    (13, "¿Cómo señala el árbitro un tiro libre indirecto?",
        ["Levantando el brazo por encima de la cabeza hasta que otro jugador toque el balón "
         "o este salga del juego",
         "Señalando con el brazo extendido hacia la portería",
         "Cruzando los dos brazos sobre el pecho",
         "Con un silbido largo"]),

    (14, "El ejecutor de un penal vuelve a tocar el balón, tras rebotar en el poste, antes de que "
         "lo toque otro jugador. ¿Qué se señala?",
        ["Tiro libre indirecto para el equipo adversario", "Se repite el penal",
         "Tiro libre directo para el equipo adversario", "Saque de meta"]),
    (14, "¿Qué condición debe cumplir el guardameta durante la ejecución de un penal hasta que "
         "el balón sea golpeado?",
        ["Tener al menos parte de un pie tocando la línea de meta o a su altura",
         "Tener ambos pies completamente sobre la línea de meta",
         "Poder adelantarse un metro",
         "Poder situarse libremente dentro del área de meta"]),

    (15, "Un saque de banda entra directamente en la portería contraria. ¿Qué se concede?",
        ["Saque de meta", "Gol", "Saque de esquina", "Saque de banda para el otro equipo"]),
    (15, "¿Qué debe cumplir el ejecutor de un saque de banda respecto a sus pies?",
        ["Tener parte de cada pie sobre la línea de banda o en el suelo fuera de ella",
         "Tener ambos pies completamente dentro del campo",
         "Mantener un pie en el aire",
         "Tener ambos pies completamente fuera y alejados de la línea"]),

    (16, "¿Cuándo está el balón en juego en un saque de meta?",
        ["Cuando es pateado y se mueve con claridad", "Cuando sale del área penal",
         "Cuando lo toca otro jugador", "Cuando el árbitro lo indica con el silbato"]),
    (16, "Tras un saque de meta, el balón entra directamente en la propia portería del ejecutor. "
         "¿Qué se concede?",
        ["Saque de esquina para el adversario", "Gol para el adversario",
         "Se repite el saque de meta", "Tiro libre indirecto para el adversario"]),

    (17, "¿Puede marcarse un gol directamente de un saque de esquina?",
        ["Sí, en la portería contraria", "No, nunca",
         "Sí, pero solo si lo toca otro jugador", "Solo si el guardameta no lo toca"]),
    (17, "¿Dónde debe colocarse el balón en un saque de esquina?",
        ["Dentro del cuadrante de esquina más cercano al punto por donde cruzó la línea de meta",
         "En el punto penal", "En la intersección de las líneas del área de meta",
         "En el centro de la línea de meta"]),
]


# Mismo cálculo que ingesta/importar.py y web/src/lib/hash.ts
def normalizar(t: str) -> str:
    return " ".join(t.lower().split())


def hash_pregunta(enunciado: str, opciones: list[str]) -> str:
    texto = normalizar(enunciado) + "|" + "|".join(sorted(normalizar(o) for o in opciones))
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def q(s: str) -> str:
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


def main():
    lineas = ["-- Preguntas originales para la demo. Generado por ingesta/generar_seed_demo.py",
              "SET NAMES utf8mb4;", ""]
    for regla, enunciado, ops in PREGUNTAS:
        assert len(ops) == 4 and len(set(ops)) == 4, enunciado
        h = hash_pregunta(enunciado, ops)
        lineas.append(
            "INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, "
            f"es_generada_por_ia) VALUES ({regla}, 'alta', {q(enunciado)}, '{h}', FALSE);"
        )
        lineas.append("SET @p = LAST_INSERT_ID();")
        filas = ", ".join(f"(@p, {q(t)}, {1 if i == 0 else 0})" for i, t in enumerate(ops))
        lineas.append(f"INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES {filas};")
        lineas.append("")

    salida = Path(__file__).parent.parent / "db" / "seed_demo.sql"
    salida.parent.mkdir(exist_ok=True)
    salida.write_text("\n".join(lineas), encoding="utf-8")
    print(f"{len(PREGUNTAS)} preguntas escritas en {salida}")


if __name__ == "__main__":
    main()