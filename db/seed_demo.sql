-- Preguntas originales para la demo. Generado por ingesta/generar_seed_demo.py
SET NAMES utf8mb4;

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (1, 'alta', '¿A qué distancia de la línea de meta, entre los postes, se marca el punto penal?', 'ea00298f2a8521c8827c090c89387d11751372cde70341f12ae2f262f3686f50', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, '11 metros', 1), (@p, '9,15 metros', 0), (@p, '12 metros', 0), (@p, '5,5 metros', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (1, 'alta', '¿Cuáles son las medidas interiores reglamentarias de una portería de fútbol 11?', 'bf8cc40d8038f1f0a21e7e119f0b12c8f3be74f20ee5c0aedd3c674da7d07bf9', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, '7,32 m de ancho por 2,44 m de alto', 1), (@p, '7,00 m de ancho por 2,40 m de alto', 0), (@p, '8,00 m de ancho por 2,44 m de alto', 0), (@p, '7,32 m de ancho por 2,60 m de alto', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (2, 'alta', '¿Entre qué valores debe estar la circunferencia del balón?', '7aa63c1f35054c6be0cc5dd6d8daf285ac09c774a7743d47e37751d8fb56e017', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Entre 68 y 70 cm', 1), (@p, 'Entre 62 y 66 cm', 0), (@p, 'Entre 64 y 68 cm', 0), (@p, 'Entre 70 y 74 cm', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (2, 'alta', 'El balón se pincha durante el juego en una jugada normal, sin que se esté ejecutando ninguna reanudación. ¿Cómo se reanuda el juego?', 'd9e721b141889d6c8f292d994f49d3b5f3909c2e3186dd2f8bf6e9192ac81672', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Con un balón a tierra, con el balón de reemplazo', 1), (@p, 'Con un tiro libre indirecto para el equipo que no lo tocó en último lugar', 0), (@p, 'Con un saque de centro', 0), (@p, 'No se detiene el juego hasta que el balón salga del terreno de juego', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (3, 'alta', '¿Cuál es el número mínimo de jugadores que debe tener cada equipo para que el partido pueda comenzar o continuar?', '83937b2bf6442c5257c44cc07e31a01dceee9527332b06f27280c464a2221911', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Siete', 1), (@p, 'Ocho', 0), (@p, 'Nueve', 0), (@p, 'Seis', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (3, 'alta', '¿Qué condición debe cumplirse para que un jugador de campo cambie su puesto con el guardameta?', '6c99f9548b9e1f02a40b994c27e20341a66e0556fb74cae6473b4ad40c5a5d04', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Que se informe al árbitro antes y que el cambio se haga durante una interrupción del juego', 1), (@p, 'Que se haga en cualquier momento si el guardameta está de acuerdo', 0), (@p, 'Que lo autorice el cuarto árbitro con el balón en juego', 0), (@p, 'Que solo se haga durante el descanso', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (4, 'alta', '¿Cuál de los siguientes elementos no forma parte del equipamiento obligatorio básico de un jugador?', '21887437439896879db37bbf37dd5553f1561402ae95aae1ce05f4764d286485', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Los guantes', 1), (@p, 'Las espinilleras', 0), (@p, 'Las medias', 0), (@p, 'El calzado', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (4, 'alta', 'Un jugador lleva una prenda térmica bajo la camiseta oficial. ¿De qué color debe ser la manga de esa prenda?', '774357cf3b2aba0236585e048e1f5279be8aabee78a0f8f7808e6dd421c42ff1', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Del mismo color principal que la manga de la camiseta', 1), (@p, 'De cualquier color, siempre que sea liso', 0), (@p, 'Blanca en todos los casos', 0), (@p, 'Del color de los pantalones cortos', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (5, 'alta', '¿Hasta cuándo puede el árbitro modificar una decisión que considera errónea?', '76f7be8a85d6dacc667fc2f35aad41c7c11b3146b29d1c412d55f9c44b98a161', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Mientras el juego no se haya reanudado y no haya señalado el final del período abandonando el terreno de juego', 1), (@p, 'Hasta que termine el partido', 0), (@p, 'Solo si se lo solicita el capitán', 0), (@p, 'Nunca puede modificar una decisión', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (5, 'alta', 'El árbitro concede ventaja tras una falta, pero la ventaja prevista no se materializa en pocos segundos. ¿Qué debe hacer?', '4f1c74dd4dc182eb854eb12ad822dc28018c88a6a52008008e854a56cc543f43', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Sancionar la falta original', 1), (@p, 'Reanudar con un balón a tierra', 0), (@p, 'Anular la falta y dejar continuar el juego', 0), (@p, 'Esperar a que el balón salga del campo', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (6, 'alta', '¿Cuál de las siguientes funciones corresponde al cuarto árbitro?', 'e8d17c17d374163e3ed1ca5c39d12d77dfcd24ebc1152f1bc180681597933f64', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Supervisar el procedimiento de sustitución', 1), (@p, 'Señalar las posiciones de fuera de juego', 0), (@p, 'Indicar si el balón ha cruzado la línea de meta en un penal', 0), (@p, 'Decidir las sanciones disciplinarias', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (6, 'alta', 'Cuando el balón sale completamente del terreno de juego, ¿qué debe indicar el árbitro asistente?', '817e479884f6de32145da0b8c7adf802635dc3a30312f2210dc88873d5e82bb2', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'A qué equipo corresponde la reanudación', 1), (@p, 'El tiempo añadido que se jugará', 0), (@p, 'Qué jugador cometió la falta anterior', 0), (@p, 'Si el partido debe suspenderse', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (7, 'alta', '¿Cuál es la duración máxima del descanso entre los dos tiempos?', '54e84522bca7caa63c310251604ac21d08c5fcd089d894beb0687d50fbd92f84', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, '15 minutos', 1), (@p, '10 minutos', 0), (@p, '20 minutos', 0), (@p, '5 minutos', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (7, 'alta', 'Al finalizar el primer tiempo se señala un penal. ¿Qué ocurre con la duración del período?', 'c8905e23908e408b31eb85898d7e43fe1945d20689de5828f167853865060c01', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Se prolonga hasta que se haya ejecutado el penal', 1), (@p, 'Termina el tiempo y el penal se ejecuta al inicio del segundo', 0), (@p, 'El penal se anula', 0), (@p, 'Se añaden cinco minutos obligatorios', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (8, 'alta', '¿Puede marcarse un gol directamente desde un saque de centro?', '1fbe42e623a7457a031750f4f3842e971a7cd06781f3da2c7d77b446ded3bb6a', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Sí, en la portería contraria', 1), (@p, 'No, nunca', 0), (@p, 'Sí, pero solo en la propia portería', 0), (@p, 'Solo si lo toca antes otro jugador', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (8, 'alta', 'En un balón a tierra, ¿cuándo está el balón en juego?', 'cda2795c146991c4b036572075745e522bcaad5cbfcac5a3b50fe392e37d3eed', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Cuando toca el suelo', 1), (@p, 'Cuando lo toca un jugador', 0), (@p, 'Cuando el árbitro hace sonar el silbato', 0), (@p, 'Cuando recorre al menos un metro', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (9, 'alta', '¿Cuándo está el balón fuera de juego (no en juego)?', '358f699899a1413a2611da6852c93aa6d9417a91e6a99bd2f624bda97b4fb08b', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Cuando ha traspasado completamente una línea de banda o de meta, por el suelo o por el aire', 1), (@p, 'Cuando toca la línea de banda o de meta', 0), (@p, 'Cuando más de la mitad del balón supera la línea', 0), (@p, 'Únicamente cuando el árbitro detiene el juego', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (9, 'alta', 'El balón golpea en el poste y vuelve al terreno de juego. ¿Qué ocurre?', '6a22c904c811f525633c499b77f8da41a37fff3930317dea8052147386f89f12', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'El balón sigue en juego', 1), (@p, 'Se concede saque de esquina', 0), (@p, 'Se detiene el juego y se reanuda con balón a tierra', 0), (@p, 'Se concede saque de meta', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (10, 'alta', '¿Cuándo se considera que se ha marcado un gol?', '8de0b4802c062d4193d204f8b114fc3ea947b7c2cd274541c76e632ce77f5f85', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Cuando el balón traspasa completamente la línea de meta, entre los postes y bajo el travesaño, sin infracción previa del equipo atacante', 1), (@p, 'Cuando el balón toca la red aunque no haya traspasado la línea', 0), (@p, 'Cuando el balón supera la mitad de la línea de meta', 0), (@p, 'Cuando lo señala el público', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (10, 'alta', 'En una tanda de penales, ¿cuándo puede terminar antes de que ambos equipos hayan lanzado cinco?', '5737ecfe3cb20c1f0095e85564e88f21c8fdc7ec2088fc6c1157a5efe219b093', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Cuando un equipo ha marcado más goles de los que el otro podría alcanzar con los lanzamientos que le quedan', 1), (@p, 'Nunca: siempre se lanzan cinco por equipo', 0), (@p, 'Cuando un equipo falla dos penales', 0), (@p, 'Cuando un equipo marca tres goles seguidos', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (11, 'alta', 'Un jugador en posición adelantada recibe el balón directamente de un saque de banda. ¿Qué se señala?', '0957107abe6ba80fc5ec41613126f40cf43d718d3b7c07360facf5f3ca553efe', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Nada: no hay infracción de fuera de juego en un saque de banda', 1), (@p, 'Tiro libre indirecto', 0), (@p, 'Tiro libre directo', 0), (@p, 'Saque de banda para el adversario', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (11, 'alta', 'Para valorar si un jugador está en posición de fuera de juego, ¿qué partes del cuerpo se tienen en cuenta?', 'b4458ef30be7d2014c86f3ffd0ae9c471c0cce32fdff5d0adb163076cfbf7d65', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'La cabeza, el cuerpo y los pies, pero no las manos ni los brazos', 1), (@p, 'Cualquier parte, incluidos los brazos', 0), (@p, 'Solo los pies', 0), (@p, 'Solo la cabeza', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (12, 'alta', '¿Cómo se sanciona a un jugador que escupe a un adversario?', '6425fd43afeaf92a04bec7a9aeb58f1b5a3dd0b073b7648ad4c9137b27dd8ba0', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Con expulsión', 1), (@p, 'Con amonestación', 0), (@p, 'Solo con tiro libre directo, sin tarjeta', 0), (@p, 'Con una advertencia verbal', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (12, 'alta', 'Un guardameta recoge con las manos un balón que un compañero le ha cedido voluntariamente con el pie. ¿Qué se señala?', '4293e0c491a44f07b47d0811184aa21157b26c1172ae97ff57736759f66f9b99', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Tiro libre indirecto para el equipo adversario', 1), (@p, 'Penal', 0), (@p, 'Tiro libre directo para el equipo adversario', 0), (@p, 'Balón a tierra', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (13, 'alta', '¿A qué distancia mínima del balón deben situarse los adversarios en un tiro libre?', '3550d2915bbb2c77e0a36d46060b12f6a75974687af33268ccefa048d4038d68', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, '9,15 metros', 1), (@p, '5 metros', 0), (@p, '7 metros', 0), (@p, '11 metros', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (13, 'alta', '¿Cómo señala el árbitro un tiro libre indirecto?', '0ca89978fc8df877e02a71891c4ddc324d68baa04d6328bdca3c0eb0a799df3b', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Levantando el brazo por encima de la cabeza hasta que otro jugador toque el balón o este salga del juego', 1), (@p, 'Señalando con el brazo extendido hacia la portería', 0), (@p, 'Cruzando los dos brazos sobre el pecho', 0), (@p, 'Con un silbido largo', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (14, 'alta', 'El ejecutor de un penal vuelve a tocar el balón, tras rebotar en el poste, antes de que lo toque otro jugador. ¿Qué se señala?', '3f895ccfb5c2e56c5ae459d191f85b845e6f8a834cec91bb0a932e96c99e679f', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Tiro libre indirecto para el equipo adversario', 1), (@p, 'Se repite el penal', 0), (@p, 'Tiro libre directo para el equipo adversario', 0), (@p, 'Saque de meta', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (14, 'alta', '¿Qué condición debe cumplir el guardameta durante la ejecución de un penal hasta que el balón sea golpeado?', 'b7de7871100d578146e5e635875e26f416ecba1095ca1f0434cca2a1436c8c6f', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Tener al menos parte de un pie tocando la línea de meta o a su altura', 1), (@p, 'Tener ambos pies completamente sobre la línea de meta', 0), (@p, 'Poder adelantarse un metro', 0), (@p, 'Poder situarse libremente dentro del área de meta', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (15, 'alta', 'Un saque de banda entra directamente en la portería contraria. ¿Qué se concede?', 'c0b5e732447f8285dc3a4e368b40924310a061eb3cd0eebb9bca211af8099525', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Saque de meta', 1), (@p, 'Gol', 0), (@p, 'Saque de esquina', 0), (@p, 'Saque de banda para el otro equipo', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (15, 'alta', '¿Qué debe cumplir el ejecutor de un saque de banda respecto a sus pies?', '22ffd423bd942f8693fe90386672f18870d554bcd4e0333730107bf262928c5d', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Tener parte de cada pie sobre la línea de banda o en el suelo fuera de ella', 1), (@p, 'Tener ambos pies completamente dentro del campo', 0), (@p, 'Mantener un pie en el aire', 0), (@p, 'Tener ambos pies completamente fuera y alejados de la línea', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (16, 'alta', '¿Cuándo está el balón en juego en un saque de meta?', 'd595524a2fc83086a7845eee0f5e3489951bbfa2fabc0944364a0b533aed80ed', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Cuando es pateado y se mueve con claridad', 1), (@p, 'Cuando sale del área penal', 0), (@p, 'Cuando lo toca otro jugador', 0), (@p, 'Cuando el árbitro lo indica con el silbato', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (16, 'alta', 'Tras un saque de meta, el balón entra directamente en la propia portería del ejecutor. ¿Qué se concede?', '5fa2ca77afa15b777050dc88d442aa015a589feeaa3a060b2ebc5f4fef386b93', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Saque de esquina para el adversario', 1), (@p, 'Gol para el adversario', 0), (@p, 'Se repite el saque de meta', 0), (@p, 'Tiro libre indirecto para el adversario', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (17, 'alta', '¿Puede marcarse un gol directamente de un saque de esquina?', '826fb6e686ffe49a7e154cbff55bac59be55da567f37ea756aed13a69dbe7a45', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Sí, en la portería contraria', 1), (@p, 'No, nunca', 0), (@p, 'Sí, pero solo si lo toca otro jugador', 0), (@p, 'Solo si el guardameta no lo toca', 0);

INSERT INTO preguntas (regla_id, confianza_regla, enunciado, hash_enunciado, es_generada_por_ia) VALUES (17, 'alta', '¿Dónde debe colocarse el balón en un saque de esquina?', '6f7c677ecdbc695ae68ac05dba3ddef840f61c0a92678790c4a0d98072b870e2', FALSE);
SET @p = LAST_INSERT_ID();
INSERT INTO opciones (pregunta_id, texto, es_correcta) VALUES (@p, 'Dentro del cuadrante de esquina más cercano al punto por donde cruzó la línea de meta', 1), (@p, 'En el punto penal', 0), (@p, 'En la intersección de las líneas del área de meta', 0), (@p, 'En el centro de la línea de meta', 0);
