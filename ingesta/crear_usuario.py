# ingesta/crear_usuario.py
import argparse
import getpass
import hashlib
import os
import re
import secrets
import sys
from pathlib import Path

import mysql.connector
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

# Deben coincidir con web/src/lib/auth.ts (también van dentro del hash guardado)
N, R, P, LONG = 16384, 8, 1, 64


def hash_password(password: str) -> str:
    sal = secrets.token_bytes(16)
    h = hashlib.scrypt(password.encode("utf-8"), salt=sal, n=N, r=R, p=P, dklen=LONG)
    return f"scrypt${N}${R}${P}${sal.hex()}${h.hex()}"


def main():
    ap = argparse.ArgumentParser(description="Crea un usuario o cambia su contraseña")
    ap.add_argument("nombre", help="nombre de usuario (3-50: letras, números, _ . -)")
    ap.add_argument("--admin", action="store_true", help="darle rol de administrador")
    args = ap.parse_args()

    if not re.fullmatch(r"[A-Za-z0-9_.-]{3,50}", args.nombre):
        sys.exit("Nombre inválido: usa 3-50 caracteres entre letras, números, _ . -")

    pw = getpass.getpass("Contraseña (mínimo 10 caracteres): ")
    if len(pw) < 10:
        sys.exit("La contraseña es demasiado corta.")
    if pw != getpass.getpass("Repite la contraseña: "):
        sys.exit("Las contraseñas no coinciden.")

    conn = mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        charset="utf8mb4",
    )
    cur = conn.cursor()
    ph = hash_password(pw)

    cur.execute("SELECT id FROM usuarios WHERE nombre_usuario = %s", (args.nombre,))
    fila = cur.fetchone()

    if fila:
        # Ya existe: cambia la contraseña, lo reactiva y cierra sus sesiones abiertas
        cur.execute(
            "UPDATE usuarios SET password_hash = %s, activo = TRUE, "
            "rol = IF(%s, 'admin', rol) WHERE id = %s",
            (ph, args.admin, fila[0]),
        )
        cur.execute("DELETE FROM sesiones WHERE usuario_id = %s", (fila[0],))
        print(f"Usuario '{args.nombre}' actualizado.")
    else:
        rol = "admin" if args.admin else "usuario"
        cur.execute(
            "INSERT INTO usuarios (nombre_usuario, password_hash, rol) VALUES (%s, %s, %s)",
            (args.nombre, ph, rol),
        )
        print(f"Usuario '{args.nombre}' creado con rol {rol}.")

    conn.commit()
    cur.close()
    conn.close()


if __name__ == "__main__":
    main()