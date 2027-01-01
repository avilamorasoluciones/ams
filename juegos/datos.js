const DB_NOS_CONOCEMOS = [
  {q:"¿Qué pediría primero en un restaurante?", opts:["Carne/Hamburguesa","Pizza/Pasta","Ensalada/Ligero","Pollo/Pescado"]},
  {q:"Si le dieran $1 millón, ¿qué haría primero?", opts:["Comprar casa","Viajar por el mundo","Ahorrarlo/Invertirlo","Comprarse un auto de lujo"]},
  {q:"¿Cómo reacciona cuando se enoja?", opts:["Grita o explota","Se queda en silencio","Llora de rabia","Se va y vuelve después"]},
  {q:"¿Qué prefiere hacer un sábado por la noche?", opts:["Salir de fiesta/bar","Película y cobijas","Cenar en lugar bonito","Jugar videojuegos/ver series"]},
  {q:"Si pudiera tener un superpoder, elegiría...", opts:["Volar","Leer mentes","Invisibilidad","Teletransportación"]},
  {q:"Su bebida favorita en una reunión es:", opts:["Cerveza","Cóctel/Trago fuerte","Gaseosa/Jugo","Agua"]},
  {q:"¿Qué tipo de películas prefiere?", opts:["Acción/ciencia ficción","Terror/suspenso","Comedia/romance","Drama/documental"]},
  {q:"¿En qué gasta más dinero sin darse cuenta?", opts:["Comida a domicilio","Ropa/Zapatos","Videojuegos/Tecnología","Gustos pequeños (café, pasabocas)"]},
  {q:"¿Cuál es su red social más adictiva?", opts:["Instagram","TikTok","Twitter (X)","YouTube"]},
  {q:"¿Qué haría en un apocalipsis zombi?", opts:["Sería el líder del grupo","Se escondería en un búnker","Lo morderían el primer día","Se iría solo/a a sobrevivir"]},
  {q:"¿Cómo duerme normalmente?", opts:["Boca arriba","Boca abajo","De lado","Hecho/a bolita"]},
  {q:"Su clima perfecto es...", opts:["Mucho frío (para cobijas)","Mucho calor (playa)","Templado/Fresco","Lluvioso y gris"]},
  {q:"Si fuera un animal, sería...", opts:["Un perro fiel","Un gato independiente","Un león dominante","Un pájaro libre"]},
  {q:"¿Qué hace cuando está triste?", opts:["Escucha música deprimente","Duerme todo el día","Come chatarra/dulces","Busca a alguien para hablar"]},
  {q:"Su peor fobia es...", opts:["Arañas/Insectos","Alturas","Encierro (Claustrofobia)","Payasos/Fantasmas"]},
  {q:"¿Qué prefiere de desayuno un domingo?", opts:["Huevos con tostadas/pan","Caldo/Sopa","Panqueques o algo dulce","Solo un café negro"]},
  {q:"¿Qué tipo de música no soporta?", opts:["Reggaetón","Música regional o popular","Rock pesado/Metal","Música clásica"]},
  {q:"¿Cómo es con la puntualidad?", opts:["Llega 15 min antes","Llega exacto","Siempre llega tarde","Avisa que ya salió pero sigue en toalla"]},
  {q:"¿Qué haría si ve a su ex en la calle?", opts:["Saluda normal","Hace como que no lo/la vio","Cruza la calle","Se esconde detrás de alguien"]},
  {q:"Su viaje ideal sería a...", opts:["Europa (Ciudades)","Una playa paradisíaca","Un lugar nevado","Selva/Montaña (Aventura)"]},
  {q:"¿Cuál es su peor defecto?", opts:["Terco/a","Impaciente","Perezoso/a","Despistado/a"]},
  {q:"¿Qué prefiere de postre?", opts:["Helado","Torta/Pastel","Chocolate","Fruta"]},
  {q:"En la cocina, es experto/a en...", opts:["Quemar el agua","Cocinar platos fuertes","Hacer postres","Solo pide comida a domicilio"]},
  {q:"¿Qué hace en su tiempo libre a solas?", opts:["Ver el celular horas","Jugar videojuegos","Dormir","Leer/Estudiar"]},
  {q:"¿Cuál sería su profesión frustrada?", opts:["Cantante/Actor","Deportista profesional","Médico/Científico","Piloto/Astronauta"]},
  {q:"Si estuviera en un reality show, su papel sería...", opts:["El/La que pelea con todos","El/La estratega silencioso","El/La gracioso/a del grupo","El/La que llora por todo"]},
  {q:"¿Qué mascota elegiría hoy mismo?", opts:["Perro","Gato","Pez o algo fácil","Ninguna, no le gusta limpiar"]},
  {q:"¿Qué opina del ejercicio?", opts:["Es su pasión","Va al gym por obligación","Solo corre si lo persiguen","Prefiere dormir"]},
  {q:"¿Qué es lo primero que mira en alguien?", opts:["Los ojos","La sonrisa","El cuerpo","Los zapatos o la ropa"]},
  {q:"¿Cómo reacciona ante un regalo feo?", opts:["Finge súper bien que le encanta","Pone cara rara sin querer","Agradece pero no se emociona","Dice la verdad directamente"]},
  {q:"¿Qué haría con el celular de su pareja desbloqueado?", opts:["Lo bloquea sin mirar","Abre WhatsApp directo","Mira fotos/Instagram","Ni lo toca, confía"]},
  {q:"¿Cuántos hijos le gustaría tener?", opts:["Ninguno","Uno","Dos o tres","Un equipo de fútbol"]},
  {q:"¿Qué hace cuando le gusta alguien?", opts:["Se lanza de una","Lanza indirectas sutiles","Espera a que el otro hable","Se pone nervioso/a y la embarra"]},
  {q:"¿Cuál es su lugar favorito de la casa?", opts:["Su cuarto/cama","La cocina/nevera","La sala frente al TV","El baño (paz)"]},
  {q:"¿Qué prefiere regalar en un cumpleaños?", opts:["Ropa o accesorios","Comida o dulces","Algo hecho a mano","Dinero en efectivo"]},
  {q:"¿Cómo es conduciendo?", opts:["Rápido y furioso","Lento como abuelito/a","Se estresa y pita a todos","Canta mientras maneja"]},
  {q:"¿Qué no perdona en una relación?", opts:["Infidelidad","Mentiras piadosas constantes","Que no apoye sus metas","La falta de higiene"]},
  {q:"¿Cómo fue de niño/a?", opts:["El/La nerd del salón","El/La hiperactivo/a castigado/a","El/La callado/a tímido/a","El/La payaso/a del grupo"]},
  {q:"¿Qué prefiere comer en el cine?", opts:["Palomitas de maíz saladas","Palomitas de maíz dulces","Perro caliente/Nachos","Entra con comida escondida"]},
  {q:"Su reacción al ver un fantasma sería...", opts:["Gritar y correr","Paralizarse del miedo","Tratar de hablarle","Desmayarse"]},
  {q:"¿Qué aplicación eliminaría si le obligaran?", opts:["Facebook","Instagram","TikTok","X (Twitter)"]},
  {q:"Si le dieran a elegir, ¿qué preferiría no hacer nunca más?", opts:["Lavar los platos","Planchar ropa","Barrer/Limpiar el suelo","Cocinar"]},
  {q:"¿A qué le tiene más asco?", opts:["Baños públicos","Comida echada a perder","Babas de perro","Gente sudada en bus"]},
  {q:"¿Cuál es su estilo de ropa diario?", opts:["Deportivo o relajado","Formal o elegante","Urbano o estilo urbano","Lo primero que saca del clóset"]},
  {q:"¿Cómo organiza sus finanzas?", opts:["Excel y cálculos exactos","Anota en un cuaderno/app","Gasta hasta que la tarjeta llore","Solo sabe que tiene dinero o no"]},
  {q:"¿Qué haría si se gana un viaje pero debe ir solo/a?", opts:["Va y hace amigos allá","No va, le da miedo/aburrimiento","Lleva a alguien y paga la mitad","Va y se dedica a descansar solo/a"]},
  {q:"¿Qué tipo de conductor/a de Uber prefiere?", opts:["El que no habla en todo el viaje","El que pone buena música","El que da charla amigable","El que maneja a mil por hora"]},
  {q:"¿Cuál es su género de lectura favorito?", opts:["No lee libros","Desarrollo personal o negocios","Novelas de ficción o fantasía","Misterio o suspenso"]},
  {q:"¿Qué haría en una primera cita?", opts:["Ir por un café y charlar","Cena romántica formal","Ir a un parque de diversiones","Cine (aunque no hablen)"]},
  {q:"¿Cuál es su relación con el picante?", opts:["Le echa a todo","Come pero poquito","Se ahoga con una gota","Ni lo huele"]},
  {q:"Su técnica para estudiar/trabajar es...", opts:["Concentración total en silencio","Con música a todo volumen","Haciendo pausas cada 5 min","Dejando todo para última hora"]},
  {q:"¿Qué opina de acampar?", opts:["Le encanta estar en contacto con la naturaleza","Solo si hay glamping (cama)","Prefiere hotel mil veces","Si toca, toca"]},
  {q:"¿Qué hace cuando nadie lo ve?", opts:["Se saca los mocos","Habla solo/a en voz alta","Baila frente al espejo","Ensaya discusiones imaginarias"]},
  {q:"¿Cómo toma el café?", opts:["Negro y sin azúcar","Con leche y mucha azúcar","Capuchino o similar","No toma café"]},
  {q:"¿Qué tipo de pasajero es en un avión?", opts:["El que duerme antes de despegar","El que ve 3 películas seguidas","El que se la pasa comiendo/bebiendo","El que reza por la turbulencia"]},
  {q:"¿Cuál es su peor hábito?", opts:["Morderse las uñas","Hacer sonar los dedos","Dejar en 'visto'","Hablar interrumpiendo"]},
  {q:"Si pudiera cenar con un famoso, ¿quién sería?", opts:["Un músico top","Un actor/actriz de Hollywood","Un empresario brillante","Un deportista de élite"]},
  {q:"¿Qué preferiría perder?", opts:["El sentido del gusto","El sentido del olfato","Todos sus recuerdos de los 10 a 15 años","Su cabello para siempre"]},
  {q:"¿Cuál es su postura para debatir?", opts:["Pelea a muerte sus ideas","Da la razón para evitar pelea","Argumenta con datos","Se enoja rápido"]},
  {q:"¿Qué tan celoso/a es?", opts:["Nada, confianza total","Solo lo normal","Psicópata en recuperación","Disimula pero hierve por dentro"]},
  {q:"¿Qué es lo más cursi que haría por amor?", opts:["Serenata pública","Llenar la cama de rosas","Escribir una carta gigante","Nada, no es cursi"]},
  {q:"¿Qué haría si ve a alguien robando un pan?", opts:["Llama a la policía","Se hace el de las gafas (ignora)","Le paga el pan al ladrón","Grita para asustarlo"]},
  {q:"¿Cómo trata a su mascota?", opts:["Como a un bebé humano","Como a un perro/gato normal","No tiene/No le gustan","Solo lo acaricia de vez en cuando"]},
  {q:"¿Qué prefiere ver en YouTube?", opts:["Gameplays/Twitch","Tutoriales/Educación","Vlogs de viajes/Vida","Comedia/Retos"]},
  {q:"¿A qué huele su perfume favorito?", opts:["Dulce/Vainilla","Cítrico/Fresco","Amaderado/Fuerte","Floral"]},
  {q:"¿Qué haría si un cajero le da billetes de más?", opts:["Los devuelve de inmediato","Se va corriendo y no dice nada","Se queda pensando y duda","Depende del lugar/banco"]},
  {q:"Su reacción ante una broma pesada sería...", opts:["Reírse igual","Enojarse y no hablar más","Vengarse peor después","Ponerse a llorar"]},
  {q:"¿Qué le gusta hacer cuando llueve?", opts:["Dormir con doble cobija","Tomar algo caliente viendo la lluvia","Le da igual, sigue su vida","Se entristece un poco"]},
  {q:"¿Cómo es con los niños?", opts:["Le encantan, juega con ellos","Los tolera un rato nomás","Le caen mal, los evita","Los niños lo aman a él/ella"]},
  {q:"¿Qué tan supersticioso/a es?", opts:["Mucho, cree en todo","Solo en algunas cosas (espejos, sal)","Nada, pura ciencia","Finge que no, pero no pasa bajo escaleras"]},
  {q:"¿Qué haría si encuentra un celular en la calle?", opts:["Llama a un contacto para devolverlo","Lo deja ahí tirado","Se lo queda y lo formatea","Se lo da a la policía"]},
  {q:"¿Cuál es su peor pesadilla?", opts:["Caer al vacío","Perder los dientes","Llegar tarde al examen final","Que un monstruo lo persiga lento"]},
  {q:"¿Cómo es su memoria?", opts:["De elefante, recuerda todo","Pésima, olvida lo de ayer","Recuerda lo inútil nomás","Recuerda solo traumas"]},
  {q:"¿Qué es lo que más envidia de otros?", opts:["El dinero/Éxito","La belleza/Físico","La paz mental/Felicidad","La inteligencia"]},
  {q:"¿Cómo baila en las fiestas?", opts:["El alma de la fiesta, saca los prohibidos","Baila normal, sin complicarse","Baila solo si le insisten mucho","Cuida las sillas todo el tiempo"]},
  {q:"¿Qué bebida alcohólica lo/la pone mal rápido?", opts:["Tequila/Ron","Cerveza","Ron/Whisky","No toma, se emborracha con jugo"]},
  {q:"¿Qué hace si le sirven algo que no le gusta en visita?", opts:["Se lo come por educación","Dice que es alérgico/a","Lo esconde debajo del puré","Dice la verdad educadamente"]},
  {q:"¿Cuál es su talento oculto?", opts:["Cantar afinado","Imitar voces/acentos","Mover las orejas/nariz","Resolver problemas lógicos rápido"]},
  {q:"¿Qué prefiere coleccionar?", opts:["Zapatos/Sneakers","Figuras/Juguetes/Videojuegos","Ropa de marca","Dinero (no gasta nada)"]},
  {q:"¿Cómo es con las medicinas?", opts:["Toma pastillas por cualquier dolor","Aguanta hasta que casi se muere","Se automedica con cosas raras","Solo toma té"]},
  {q:"¿Qué prefiere de almuerzo casero?", opts:["Sopa y seco típico","Pasta con buena salsa","Carne asada y papas","Comida vegetariana ligera"]},
  {q:"¿A qué le dedicaba más horas en el colegio?", opts:["Al estudio puro y duro","A molestar y hablar con amigos","A los deportes/recreo","A dormir en clase"]},
  {q:"¿Cuál es su color favorito para vestir?", opts:["Negro, siempre negro","Blanco o tonos claros","Colores fuertes (rojo, amarillo)","Tonos pastel"]},
  {q:"¿Qué haría si ganara un premio Óscar?", opts:["Lloraría y agradecería a Dios","Daría un discurso político/social","Daría un discurso cortito de nervios","Se tropezaría en las escaleras"]},
  {q:"¿Cómo se comporta en los grupos de WhatsApp?", opts:["Manda stickers todo el día","Es un fantasma que solo lee","Es el/la que organiza todo","Se sale de los grupos"]},
  {q:"¿Qué tan bueno/a es para guardar secretos?", opts:["Una tumba, nadie se entera","Le cuenta solo a su mejor amigo/pareja","Se le escapan detalles sin querer","Si tiene trago, suelta todo"]},
  {q:"¿Cuál es tu estación de radio o lista de reproducción favorita para el carro?", opts:["Top 50 del mundo","Música viejita (clásicos)","Rock/Pop Alternativo","Reggaetón a todo volumen"]},
  {q:"¿Qué animal salvaje le gustaría acariciar si no mordiera?", opts:["Un oso","Un león o tigre","Un lobo","Un mapache"]},
  {q:"¿Cómo es con los regalos que le dan?", opts:["Los guarda con amor siempre","Los usa inmediatamente","Los regala a otra persona después","Los pierde con el tiempo"]},
  {q:"¿Qué prefiere para unas vacaciones en familia?", opts:["Cabaña en clima frío","Casa rural en clima cálido","Resort todo incluido","Viaje por carretera sin rumbo fijo"]},
  {q:"¿Qué haría si le cortan el internet 3 días?", opts:["Se desespera y se muda","Lee un libro o limpia la casa","Descarga juegos offline antes","Duerme hasta que regrese"]},
  {q:"¿Cuál es su reacción al estrés laboral/estudio?", opts:["Se vuelve muy productivo/a","Se frustra y llora un poquito","Manda todo a volar y se rinde","Se enoja con todos a su alrededor"]},
  {q:"¿Qué opina del matrimonio tradicional?", opts:["Es su meta máxima","Le gustaría pero sin presión","Le parece un papel inútil","Solo le importa la fiesta"]},
  {q:"¿Qué es lo más arriesgado que ha hecho?", opts:["Tirarse de paracaídas/bungee","Renunciar a un trabajo sin plan B","Mudarse a otra ciudad solo/a","Decirle sus verdades al jefe/profe"]},
  {q:"¿Qué haría si viera un OVNI real?", opts:["Grabar con el celular de inmediato","Quedarse congelado/a","Huir lo más rápido posible","Tratar de hacerles señas"]},
  {q:"¿A qué familiar se parece más en carácter?", opts:["Al papá","A la mamá","A los abuelos","A ninguno, es un alien"]},
  {q:"¿Cómo se despide en las fiestas?", opts:["Se despide de beso de todos (1 por 1)","Grita un 'Chao a todos' y huye","Se hace el/la loco/a y desaparece (bomba de humo)","El anfitrión lo echa porque no se va"]},
  {q:"¿Qué opina de las conspiraciones (Aliens, Tierra Plana...)?", opts:["Cree en varias, investiga mucho","Cree solo en las de aliens/gobierno","Se ríe de eso, no cree en nada","Le dan miedo esos temas"]},
  {q:"¿Qué suele pensar justo antes de dormirse?", opts:["En lo que tiene que hacer mañana","En escenarios ficticios donde es el héroe/heroína","Repasa sus errores del pasado para sufrir","Se duerme en 3 segundos, no piensa"]},
  {q:"Si fuera un villano, ¿por qué lo sería?", opts:["Por venganza hacia el mundo","Por dinero y poder","Por tener la razón y arreglar las cosas a su modo","Solo por diversión y caos"]},

  {q:"¿Qué consola elegiría si solo pudiera quedarse con una?", opts:["PlayStation 5","Xbox Series X","Nintendo Switch","PC Gamer"]},
  {q:"¿Cómo prefiere el almuerzo si no tiene tiempo?", opts:["Arroz con pollo","Un crepe rápido","Ramen instantáneo","Hamburguesa"]},
  {q:"¿Qué mascota tendría si tuviera el espacio infinito?", opts:["Un Husky siberiano","Un Chihuahua inquieto","Un gato perezoso","Una mini granja"]},
  {q:"¿Qué haría si un juego tiene un trofeo/platino casi imposible?", opts:["Lo intenta hasta sacarlo","Busca una guía urgente","Se rinde y juega otra cosa","Rompe el control de rabia"]},
  {q:"¿Qué hace cuando se frustra por un error técnico en el trabajo?", opts:["Pelea con el monitor","Sale a caminar/respirar","Busca una solución en internet","Lo deja para el lunes"]},
  {q:"¿Qué prefiere usar para organizar su vida?", opts:["Google Tasks/Keep","Un cuaderno de papel","Alarmas en el celular","Su propia memoria (y se le olvida)"]},
  {q:"¿Cuál es su tema favorito para trabajar o leer en el PC?", opts:["Modo oscuro","Modo claro","Modo alto contraste","El que venga por defecto"]},
  {q:"¿Qué tipo de apps le gustaría inventar o diseñar?", opts:["Juegos móviles","Apps de finanzas o transporte","Redes sociales","Guías interactivas"]},
  {q:"¿Cómo se come el arroz con pollo?", opts:["Con mucha salsa de tomate","Con verduras salteadas","Con papas a la francesa","Completamente solo"]},
  {q:"¿Qué plan prefiere para un domingo lluvioso?", opts:["Jugar videojuegos todo el día","Maratón de series en cama","Ir a un centro comercial","Dormir sin interrupciones"]},
  {q:"¿Qué pediría siempre en una crepería?", opts:["Un crepe salado con mucho queso","Un waffle dulce con helado","Una sopa/crema","Solo va a acompañar"]},
  {q:"¿Cómo le gusta pasear por la ciudad?", opts:["Caminar por parques/jardines","Recorrer centros comerciales","Ir en carro escuchando música","Prefiere no salir de casa"]},
  {q:"¿Qué opina del modo historia en los videojuegos?", opts:["Los pasa rápido al 100%","Se salta las cinemáticas","Explora cada rincón lentamente","Solo juega multijugador"]},
  {q:"¿Cómo reacciona si le borran su partida guardada?", opts:["Llora en silencio","No vuelve a tocar el juego","Lo empieza de nuevo feliz","Demanda a la compañía"]},
  {q:"¿Qué haría si su perro le daña los audífonos caros?", opts:["Lo regaña pero lo consiente","Le compra unos de juguete","Se enoja muchísimo","Finge que no pasó nada"]},

  {q:"¿Qué hace con el borde de la pizza?", opts:["Se lo come de último","Lo deja en el plato","Se lo come primero","Se lo da a otra persona/mascota"]},
  {q:"Cuando le cuentan un chisme buenísimo...", opts:["Hace mil preguntas para saber más","Escucha en silencio y juzga","Se lo cuenta a su mejor amigo/a de inmediato","Finge que no le importa, pero por dentro grita"]},
  {q:"Si se encuentra un pelo en la comida de un restaurante...", opts:["Hace un escándalo y pide hablar con el gerente","Llama al mesero discretamente y pide otro plato","Lo saca y sigue comiendo en secreto","Deja de comer y se va"]},
  {q:"¿Cómo empaca la maleta para un viaje?", opts:["Mete todo a la loca 5 minutos antes","Hace lista y empaca 3 días antes","Lleva diez mudas de ropa «por si acaso» y solo usa dos","Empaca lo mínimo indispensable"]},
  {q:"En un bus o avión, ¿qué puesto prefiere?", opts:["Ventana para dormir/mirar","Pasillo para salir rápido","El último asiento de atrás","Le da igual dónde caiga"]},
  {q:"¿Qué hace si se va la luz en su casa de noche?", opts:["Se asusta y busca velas desesperado/a","Aprovecha para dormir","Se gasta los datos del celular","Cuenta historias de terror"]},
  {q:"Cuando tiene que lavar una olla muy grasosa...", opts:["La lava de una vez con fuerza","La deja en remojo 3 días","Finge que no la vio para que otro la lave","Pide domicilio la próxima vez para no ensuciar"]},
  {q:"¿Cuál es su actitud al comprar ropa?", opts:["Se mide media tienda y no compra nada","Entra, agarra lo primero que ve y paga","Solo compra si hay descuentos","Compra todo por internet para no salir"]},
  {q:"Si le dan una prueba gratis en el supermercado...", opts:["Se la come y da las gracias","Se hace el que va a comprar el producto","Pasa varias veces con distinto acento","Dice 'no gracias' por pena"]},
  {q:"¿Cómo reacciona si se tropieza en la calle?", opts:["Se ríe de sí mismo/a a carcajadas","Maldice la baldosa rota","Finge que estaba trotando o bailando","Mira a los lados rápido a ver quién lo vio"]},
  {q:"Cuando va a un buffet de 'coma todo lo que pueda'...", opts:["Se sirve montañas de comida hasta reventar","Come poco porque se llena rápido","Solo ataca los postres","Arma platos elegantes y organizados"]},
  {q:"¿Qué hace con las contraseñas de sus cuentas?", opts:["Usa la misma para todo","Tiene un cuaderno secreto con todas anotadas","Se le olvidan cada 3 días y toca recuperarlas","Usa un gestor de contraseñas súper seguro"]},
  {q:"Si alguien le dice 'tenemos que hablar'...", opts:["Le da un microinfarto inmediato","Pregunta '¿de qué?' agresivamente","Empieza a repasar todos sus pecados recientes","Contesta 'hablemos de una vez'"]},
  {q:"¿Cómo come papas a la francesa?", opts:["Las baña por completo en salsa","Unta una por una delicadamente","Se las come secas, sin nada","Se come las de los demás"]},
  {q:"Si una película lo hace llorar...", opts:["Llora a moco tendido sin pena","Se aguanta las lágrimas y le duele la garganta","Finge que le entró una basura al ojo","Se burla de los que están llorando"]},
  {q:"En una montaña rusa, su papel es...", opts:["El que grita desde que arranca","El que va con los brazos arriba riendo","El que reza y se arrepiente de subir","El que se queda abajo cuidando las maletas"]},
  {q:"¿Cómo reacciona si alguien se le cuela en una fila?", opts:["Pelea y le dice que se vaya atrás","Le echa indirectas en voz alta","Se queda callado/a pero furioso/a","Se le cuela de vuelta"]},
  {q:"Cuando se prueba un zapato nuevo en la tienda...", opts:["Da dos pasitos y dice 'me lo llevo'","Camina por toda la tienda, salta y corre","Se mira en 4 espejos diferentes","Le pregunta a todo el mundo si se le ve bien"]},
  {q:"¿Qué hace cuando suena el despertador el lunes?", opts:["Pega un salto de la cama con energía","Llora internamente y maldice su suerte","Pide '5 minuticos más' unas 4 veces","No lo escucha y sigue durmiendo"]},
  {q:"Si va por la calle y ve a un mimo o payaso acercarse...", opts:["Le sigue el juego y se divierte","Cruza la calle rápido para evitarlo","Baja la mirada y acelera el paso","Le da unas monedas de lejos"]},
  {q:"En un trancón monumental...", opts:["Pone música a todo volumen y canta","Pita como loco creyendo que eso ayuda","Aprovecha para maquillarse / arreglarse","Llora por dentro pensando en su vida"]},
  {q:"¿Cómo es su relación con las plantas?", opts:["Tiene una selva hermosa en casa","Se le muere hasta un cactus de plástico","Tiene una y le habla todos los días","Prefiere las plantas artificiales"]},
  {q:"Cuando va al cine, ¿qué hace con la basura al salir?", opts:["La saca y la bota en las canecas","La deja en la silla 'porque para eso pagan'","La tira al piso sin querer","Se lleva el vaso de recuerdo"]},
  {q:"Si le regalan una ancheta / cesta de comida, ¿qué ataca primero?", opts:["Los chocolates y dulces","Las galletas o cosas saladas","La botella de vino/licor","El moño, para guardarlo"]},
  {q:"¿Cómo reacciona si el agua de la ducha sale helada?", opts:["Grita, baila y sale rápido","Se baña así con puro orgullo y fuerza mental","Cierra la llave y no se baña ese día","Espera 20 minutos desnudo a que caliente"]},
  {q:"Cuando pide un Uber/Taxi...", opts:["Se sienta adelante y le saca la vida al conductor","Se sienta atrás y no habla nada","Pide que pongan o quiten música","Va sufriendo con el GPS en la mano"]},
  {q:"Si encuentra una moneda o billete en la calle...", opts:["Lo pisa, mira a los lados y lo recoge","Lo recoge y grita '¡dinero gratis!'","Lo deja ahí, le da asco recogerlo","Busca a quién se le cayó para devolverlo"]},
  {q:"¿Qué hace si se le riega una bebida en la mesa?", opts:["Coge 20 servilletas y limpia un desastre mayor","Culpa al que movió la mesa","Se queda paralizado viendo el líquido avanzar","Se chupa el líquido de la mesa (si es cerveza)"]},
  {q:"Al comer empanada, su técnica es...", opts:["Morder la punta y echarle ají/salsa adentro","Bañarla entera por fuera antes de morder","Comérsela seca de dos mordiscos","Comerse el relleno y dejar la masa"]},
  {q:"Si lo meten a un grupo de WhatsApp de la familia grande...", opts:["Manda piolines y buenos días diarios","Silencia el grupo por un siglo","Se sale de una vez sin decir nada","Solo habla cuando hay chisme o pelea"]},
  {q:"Cuando tiene que hacer una llamada por teléfono importante...", opts:["Llama de una vez sin pensarlo","Ensaya el guion mentalmente 5 veces","Manda mensaje de texto mejor para evitar hablar","Le pide a otra persona que llame por él/ella"]},
  {q:"Si le pica un zancudo/mosquito en la noche...", opts:["Se levanta, prende la luz y lo caza a muerte","Se cubre hasta la cabeza y suda del calor","Se deja picar por pereza a moverse","Usa repelente y duerme tranquilo"]},
  {q:"En una panadería, ¿qué escoge siempre?", opts:["Croissant o pan recién horneado","Un pastel dulce bien empalagoso","Un pan integral 'para cuidarse'","Pide un descuento o un producto extra"]},
  {q:"Cuando alguien le explica algo y no entiende...", opts:["Pregunta hasta entender, sin pena","Asiente con la cabeza y dice 'ahhhh, ya'","Cambia de tema drásticamente","Busca un tutorial en YouTube más tarde"]},
  {q:"¿Qué hace con la crema dental cuando se está acabando?", opts:["La exprime desde el fondo con técnica maestra","La aplasta por la mitad a la fuerza","La corta con tijeras para sacar hasta el último gramo","La bota y saca una nueva sin problema"]},
  {q:"Si está solo en casa y escucha un ruido raro...", opts:["Agarra una escoba o sartén para defenderse","Grita '¿quién anda ahí?' esperando respuesta","Se esconde debajo de las cobijas","Culpa al perro/gato o al viento y sigue durmiendo"]},
  {q:"Al comer una hamburguesa gigante...", opts:["Se la come entera sin soltarla nunca","La aplasta sin piedad para que quepa en la boca","Se come lo de adentro y deja el pan","Pide cubiertos para no ensuciarse (sacrilegio)"]},
  {q:"Cuando se va de fiesta y llega a la casa de madrugada...", opts:["Abre la nevera y se come lo que haya","Se acuesta con ropa y zapatos","Hace una rutina de limpieza facial completa","Toma un litro de agua y se arrepiente de salir"]},
  {q:"Si le sale un granito o espinilla enorme antes de una cita...", opts:["Lo estripa brutalmente","Lo tapa con medio litro de maquillaje","Cancela la cita fingiendo enfermedad","Va con orgullo y dice que es su nuevo amigo"]},
  {q:"¿Cómo es su comportamiento en los museos?", opts:["Lee todas las plaquitas con atención","Se toma fotos 'aesthetic' en cada esquina","Pasa rápido porque se aburre rápido","Busca la cafetería o la tienda de regalos"]},
  {q:"Al usar el microondas...", opts:["Espera viendo cómo gira el plato","Abre la puerta justo 1 segundo antes de que pite","Deja que pite y no saca la comida en 2 horas","Mete cosas con aluminio por accidente"]},
  {q:"Si le regalan flores...", opts:["Las cuida hasta que se marchitan en un mes","Se emociona pero se le olvidan sin agua en un rincón","Le da alergia y empieza a estornudar","Dice 'qué desperdicio de dinero' internamente"]},
  {q:"¿Cómo se seca después de bañarse?", opts:["Se envuelve en la toalla y se sienta a mirar a la nada","Se seca rápido y se viste húmedo","Hace un baile sensual frente al espejo","Pone música relajante mientras se seca el pelo"]},
  {q:"Cuando juega monopolio o juegos de mesa...", opts:["Es el banquero y roba dinero en secreto","Se enoja y tira el tablero si va perdiendo","Hace alianzas malvadas con otros","Juega por diversión sin importar ganar"]},
  {q:"Si un amigo llega de sorpresa a su casa...", opts:["Se alegra y lo atiende súper bien","Le abre en pijama y vuelto/a un desastre","No abre la puerta y finge no estar","Se estresa porque la casa está sucia"]},
  {q:"Al entrar a una tienda de ropa muy cara por error...", opts:["Finge que tiene dinero y mira las etiquetas disimulando","Se ríe en voz alta de los precios y sale","Toca la ropa como experto y huye","Pregunta por algo súper específico sabiendo que no hay"]},
  {q:"¿Qué hace con el último pedazo de postre en la mesa?", opts:["Pregunta educadamente si alguien lo quiere","Se lo roba rápido mientras nadie mira","Lo corta en pedacitos microscópicos para compartir","Insiste para que otro se lo coma"]},
  {q:"Cuando ve a un perro lindo en la calle...", opts:["Se agacha y le habla con voz de bebé","Le pide permiso al dueño para tocarlo","Lo mira de lejos con amor profundo","Cruza la calle porque le dan miedo"]},
  {q:"Si está en una videollamada y se le cruza alguien por detrás...", opts:["Apaga la cámara en pánico","Se ríe y presenta a la persona","Sigue hablando fingiendo que no pasó nada","Le echa la bronca al que cruzó"]},
  {q:"¿Cuál es su relación con los libros impresos?", opts:["Los huele apenas los compra","Los dobla y subraya sin piedad","Acumula libros y no los lee","Prefiere todo digital o audiolibros"]},
  {q:"Al estar en una sala de espera...", opts:["Revisa las redes sociales 40 veces","Lee las revistas viejas del 2015","Mira fijamente a las otras personas","Se queda dormido/a sentado/a"]},
  {q:"Cuando va a la playa...", opts:["Se queda todo el día metido/a en el mar","Se echa bronceador y duerme al sol","Se esconde bajo la sombrilla por el sol","Arma castillos de arena enormes"]},
  {q:"Si se le queda el celular en la casa al salir...", opts:["Se devuelve así vaya tarde","Sufre ansiedad todo el día","Siente una paz interior de no estar conectado","Le pide prestado el celular a un amigo a cada rato"]},
  {q:"Cuando come sopa caliente...", opts:["La sopla eternamente hasta que se enfría","Se quema la lengua en la primera cucharada","Le echa hielo o agua fría","Come por los borditos del plato"]},
  {q:"¿Cómo tiende la cama?", opts:["Como de hotel, perfectamente estirada","Solo estira la cobija principal por encima","Duerme encima de las cobijas para no tenderla","No la tiende, total se va a volver a acostar"]},
  {q:"Si alguien le presta un esfero o lapicero...", opts:["Lo devuelve apenas termina","Se lo guarda en el bolsillo sin darse cuenta","Le muerde la tapa por ansiedad","Se pone a dibujar figuritas mientras habla"]},
  {q:"En una fiesta, ¿cuál es su posición estratégica?", opts:["Al lado de la mesa de la comida","En el centro de la pista de baile","Sentado/a en un rincón criticando la música","Hablando en la cocina con los dueños de casa"]},
  {q:"Cuando alguien le pide probar de su comida...", opts:["Le da un buen pedazo con gusto","Le da el pedazo más chiquito posible","Se inventa que tiene babas para que no pida","No deja, la comida es sagrada"]},
  {q:"Si se entera de un secreto prohibido...", opts:["Se lo lleva a la tumba","Se le sale la información 'sin querer'","Se lo cuenta solo a su mejor amig@","Lo publica en indirectas en redes"]},
  {q:"¿Cómo reacciona si le hablan en un idioma extranjero en la calle?", opts:["Intenta responder en inglés masticado","Entra en pánico y responde en español lento","Sale corriendo o dice 'no entiendo'","Usa señas y mímica nivel Dios"]},
  {q:"Cuando va al baño en casa ajena...", opts:["No va, prefiere aguantar hasta su casa","Va rápido y no toca nada","Prende el grifo para que no se escuche nada","Revisa los cajones del baño disimuladamente"]},
  {q:"Si ve un 'ex' en un supermercado...", opts:["Cambia de pasillo rápidamente","Lo saluda como si fueran mejores amigos","Se hace el que está muy concentrado viendo latas de atún","Le manda la canasta del mercado encima"]},
  {q:"Al escribir por WhatsApp...", opts:["Manda 20 mensajes de una sola palabra","Escribe biblias larguísimas","Solo usa notas de voz interminables","Responde todo con emojis o stickers"]},
  {q:"Cuando le sale una actualización del sistema en el celular/computador...", opts:["La instala de inmediato feliz","Le da 'Recordar mañana' durante 3 años","La instala y se queja porque algo cambió","Espera a que alguien más le diga si es buena"]},
  {q:"¿Cómo come la pizza familiar?", opts:["Con la mano y la dobla a la mitad","Con cubiertos, todo muy elegante","Primero se come lo del medio y deja el borde","Le echa 3 salsas diferentes encima"]},
  {q:"En un concierto...", opts:["Canta hasta quedarse sin voz","Graba todo el concierto con el celular","Se la pasa tomando cerveza atrás","Baila y empuja a todo el mundo (Pogo)"]},
  {q:"¿Qué opina del cilantro en la comida?", opts:["Le echa cilantro a todo, hasta al pan","Lo saca hojita por hojita del plato","Le da igual, sabe a hierba","Siente que sabe a jabón de loza"]},
  {q:"Si se encuentra a un amigo llorando...", opts:["Lo abraza fuerte sin decir nada","Le dice 'no llore por pendejadas'","Le invita una cerveza/comida para alegrarlo","Llora con él/ella por empatía"]},
  {q:"¿Cuál es su reacción ante los videos de caídas graciosas?", opts:["Se ríe a carcajadas de forma malvada","Siente lástima por la persona","Manda el video al grupo de la familia","Se asusta y dice 'uy, eso debió doler'"]},
  {q:"Cuando va a la peluquería/barbería...", opts:["Se queda dormido mientras le cortan","Le cuenta toda su vida al peluquero","Mira fijamente al espejo con odio","Da instrucciones súper estrictas de cada milímetro"]},
  {q:"Si se pega en el dedo chiquito del pie...", opts:["Pega un grito que despierta a los vecinos","Maldice en 3 idiomas diferentes","Salta en un pie llorando en silencio","Se enoja con el mueble y lo patea de nuevo"]},
  {q:"En invierno o días de mucho frío...", opts:["Se pone 4 sacos y parece una cebolla","Prende un calentador pegado a los pies","Anda en pantaloneta en la casa porque 'es caluroso'","Solo toma café / té caliente todo el día"]},
  {q:"¿Qué hace si la comida del restaurante está salada?", opts:["Se la come con un galón de agua","Llama al mesero y la devuelve educadamente","Arma un show y no paga","Se la come y luego raja del lugar en Google Maps"]},
  {q:"Cuando tiene que hacer una vuelta en el banco...", opts:["Saca medio día de permiso y madruga","Paga para que alguien haga la fila por él/ella","Hace todo virtual, odia ir al banco","Se hace amigo del señor de seguridad mientras espera"]},
  {q:"Si entra a una tienda y el vendedor lo persigue...", opts:["Le dice 'solo estoy mirando, gracias' y se va","Sale huyendo de la tienda por incomodidad","Le saca conversación y termina comprando algo","Se pone a hacerle preguntas difíciles para que se vaya"]},
  {q:"¿Cómo es su comportamiento en los juegos mecánicos del parque de diversiones?", opts:["Sube a los más extremos y pide más","Se marea en los carritos chocones","Solo acompaña para sostener las maletas de todos","Sube a la rueda de Chicago y grita de miedo"]},
  {q:"Si le dan una prueba sorpresa de matemáticas básicas ahora mismo...", opts:["Saca 10/10, es una calculadora humana","Usa los dedos por debajo de la mesa disimulando","Se ríe nervioso y dice que es de 'letras'","Entra en pánico y se olvida hasta de sumar"]},
  {q:"Cuando alguien le cuenta un chiste malísimo...", opts:["Se ríe por pura lástima","Le dice 'qué chiste tan malo' directo a la cara","Se le queda mirando en silencio incómodo","Hace un ruido como 'jeje' y cambia de tema rápido"]},
  {q:"En una cena romántica...", opts:["Pide el plato más caro sin miedo","Pide algo barato para no gastar","Le roba comida del plato a su pareja","Habla tanto que se le enfría la comida"]},
  {q:"¿Qué hace con los zapatos cuando llega de la calle?", opts:["Los limpia minuciosamente antes de entrar","Los deja tirados en la mitad de la sala","Los patea hacia el rincón más cercano","Los mete en el zapatero organizados por color"]},
  {q:"Si se va el agua en toda la ciudad...", opts:["Tenía canecas llenas 'por si acaso'","Entra en crisis porque no se bañó","Se baña con pañitos húmedos","Va a un hotel o a casa de la abuela"]},
  {q:"¿Qué opina del aguacate?", opts:["Se lo come a cucharadas, es oro verde","Solo en guacamole o en ensalada","Lo odia con todo su ser","Lo tolera pero no lo compra voluntariamente"]},
  {q:"Cuando tiene que madrugar a hacer deporte...", opts:["Se levanta emocionado y hace 10 km","Se queda dormido con ropa deportiva puesta","Apaga la alarma y dice 'mañana sí voy'","Se levanta pero odia el mundo durante todo el entreno"]},
  {q:"Si en el cine alguien no deja de hablar...", opts:["Le dice '¡Shhhh!' súper fuerte","Lo mira mal en la oscuridad esperando que sienta la mirada","Le tira una crispeta/palomita disimuladamente","Llama al acomodador del cine en modo 'Karen'"]},
  {q:"¿Qué hace con la ropa limpia después de lavarla?", opts:["La dobla y guarda el mismo día","La deja en una silla/cama por una semana","La saca de la canasta a medida que la necesita","Obliga a alguien más a doblarla"]},
  {q:"Si le sale un anuncio de 15 segundos que no se puede saltar...", opts:["Silencia el video o voltea la mirada con odio","Se queda viéndolo hipnotizado","Se queja en voz alta de la publicidad","Cierra la página y ya no ve el video"]},
  {q:"En el gimnasio...", opts:["Hace ruido y tira las pesas para llamar la atención","Va con audífonos, entrena y se va sin hablar","Se la pasa tomándose fotos en el espejo","Usa una máquina y se queda chateando 20 minutos"]},
  {q:"Cuando ve un documental de animales...", opts:["Llora si el león se come a la cebra","Le echa porras al león porque es el ciclo de la vida","Se aburre y cambia a una película de acción","Lo usa de ruido de fondo para dormirse rico"]},
  {q:"Si le dicen que no hay wifi...", opts:["Se desespera y siente que volvió a la edad de piedra","Comparte datos de su celular para sobrevivir","Saca un libro o se pone a pensar en paz","Se la pasa buscando redes gratis por la ventana"]},
  {q:"¿Cómo destapa un regalo envuelto en papel?", opts:["Rompe el papel como un animal salvaje","Quita la cinta con cuidado para no dañar el papel","Le pide a alguien que se lo abra","Lo sacude primero a ver qué suena antes de abrir"]},
  {q:"Si ve una película de terror y luego tiene que ir al baño en la noche...", opts:["Va normal, no cree en fantasmas","Prende todas las luces de la casa","Aguanta hasta que amanezca por el miedo","Va corriendo a máxima velocidad de ida y de vuelta"]},
  {q:"Cuando alguien le cede el paso conduciendo...", opts:["Levanta la mano en señal de agradecimiento sincero","Toca el pito suavemente 'pip pip'","Acelera sin mirar ni dar las gracias","Finge que no lo vio para no saludar"]},
  {q:"Si alguien le presta un libro...", opts:["Lo lee en 3 días y lo devuelve impecable","Lo guarda 2 años y luego finge que lo perdió","Se le olvida de quién es y lo mete en su biblioteca","Le dobla las hojas, raya y ensucia"]},
  {q:"¿Qué hace cuando la impresora se atasca o falla?", opts:["La apaga, la prende y le da unos golpecitos","Busca el manual técnico y desarma el rodillo","Grita frustrado/a porque siempre falla cuando hay afán","La ignora y va a imprimir a un café internet"]},
  {q:"Cuando se sube a un taxi/Uber y el conductor quiere hablar de política...", opts:["Le sigue la corriente para evitar problemas","Inicia un debate acalorado de una hora","Le dice 'qué pena, voy mareado'","Se pone audífonos y mira por la ventana"]},
  {q:"Si pide un helado de dos bolas...", opts:["Elige los sabores más raros de la tienda","Se va por lo seguro: vainilla y chocolate","Pide uno ácido y uno cremoso","Le pide probar 5 sabores a la vendedora antes de decidir"]},
  {q:"En un grupo de trabajo/estudio...", opts:["Es el líder que organiza todo y regaña","Es el que no hace nada pero pone para las impresiones","Es el que hace todo el trabajo solo por desconfiado","Es el que decora la diapositiva final"]},
  {q:"¿Cómo usa el jabón en barra cuando queda un pedacito minúsculo?", opts:["Lo pega al jabón nuevo con agua","Lo usa hasta que desaparece en la nada","Lo bota y saca uno nuevo sin asco","Lo guarda para lavar ropa a mano en el lavadero"]},
  {q:"Si ve a una persona con la cremallera del pantalón abajo...", opts:["Le avisa súper discretamente para que no pase pena","Se ríe con sus amigos y no le dice nada","Le grita en frente de todos '¡la puerta está abierta!'","Mira para otro lado fingiendo demencia"]},
  {q:"Cuando le sirven un plato enorme de comida y ya está lleno...", opts:["Se lo termina por puro respeto a la comida","Pide una cajita para llevar el resto a casa","Lo esconde debajo de una lechuga o servilleta","Obliga a los demás en la mesa a que se lo coman"]},
  {q:"Si se encuentra un insecto en su cuarto en la noche...", opts:["Lo saca en un vasito por la ventana sin hacerle daño","Le tira un zapato desde 3 metros de distancia","Grita y llama a otra persona para que lo mate","Duerme en el sofá, ese cuarto ya no le pertenece"]},
  {q:"En las reuniones virtuales (Zoom/Teams)...", opts:["Tiene la cámara prendida y está súper atento/a","Cámara apagada y viendo series en otra pantalla","Se le olvida el micrófono prendido y lo escuchan masticar","Habla 5 minutos estando en mute"]},
  {q:"¿Qué hace si se le olvida la toalla al entrar a la ducha?", opts:["Grita para que alguien se la lleve","Sale empapado/a dejando un charco por la casa","Se seca con la camiseta sucia que dejó ahí","Se sacude como perro y espera a secarse con el aire"]},
  {q:"Cuando va a un buffet de matrimonio/fiesta...", opts:["Se sirve de todo un poquito haciendo una torre","Solo come lo que reconoce seguro (carnita y papa)","Repite plato 3 veces sin pena","Critica la comida y dice que la de su mamá es mejor"]},
  {q:"Si ve a alguien tropezarse feo en la calle...", opts:["Corre a ayudarlo súper preocupado/a","Se tapa la boca para que no vean que se está riendo","Finge que no vio nada por respeto","Pregunta si el piso está bien"]}
];

const DB_ROMPEHIELO = [
  {cat:"Divertidas", q:"¿Cuál es el apodo más ridículo que has tenido?"}, {cat:"Divertidas", q:"¿Cuál es el video más vergonzoso que has visto en YouTube?"}, {cat:"Divertidas", q:"¿Alguna vez fingiste una enfermedad para faltar a clase o trabajo?"}, {cat:"Divertidas", q:"¿Cuál es tu baile más prohibido?"}, {cat:"Divertidas", q:"¿Qué es lo más raro que has comido por apuesta?"}, {cat:"Divertidas", q:"¿Alguna vez te quedaste atrapado en un lugar donde no debías estar?"}, {cat:"Divertidas", q:"¿Cuál es tu placer culposo en música?"}, {cat:"Divertidas", q:"¿Alguna vez le hablaste a un extraño creyendo que era un amigo?"}, {cat:"Divertidas", q:"¿Cuál es la peor compra que has hecho en tu vida?"}, {cat:"Divertidas", q:"Si fueras un meme, ¿cuál serías y por qué?"}, {cat:"Divertidas", q:"¿Alguna vez intentaste un truco de magia y salió terrible?"}, {cat:"Divertidas", q:"¿Cuál es la mentira más tonta que dijiste y te creyeron?"}, {cat:"Divertidas", q:"¿Qué es lo más extraño que has guardado en tu cartera o bolsillo?"}, {cat:"Divertidas", q:"¿Alguna vez te reíste en el peor momento posible (momento serio)?"}, {cat:"Divertidas", q:"¿Qué es lo más raro que has dicho estando medio dormido?"}, {cat:"Divertidas", q:"¿Alguna vez intentaste cocinar y terminaste pidiendo comida a domicilio?"}, {cat:"Divertidas", q:"¿Cuál ha sido tu peor corte de pelo?"}, {cat:"Divertidas", q:"¿Alguna vez te chocaste con una puerta de vidrio?"}, {cat:"Divertidas", q:"¿Cuál fue el peor mensaje que mandaste a la persona equivocada?"}, {cat:"Divertidas", q:"¿Cuál fue tu caída en público más memorable?"}, {cat:"Divertidas", q:"¿Cuál es tu canción de karaoke por excelencia?"}, {cat:"Divertidas", q:"¿Cuál es tu emoji más usado últimamente?"}, {cat:"Divertidas", q:"¿Cuál es tu app más adictiva (la que más abres)?"}, {cat:"Divertidas", q:"¿Cuál fue la travesura más inocente que hiciste de niño?"}, {cat:"Divertidas", q:"¿Qué broma te ha hecho reír más en tu vida?"}, {cat:"Divertidas", q:"¿Cuál ha sido el momento que más vergüenza ajena te ha dado y hoy te causa risa?"}, {cat:"Divertidas", q:"¿Cuál fue tu peor excusa por llegar tarde?"}, {cat:"Divertidas", q:"¿Qué cosa inútil compraste por internet y te arrepientes?"}, {cat:"Divertidas", q:"¿Qué canción te cacharon cantando con demasiada pasión?"}, {cat:"Divertidas", q:"¿Qué imitación haces demasiado bien (persona, acento o sonido)?"}, {cat:"Divertidas", q:"¿Cuál fue el malentendido más gracioso por autocorrector?"}, {cat:"Divertidas", q:"¿Qué comida odias pero finges que te gusta para convivir?"}, {cat:"Divertidas", q:"Si tu vida fuera un título de YouTube hoy, ¿cómo se llamaría?"}, {cat:"Divertidas", q:"¿Qué sonido haces cuando te asustan de sorpresa?"}, {cat:"Divertidas", q:"¿Cuál es la superstición más rara que has seguido alguna vez?"}, {cat:"Divertidas", q:"¿Qué cosa muy extraña guardas en las notas de tu celular?"}, {cat:"Divertidas", q:"¿Cuál es tu truco más improvisado, pero juras que funciona?"}, {cat:"Divertidas", q:"¿Cuál ha sido tu peor “casi me muero de pena” en una reunión?"}, {cat:"Divertidas", q:"¿Qué reto tonto aceptaste solo por presión social?"}, {cat:"Divertidas", q:"Si fueras un personaje de una comedia de situación, ¿qué papel tendrías?"},
  {cat:"Curiosidades", q:"¿Cuál es el talento inútil que tienes?"}, {cat:"Curiosidades", q:"¿Qué objeto salvarías primero si tu casa se incendiara (después de personas/mascotas)?"}, {cat:"Curiosidades", q:"¿Cuál es tu costumbre más extraña al dormir?"}, {cat:"Curiosidades", q:"¿Qué es lo primero que haces al llegar a casa?"}, {cat:"Curiosidades", q:"¿Cuál es tu olor favorito?"}, {cat:"Curiosidades", q:"Si pudieras viajar en el tiempo, ¿a qué época irías?"}, {cat:"Curiosidades", q:"¿Cuál es el sueño más loco que recuerdas?"}, {cat:"Curiosidades", q:"¿Cuál es tu comida rápida favorita?"}, {cat:"Curiosidades", q:"¿Qué es lo más aventurero que has hecho?"}, {cat:"Curiosidades", q:"¿Qué habilidad te gustaría aprender este año?"}, {cat:"Curiosidades", q:"¿Cuál es el sitio web que más visitas?"}, {cat:"Curiosidades", q:"Si pudieras vivir dentro de una película, ¿cuál elegirías?"}, {cat:"Curiosidades", q:"¿Cuál es el sonido que más te molesta?"}, {cat:"Curiosidades", q:"Si pudieras tener un superpoder inútil, ¿cuál sería?"}, {cat:"Curiosidades", q:"¿Cuál es tu palabra favorita en otro idioma?"}, {cat:"Curiosidades", q:"¿Qué es lo que más te gusta coleccionar (o te gustaría coleccionar)?"}, {cat:"Curiosidades", q:"¿Cuál sería tu mañana perfecta (sin prisas)?"}, {cat:"Curiosidades", q:"¿Qué comida podrías comer por el resto de tu vida sin cansarte?"}, {cat:"Curiosidades", q:"¿Qué ciudad o lugar te sorprendió más cuando lo visitaste?"}, {cat:"Curiosidades", q:"¿Qué habilidad ya tienes y no la valoras lo suficiente?"}, {cat:"Curiosidades", q:"¿Qué te hace sentir “en casa” al instante?"}, {cat:"Curiosidades", q:"¿De qué tema podrías hablar por horas?"}, {cat:"Curiosidades", q:"¿Cuál es esa serie o programa que siempre vuelves a ver?"}, {cat:"Curiosidades", q:"¿Qué te gusta comer a medianoche?"}, {cat:"Curiosidades", q:"¿Qué app te gustaría que existiera?"}, {cat:"Curiosidades", q:"¿Qué hábito te gustaría robarle a alguien (de los buenos)?"}, {cat:"Curiosidades", q:"Si fueras un objeto, ¿cuál serías?"}, {cat:"Curiosidades", q:"Si pudieras tener una mascota exótica, ¿cuál elegirías?"}, {cat:"Curiosidades", q:"¿Cuál es tu lugar feliz en el mundo (real)?"}, {cat:"Curiosidades", q:"¿Qué olor te recuerda más a tu infancia?"}, {cat:"Curiosidades", q:"¿Cuál es tu placer culposo entre las series o los programas de telerrealidad?"}, {cat:"Curiosidades", q:"¿Qué tipo de clima te pone de buen humor?"}, {cat:"Curiosidades", q:"¿Qué canción te mejora el ánimo sí o sí?"}, {cat:"Curiosidades", q:"¿Qué miedo irracional tienes (aunque sepas que no tiene sentido)?"}, {cat:"Curiosidades", q:"¿Qué aprendizaje te emociona compartir con otros?"},
  {cat:"Dilemas", q:"¿Preferirías ser rico y aburrido o pobre y divertido?"}, {cat:"Dilemas", q:"¿Preferirías viajar al pasado o al futuro?"}, {cat:"Dilemas", q:"¿Preferirías no usar redes sociales nunca más o no ver películas nunca más?"}, {cat:"Dilemas", q:"¿Preferirías poder hablar con animales o hablar todos los idiomas?"}, {cat:"Dilemas", q:"¿Preferirías siempre decir lo que piensas o nunca poder hablar?"}, {cat:"Dilemas", q:"¿Preferirías ser famoso por algo tonto o desconocido por algo increíble?"}, {cat:"Dilemas", q:"¿Preferirías un botón que hace que todo sea gratis o un botón que arregla cualquier cosa rota?"}, {cat:"Dilemas", q:"¿Preferirías vivir en la playa o en una cabaña en la montaña?"}, {cat:"Dilemas", q:"¿Preferirías un robot que haga todo por ti o un chef personal?"}, {cat:"Dilemas", q:"¿Preferirías una cena con tu ídolo o un viaje gratis a cualquier lugar?"}, {cat:"Dilemas", q:"¿Preferirías tener siempre frío o siempre calor?"}, {cat:"Dilemas", q:"¿Preferirías ser un genio desconocido o una celebridad ignorante?"}, {cat:"Dilemas", q:"¿Preferirías viajar solo o con 10 personas?"}, {cat:"Dilemas", q:"¿Preferirías trabajar 12 horas al día y tener fines de semana libres o 4 horas al día sin fines de semana?"}, {cat:"Dilemas", q:"¿Preferirías vivir sin música o vivir sin televisión?"}, {cat:"Dilemas", q:"¿Preferirías verano eterno o invierno eterno?"}, {cat:"Dilemas", q:"¿Preferirías teletransportarte 3 veces al día o volar 10 minutos al día?"}, {cat:"Dilemas", q:"¿Preferirías saber la verdad de todo o olvidar lo malo de inmediato?"}, {cat:"Dilemas", q:"¿Preferirías ser el más divertido del grupo o el más inteligente?"}, {cat:"Dilemas", q:"¿Preferirías poder pausar el tiempo o retroceder 10 segundos cuando quieras?"}, {cat:"Dilemas", q:"¿Preferirías ganar la lotería hoy o tener el sueldo duplicado toda la vida?"}, {cat:"Dilemas", q:"¿Preferirías no sentir vergüenza nunca o no sentir miedo nunca?"}, {cat:"Dilemas", q:"¿Preferirías hablar perfecto en público o escribir perfecto siempre?"}, {cat:"Dilemas", q:"¿Preferirías memoria fotográfica o dormir 2 horas y descansar igual?"}, {cat:"Dilemas", q:"¿Preferirías ser ultra ordenado o ultra creativo?"}, {cat:"Dilemas", q:"¿Preferirías no comer dulce nunca más o no comer salado nunca más?"}, {cat:"Dilemas", q:"¿Preferirías dejar WhatsApp un año o dejar Instagram un año?"}, {cat:"Dilemas", q:"¿Preferirías leer mentes o ser invisible?"}, {cat:"Dilemas", q:"¿Preferirías vivir en una ciudad futurista o en un pueblo tranquilo?"}, {cat:"Dilemas", q:"¿Preferirías un mejor amigo para siempre o conocer gente nueva todo el tiempo?"}, {cat:"Dilemas", q:"¿Preferirías renunciar al café para siempre o renunciar al chocolate para siempre?"}, {cat:"Dilemas", q:"¿Preferirías tener un día extra libre a la semana o 2 horas extra libres al día?"}, {cat:"Dilemas", q:"¿Preferirías repetir un día feliz o borrar un día triste?"}, {cat:"Dilemas", q:"¿Preferirías ser famoso en internet o ser famoso en tu ciudad?"}, {cat:"Dilemas", q:"¿Preferirías no volver a limpiar nunca o no volver a cocinar nunca?"}, {cat:"Dilemas", q:"¿Preferirías comunicarte solo con memes o solo con audios?"}, {cat:"Dilemas", q:"¿Preferirías vivir sin aire acondicionado o vivir sin agua caliente?"}, {cat:"Dilemas", q:"¿Preferirías llegar 30 minutos temprano a todo o 10 minutos tarde a todo?"}, {cat:"Dilemas", q:"¿Preferirías tener suerte con el dinero o suerte con tus proyectos?"}, {cat:"Dilemas", q:"¿Preferirías aprender cualquier idioma en 1 semana o cualquier instrumento en 1 semana?"}, {cat:"Dilemas", q:"¿Preferirías cambiar tu pasado una sola vez o ver tu futuro una sola vez?"}, {cat:"Dilemas", q:"¿Preferirías batería al 100% siempre o wifi perfecto siempre?"}, {cat:"Dilemas", q:"¿Preferirías comer sin engordar o dormir sin despertador y siempre descansar?"}, {cat:"Dilemas", q:"¿Preferirías vivir sin celular o vivir sin computadora?"}, {cat:"Dilemas", q:"¿Preferirías saber cuándo llegará tu próxima gran oportunidad o saber cuándo será tu descanso perfecto?"},
  {cat:"Vida y amigos", q:"¿Qué fue lo primero que pensaste cuando conociste a la persona a tu derecha?"}, {cat:"Vida y amigos", q:"¿Qué es lo que más valoras de nuestra amistad?"}, {cat:"Vida y amigos", q:"¿Qué es lo que más te hace reír del grupo?"}, {cat:"Vida y amigos", q:"¿Cuál es tu recuerdo favorito con nosotros?"}, {cat:"Vida y amigos", q:"¿Qué actividad deberíamos hacer como grupo que nunca hemos hecho?"}, {cat:"Vida y amigos", q:"¿Cuál es la palabra que mejor nos define como grupo?"}, {cat:"Vida y amigos", q:"¿Qué te gusta más de la personalidad de alguien del grupo (sin decir quién)?"}, {cat:"Vida y amigos", q:"¿Alguna vez tuvimos un malentendido que hoy te da risa?"}, {cat:"Vida y amigos", q:"¿Cuál es el mejor consejo que te ha dado alguien del grupo?"}, {cat:"Vida y amigos", q:"¿Qué es lo más loco que hemos hecho juntos?"}, {cat:"Vida y amigos", q:"¿Quién del grupo es más probable que te salve en un apocalipsis zombi?"}, {cat:"Vida y amigos", q:"¿Quién del grupo es más probable que pierda las llaves del auto?"}, {cat:"Vida y amigos", q:"¿Qué parte de la personalidad de un amigo te gustaría tener?"}, {cat:"Vida y amigos", q:"¿Quién del grupo es el más organizado?"}, {cat:"Vida y amigos", q:"¿Quién del grupo es el más despistado?"}, {cat:"Vida y amigos", q:"¿Quién sería el mejor presidente del grupo (por qué)?"}, {cat:"Vida y amigos", q:"¿Qué regalo le harías a todos los del grupo si pudieras?"}, {cat:"Vida y amigos", q:"¿Quién del grupo es el más puntual?"}, {cat:"Vida y amigos", q:"¿Quién sería el mejor planeando un viaje para todos?"}, {cat:"Vida y amigos", q:"¿Quién se ríe más fuerte (o más contagioso)?"}, {cat:"Vida y amigos", q:"¿Qué tradición deberíamos crear como grupo?"}, {cat:"Vida y amigos", q:"¿Qué canción crees que nos representa como grupo?"}, {cat:"Vida y amigos", q:"¿Qué momento del grupo te hizo sentir más apoyado?"}, {cat:"Vida y amigos", q:"¿Qué comida sí o sí deberíamos compartir en una reunión?"}, {cat:"Vida y amigos", q:"Si el grupo tuviera un apodo oficial, ¿cuál sería?"}, {cat:"Vida y amigos", q:"¿Quién sería el mejor compañero para un reality show?"}, {cat:"Vida y amigos", q:"¿Qué cosa podríamos mejorar como grupo para estar más unidos?"}, {cat:"Vida y amigos", q:"Si pudieras asignar un superpoder a cada uno, ¿cuál le darías a alguien del grupo?"}, {cat:"Vida y amigos", q:"¿Quién es más probable que inicie un emprendimiento exitoso?"}, {cat:"Vida y amigos", q:"Si hiciéramos un viaje todos, ¿a dónde iríamos y por qué?"},
  {cat:"Aleatorias", q:"¿Cuál es el animal que más se parece a ti?"}, {cat:"Aleatorias", q:"Si tuvieras 24 horas libres sin responsabilidades, ¿qué harías primero?"}, {cat:"Aleatorias", q:"¿Cuál es tu palabra favorita y por qué?"}, {cat:"Aleatorias", q:"Si pudieras cambiar una ley del país, ¿cuál cambiarías?"}, {cat:"Aleatorias", q:"¿Cuál es el programa de TV que más has repetido?"}, {cat:"Aleatorias", q:"¿Prefieres café o té?"}, {cat:"Aleatorias", q:"¿Cuál es tu estación del año favorita?"}, {cat:"Aleatorias", q:"¿Qué haces para relajarte cuando estás estresado?"}, {cat:"Aleatorias", q:"¿Cuál es tu videojuego favorito de la infancia?"}, {cat:"Aleatorias", q:"¿Qué es lo más extraño que has buscado en Google?"}, {cat:"Aleatorias", q:"¿Cuál es tu superhéroe favorito y por qué?"}, {cat:"Aleatorias", q:"¿Qué prefieres: mar o piscina?"}, {cat:"Aleatorias", q:"¿Qué tipo de música escuchas para hacer ejercicio?"}, {cat:"Aleatorias", q:"¿Cuál es el mejor postre que has probado?"}, {cat:"Aleatorias", q:"¿Qué país te gustaría visitar y qué harías ahí primero?"}, {cat:"Aleatorias", q:"¿Qué libro crees que todos deberían leer al menos una vez?"}, {cat:"Aleatorias", q:"¿Qué es lo que más te gusta de tu ciudad?"}, {cat:"Aleatorias", q:"¿Qué pasatiempo te gustaría retomar o empezar?"}, {cat:"Aleatorias", q:"¿Qué comida pides casi siempre cuando comes fuera?"}, {cat:"Aleatorias", q:"¿Qué objeto siempre llevas contigo (sí o sí)?"}, {cat:"Aleatorias", q:"¿Qué plato te gustaría aprender a cocinar a la perfección?"}, {cat:"Aleatorias", q:"¿Qué canción pondrías para un viaje en carretera?"}, {cat:"Aleatorias", q:"¿Cuál es el mejor consejo que te has dado a ti mismo?"}, {cat:"Aleatorias", q:"¿Qué película podrías ver mil veces sin cansarte?"}, {cat:"Aleatorias", q:"Si tuvieras un botón en tu casa, ¿qué haría ese botón?"},
  {cat:"Profundas", q:"¿Qué te mantiene despierto/a por la noche?"}, {cat:"Profundas", q:"¿Qué es la felicidad para ti?"}, {cat:"Profundas", q:"¿Cuál es un miedo que has superado?"}, {cat:"Profundas", q:"¿Qué te hace sentir orgulloso/a de ti?"}, {cat:"Profundas", q:"¿Qué es algo que cambiarías de tu rutina diaria?"}, {cat:"Profundas", q:"¿Qué es algo que siempre has querido decir, pero no te has atrevido?"}, {cat:"Profundas", q:"¿Qué lección de vida te enseñó tu familia?"}, {cat:"Profundas", q:"¿Qué esperas lograr en los próximos 5 años?"}, {cat:"Profundas", q:"¿Qué te hace sentir más amado?"}, {cat:"Profundas", q:"¿Qué te hace sentir vivo/a?"}, {cat:"Profundas", q:"¿Qué es algo que aprendiste tarde en la vida?"}, {cat:"Profundas", q:"¿Qué es lo que más te motiva a levantarte cada día?"}, {cat:"Profundas", q:"¿Qué te hace confiar en alguien?"}, {cat:"Profundas", q:"¿Qué valor personal no negocias por nada?"}, {cat:"Profundas", q:"¿Qué te gustaría perdonarte a ti mismo?"}, {cat:"Profundas", q:"¿Qué hábito te gustaría construir de aquí a un año?"}, {cat:"Profundas", q:"¿En qué momento reciente te sentiste valiente?"}, {cat:"Profundas", q:"¿Qué te gustaría que la gente recordara de ti?"}, {cat:"Profundas", q:"¿Qué te da paz cuando todo va demasiado rápido?"}, {cat:"Profundas", q:"¿Qué conversación pendiente te gustaría tener algún día?"}, {cat:"Profundas", q:"¿Qué cosa te gustaría agradecer más seguido?"}, {cat:"Profundas", q:"¿Cuál fue un cambio que te hizo crecer mucho?"}, {cat:"Profundas", q:"¿Qué significa el éxito para ti hoy?"}, {cat:"Profundas", q:"¿Qué pequeño logro estás celebrando últimamente?"}, {cat:"Profundas", q:"¿Qué mensaje le darías al mundo si todos te escucharan?"},
  {cat:"Divertidas", q:"¿Qué es lo más inútil en lo que eres un experto absoluto?"},
  {cat:"Divertidas", q:"¿Cuál es la peor película que has visto pero que te encanta en secreto?"},
  {cat:"Divertidas", q:"¿Qué moda de cuando eras adolescente te da más pena hoy?"},
  {cat:"Divertidas", q:"¿Cuál es el chisme más absurdo que has escuchado sobre ti mismo?"},
  {cat:"Divertidas", q:"¿Qué es lo más tonto por lo que has llorado?"},
  {cat:"Divertidas", q:"¿Alguna vez te has reído tanto que escupiste lo que estabas bebiendo?"},
  {cat:"Divertidas", q:"¿Qué apodo te ponían en el colegio y por qué?"},
  {cat:"Divertidas", q:"¿Cuál es el mensaje de texto más raro que has recibido de un número desconocido?"},
  {cat:"Divertidas", q:"¿Qué harías si un pájaro te ensucia justo antes de una cita importante?"},
  {cat:"Divertidas", q:"¿Cuál es la excusa más creativa (y falsa) que has dado para cancelar un plan?"},
  {cat:"Divertidas", q:"¿Qué objeto inanimado de tu casa crees que te odia? (Ej. la impresora, el wifi)."},
  {cat:"Divertidas", q:"¿Qué es lo más raro que has hecho estando completamente solo en casa?"},
  {cat:"Divertidas", q:"Si pudieras borrar una palabra del diccionario porque la odias, ¿cuál sería?"},
  {cat:"Divertidas", q:"¿Cuál es la peor combinación de ropa que has usado en público con orgullo?"},
  {cat:"Divertidas", q:"¿Alguna vez saludaste eufóricamente a alguien en la calle y no era quien pensabas?"},
  {cat:"Divertidas", q:"¿Qué harías si fueras invisible por una hora pero solo pudieras estar en un supermercado?"},
  {cat:"Divertidas", q:"¿Cuál fue el último video o meme que te hizo llorar de risa?"},
  {cat:"Divertidas", q:"¿Qué sonido de animal imitas a la perfección?"},


  {cat:"Curiosidades", q:"Si fueras un sabor de helado, ¿cuál serías y por qué?"},
  {cat:"Curiosidades", q:"¿Qué teoría conspirativa crees que podría ser 100% real?"},
  {cat:"Curiosidades", q:"¿Cuál es la combinación de comida más extraña que amas y los demás odian?"},
  {cat:"Curiosidades", q:"Si tuvieras que usar una sola marca de ropa de por vida, ¿cuál sería?"},
  {cat:"Curiosidades", q:"¿Cuál es tu documental o tema de Wikipedia favorito para perder el tiempo?"},
  {cat:"Curiosidades", q:"Si pudieras dominar un instrumento musical mágicamente hoy, ¿cuál elegirías?"},
  {cat:"Curiosidades", q:"¿Qué trabajo común crees que harías terriblemente mal?"},
  {cat:"Curiosidades", q:"¿Cuál es el dato inútil o curioso que siempre le cuentas a la gente?"},
  {cat:"Curiosidades", q:"¿Qué costumbre de otros países te gustaría que tuviéramos aquí?"},
  {cat:"Curiosidades", q:"Si pudieras tener cualquier animal mitológico o extinto como mascota, ¿cuál sería?"},
  {cat:"Curiosidades", q:"¿Qué nombre te pondrías si tuvieras que cambiar el tuyo mañana por ley?"},
  {cat:"Curiosidades", q:"¿Cuál es el último artículo, podcast o libro que realmente te atrapó?"},
  {cat:"Curiosidades", q:"Si pudieras vivir en la escenografía de cualquier serie de televisión, ¿cuál sería?"},
  {cat:"Curiosidades", q:"¿Qué talento crees que tiene la mayoría de la gente menos tú? (Ej. chiflar duro)."},
  {cat:"Curiosidades", q:"¿Cuál es la regla no escrita de la sociedad más importante para ti?"},
  {cat:"Curiosidades", q:"¿Qué cosa te parece súper sobrevalorada por todo el mundo?"},
  {cat:"Curiosidades", q:"Si pudieras respirar bajo el agua o sobrevivir en el espacio, ¿qué eliges?"},


  {cat:"Dilemas", q:"¿Preferirías tener dedos de queso o pelo de espagueti?"},
  {cat:"Dilemas", q:"¿Preferirías llegar siempre 1 hora antes a todo o 1 hora tarde a todo?"},
  {cat:"Dilemas", q:"¿Preferirías saber todos los idiomas del mundo o saber tocar todos los instrumentos musicales?"},
  {cat:"Dilemas", q:"¿Preferirías pelear contra un pato del tamaño de un caballo o contra 100 caballos del tamaño de un pato?"},
  {cat:"Dilemas", q:"¿Preferirías tener que cantar todo lo que dices o bailar cada vez que caminas?"},
  {cat:"Dilemas", q:"¿Preferirías no volver a usar internet o no volver a salir de tu ciudad?"},
  {cat:"Dilemas", q:"¿Preferirías que todo lo que comas sea demasiado picante o demasiado dulce?"},
  {cat:"Dilemas", q:"¿Preferirías tener wifi súper lento siempre o tener el celular al 1% de batería siempre?"},
  {cat:"Dilemas", q:"¿Preferirías poder controlar el clima o poder controlar el tráfico de la ciudad?"},
  {cat:"Dilemas", q:"¿Preferirías saber todos los secretos del universo o tener 1 billón de dólares en el banco?"},
  {cat:"Dilemas", q:"¿Preferirías que te lea la mente tu mamá o tu jefe?"},
  {cat:"Dilemas", q:"¿Preferirías vivir 10 años en el futuro o 100 años en el pasado?"},
  {cat:"Dilemas", q:"¿Preferirías comer pizza todos los días o no volver a comer pizza nunca más en la vida?"},
  {cat:"Dilemas", q:"¿Preferirías no volver a bañarte en un mes o no lavarte los dientes en un mes?"},
  {cat:"Dilemas", q:"¿Preferirías tener siempre una piedra pequeña en el zapato o una pestaña en el ojo?"},
  {cat:"Dilemas", q:"¿Preferirías usar siempre ropa de invierno en pleno verano o ropa de verano en pleno invierno?"},
  {cat:"Dilemas", q:"¿Preferirías hablar todos los idiomas pero no poder leer, o leer todos los idiomas pero no poder hablar?"},


  {cat:"Vida y amigos", q:"¿Qué es lo que más te sorprende de cómo has cambiado en los últimos cinco años?"},
  {cat:"Vida y amigos", q:"¿Quién de los presentes sobreviviría más tiempo en una isla desierta y por qué?"},
  {cat:"Vida y amigos", q:"¿Quién de nosotros es más probable que termine en la cárcel por un error tonto?"},
  {cat:"Vida y amigos", q:"¿Qué amigo del grupo te gustaría que fuera tu abogado si tuvieras problemas legales?"},
  {cat:"Vida y amigos", q:"¿Quién del grupo crees que daría el mejor y más emotivo discurso en una boda?"},
  {cat:"Vida y amigos", q:"¿Qué es lo que siempre olvidas empacar cuando sales de viaje con amigos?"},
  {cat:"Vida y amigos", q:"¿Cuál ha sido la mejor fiesta o salida no planeada que hemos tenido?"},
  {cat:"Vida y amigos", q:"Si tuviéramos una banda musical, ¿qué instrumento o rol tomaría cada quien?"},
  {cat:"Vida y amigos", q:"¿Quién de nosotros es más probable que se vuelva millonario de la nada con una idea loca?"},
  {cat:"Vida y amigos", q:"¿Qué es lo más lindo o significativo que un amigo ha hecho por ti?"},
  {cat:"Vida y amigos", q:"¿Qué característica o rasgo de un amigo siempre te hace sonreír?"},
  {cat:"Vida y amigos", q:"¿Quién es el más probable que gane un reality show de supervivencia extrema?"},
  {cat:"Vida y amigos", q:"¿Cuál crees que es el 'superpoder' secreto del grupo cuando estamos todos juntos?"},
  {cat:"Vida y amigos", q:"¿Quién de nosotros es el que da los peores pero más graciosos consejos amorosos?"},
  {cat:"Vida y amigos", q:"¿A qué amigo llamarías a las 3 AM si tienes una emergencia real para esconder un 'problema'?"},
  {cat:"Vida y amigos", q:"¿Qué aventura o viaje épico deberíamos planear en serio para el próximo año?"},
  {cat:"Vida y amigos", q:"¿Quién es el más dramático o consentido del grupo cuando le da una gripa?"},


  {cat:"Aleatorias", q:"¿Cuál es la palabra que siempre escribes mal por más que intentes?"},
  {cat:"Aleatorias", q:"Si pudieras crear una festividad nueva en el calendario, ¿de qué trataría?"},
  {cat:"Aleatorias", q:"¿Cuál es el mejor olor del mundo que no tenga nada que ver con perfumes o comida?"},
  {cat:"Aleatorias", q:"¿Qué película o programa de tu infancia te da un poco de miedo ahora que eres adulto?"},
  {cat:"Aleatorias", q:"¿Cuál es el emoji que menos entiendes pero ves que la gente usa un montón?"},
  {cat:"Aleatorias", q:"Si tuvieras que dar una clase magistral sobre un tema por 1 hora sin prepararte, ¿cuál sería?"},
  {cat:"Aleatorias", q:"¿Qué harías si te despiertas mañana y descubres que eres el único humano en la Tierra?"},
  {cat:"Aleatorias", q:"¿Cuál es la combinación de colores que menos soportas ver junta?"},
  {cat:"Aleatorias", q:"¿Qué objeto de tu casa crees que tiene la peor vida de todos? (Ej. el tapete de la entrada)."},
  {cat:"Aleatorias", q:"Si pudieras cenar con cualquier personaje histórico, ¿quién sería y qué comerían?"},
  {cat:"Aleatorias", q:"¿Cuál es la canción que te sabes completita de memoria pero te da pena admitirlo?"},
  {cat:"Aleatorias", q:"¿Qué tema te parece fascinante pero a la mayoría de la gente le parece súper aburrido?"},
  {cat:"Aleatorias", q:"¿Cuál es tu técnica infalible para salirte de una conversación incómoda en una fiesta?"},
  {cat:"Aleatorias", q:"Si fueras un fantasma por un día, ¿a quién asustarías primero y cómo?"},
  {cat:"Aleatorias", q:"¿Qué nombre de persona nunca le pondrías a un hijo por culpa de alguien que conoces?"},
  {cat:"Aleatorias", q:"Si tuvieras que competir en los Juegos Olímpicos, ¿en qué deporte inventado por ti ganarías el oro?"},


  {cat:"Profundas", q:"¿Qué crees que es lo que la gente más malinterpreta sobre tu forma de ser?"},
  {cat:"Profundas", q:"¿Cuál es la decisión más difícil que has tomado y que terminó siendo la mejor de tu vida?"},
  {cat:"Profundas", q:"¿Qué consejo clave le darías a tu 'yo' de hace 10 años?"},
  {cat:"Profundas", q:"¿Cuál es el fracaso o error del que más has aprendido hasta ahora?"},
  {cat:"Profundas", q:"¿Qué es lo que más te cuesta perdonar en otra persona?"},
  {cat:"Profundas", q:"¿Cuándo fue la última vez que lloraste de pura felicidad y por qué?"},
  {cat:"Profundas", q:"¿Qué sueño u objetivo de la infancia has dejado ir porque cambiaste de perspectiva?"},
  {cat:"Profundas", q:"¿Qué es lo que más agradeces tener en este momento exacto de tu vida?"},
  {cat:"Profundas", q:"Si pudieras revivir intacto un solo día de tu vida, ¿cuál elegirías?"},
  {cat:"Profundas", q:"¿Qué es lo más valiente o arriesgado que has hecho por amor o por amistad?"},
  {cat:"Profundas", q:"¿Cuál crees que es el mayor sacrificio que has hecho por alguien más?"},
  {cat:"Profundas", q:"¿Qué cualidad admiras profundamente en los demás que sientes que te falta a ti?"},
  {cat:"Profundas", q:"¿Qué crees que es lo absolutamente innegociable en una relación de pareja?"},
  {cat:"Profundas", q:"¿Cuál es el recuerdo más bonito o puro que tienes con tus padres o abuelos?"},
  {cat:"Profundas", q:"Si hoy fuera tu último día en el mundo, ¿de qué te arrepentirías de no haber intentado?"}
];

const DB_IMPOSTOR = {
  "Naturaleza": [
    ["🍎","Manzana"],["🍌","Banano"],["🍓","Fresa"],["🍉","Sandía"],["🍇","Uva"],["🍍","Piña"],["🥭","Mango"],["🍊","Naranja"],["🍋","Limón"],["🍒","Cereza"],["🍑","Durazno"],["🥝","Kiwi"],["🥑","Aguacate"],["🍅","Tomate"],["🥕","Zanahoria"],["🥦","Brócoli"],["🌽","Maíz"],["🥔","Papa"],["🧅","Cebolla"],["🧄","Ajo"],["🥒","Pepino"],["🥬","Lechuga"],["🌶️","Ají"],["🍄","Champiñón"],["🥥","Coco"],["🍈","Melón"],["🍐","Pera"],["🍆","Berenjena"],["🎃","Calabaza"],["🥜","Maní"],
    ["🦁","León"],["🐯","Tigre"],["🐻","Oso"],["🐼","Panda"],["🐨","Koala"],["🦊","Zorro"],["🐺","Lobo"],["🐵","Mono"],["🦍","Gorila"],["🐘","Elefante"],["🦏","Rinoceronte"],["🦛","Hipopótamo"],["🦒","Jirafa"],["🦓","Cebra"],["🦌","Ciervo"],["🐗","Jabalí"],["🐪","Camello"],["🦙","Llama"],["🦘","Canguro"],["🐆","Leopardo"],["🐎","Caballo"],["🐖","Cerdo"],["🐄","Vaca"],["🐑","Oveja"],["🐐","Cabra"],["🐕","Perro"],["🐈","Gato"],["🐇","Conejo"],["🐭","Ratón"],["🦡","Tejón"],["🐿️","Ardilla"],["🦔","Erizo"],
    ["🦅","Águila"],["🦉","Búho"],["🦆","Pato"],["🐧","Pingüino"],["🐦","Pájaro"],["🐓","Gallo"],["🕊️","Paloma"],["🦩","Flamenco"],["🦈","Tiburón"],["🐬","Delfín"],["🐳","Ballena"],["🐙","Pulpo"],["🦑","Calamar"],["🦞","Langosta"],["🦀","Cangrejo"],["🐢","Tortuga"],["🐊","Cocodrilo"],["🐸","Rana"],["🐍","Serpiente"],["🦇","Murciélago"],["🦋","Mariposa"],["🐝","Abeja"],["🐞","Mariquita"],["🐜","Hormiga"],["🦟","Mosquito"],["🦂","Escorpión"],["🐚","Caracol"],
    ["☀️","Sol"],["☁️","Nube"],["🌧️","Lluvia"],["⛈️","Tormenta"],["🌩️","Rayo"],["❄️","Nieve"],["💨","Viento"],["🌪️","Tornado"],["🌈","Arcoíris"],["🌊","Ola"],["🔥","Fuego"],["🪵","Tronco"],["🌵","Cactus"],["🌲","Pino"],["🍁","Hoja"],["🍀","Trébol"],["🌹","Rosa"],["🌻","Girasol"],["🌱","Planta"]
  ],
  "Cosas": [
    ["⚽","Fútbol"],["🏀","Baloncesto"],["⚾","Béisbol"],["🥎","Sóftbol"],["🎾","Tenis"],["🏐","Voleibol"],["🏉","Rugby"],["🥏","Disco volador"],["🏒","Hockey"],["🥊","Boxeo"],["🥋","Karate"],["🎣","Pesca"],["🤿","Buceo"],["⛳","Golf"],["🎿","Esquí"],["🚴","Ciclismo"],["🧗","Escalada"],["🤸","Gimnasia"],["🎳","Bolos"],["🎯","Dardos"],["♟️","Ajedrez"],["💃","Baile"],["🏊","Natación"],
    ["🪑","Silla"],["🛋️","Sofá"],["🛏️","Cama"],["🚪","Puerta"],["🪟","Ventana"],["🍽️","Mesa"],["⏰","Reloj"],["💡","Bombillo"],["🕯️","Vela"],["🔑","Llave"],["🪞","Espejo"],["🧼","Jabón"],["🧹","Escoba"],["🪣","Balde"],["📦","Caja"],["🖼️","Cuadro"],["📚","Libro"],["🍽️","Plato"],["🍴","Tenedor"],["🥄","Cuchara"],["🔪","Cuchillo"],["🥛","Vaso"],["☕","Taza"],["🍳","Sartén"],["⏰","Alarma"],["🪮","Peineta"],
    ["🔔","Timbre"],
    ["🚗","Automóvil"],["🚕","Taxi"],["🚙","Camioneta"],["🚌","Autobús"],["🚓","Patrulla"],["🚑","Ambulancia"],["🚜","Tractor"],["🚲","Bicicleta"],["🛵","Scooter"],["🏍️","Motocicleta"],["🚂","Tren"],["🚇","Metro"],["✈️","Avión"],["🚁","Helicóptero"],["⛵","Velero"],["🛥️","Yate"],["🚢","Crucero"],["🛶","Canoa"],["🛸","OVNI"],["🛹","Patineta"],
    ["🍔","Hamburguesa"],["🍕","Pizza"],["🌮","Taco"],["🥪","Sándwich"],["🥗","Ensalada"],["🍝","Espagueti"],["🍣","Sushi"],["🥟","Empanada"],["🥞","Panqueque"],["🧇","Waffle"],["🧀","Queso"],["🍖","Costilla"],["🥩","Filete"],["🥓","Tocino"],["🍩","Dona"],["🍪","Galleta"],["🎂","Pastel"],["🍦","Helado"],["🍫","Chocolate"],["🍬","Dulce"],["🍯","Miel"],["🥛","Leche"],["☕","Café"],["🍵","Té"],["🥤","Gaseosa"],["🧃","Jugo"],
    ["🎸","Guitarra"],["🎻","Violín"],["🎹","Piano"],["🥁","Tambor"],["🎷","Saxofón"],["🎺","Trompeta"],["🪗","Acordeón"],["🪕","Banjo"],["🪈","Flauta"],["🪇","Maracas"],["🎶","Arpa"],["🔔","Campana"],["📣","Megáfono"],
    ["🏥","Hospital"],["🏫","Escuela"],["🏦","Banco"],["🏨","Hotel"],["🏪","Supermercado"],["🏭","Fábrica"],["🏰","Castillo"],["⛪","Iglesia"],["🏟️","Estadio"],["🏖️","Playa"],["🏕️","Campamento"],["🏔️","Montaña"],["🌋","Volcán"],["🏜️","Desierto"],["🏝️","Isla"],["🏞️","Parque"],["🗽","Monumento"],["🎪","Circo"],["🎢","Montaña rusa"],["🎬","Cine"],["⛲","Fuente"],["🏢","Edificio"],["🏘️","Barrio"],["⚓","Puerto"],["✈️","Aeropuerto"]
  ],
  "Humanidad": [
    ["👨‍⚕️","Médico"],["👨‍🎓","Estudiante"],["👨‍🏫","Profesor"],["👨‍⚖️","Juez"],["👨‍🌾","Agricultor"],["👨‍🍳","Chef"],["👨‍🔧","Mecánico"],["👨‍🏭","Obrero"],["👨‍💼","Oficinista"],["👨‍🔬","Científico"],["👨‍🎤","Cantante"],["👨‍🎨","Pintor"],["👨‍🚀","Astronauta"],["👨‍🚒","Bombero"],["👮","Policía"],["🕵️","Detective"],["💂","Guardia"],["👷","Constructor"],["🍽️","Mesero"],["💇","Peluquero"],["✈️","Piloto"],["🎨","Diseñador"],["⚖️","Abogado"],["📸","Fotógrafo"],["🦷","Dentista"],["🪚","Carpintero"],["🧱","Albañil"],["🧹","Conserje"],["🛟","Salvavidas"],["✍️","Escritor"],["🎙️","Locutor"],
    ["👕","Camiseta"],["👔","Camisa"],["👚","Blusa"],["👖","Pantalón"],["🩳","Pantaloneta"],["🧥","Abrigo"],["👗","Vestido"],["🧦","Medias"],["👟","Zapatillas"],["👠","Tacones"],["🥾","Botas"],["👑","Corona"],["👒","Sombrero"],["🧢","Gorra"],["🎒","Maleta"],["🕶️","Gafas"],["💍","Anillo"],["💼","Maletín"],["🪭","Abanico"],["🧣","Bufanda"],["🧤","Guantes"],["👔","Corbata"],["☂️","Sombrilla"],
    ["🔨","Martillo"],["🪓","Hacha"],["⛏️","Pico"],["🔩","Tornillo"],["⛓️","Cadena"],["🧲","Imán"],["🔫","Pistola"],["💣","Bomba"],["🧨","Dinamita"],["🪚","Serrucho"],["🔧","Llave inglesa"],["🪛","Destornillador"],["🪜","Escalera"],["🧰","Caja de herramientas"],["📐","Escuadra"],["📏","Regla"],["🪝","Gancho"],["🧪","Tubo"],
    ["💵","Billete"],["🪙","Moneda"],["💳","Tarjeta"],["💎","Diamante"],["💰","Bolsa"],["🐷","Alcancía"],["📉","Pérdida"],["📈","Ganancia"],["🧾","Recibo"],["📫","Buzón"],["🔒","Candado"],
    ["🔮","Bola"],["🪄","Varita"],["🛡️","Escudo"],["⚔️","Espada"],["🏺","Vasija"],["📿","Rosario"],["💈","Barbería"],["🧸","Peluche"],["🎉","Confeti"],["🎈","Globo"],["🎀","Moño"],
    ["🧠","Cerebro"],["🫀","Corazón"],["🫁","Pulmón"],["🦷","Diente"],["🦴","Hueso"],["👀","Ojo"],["👂","Oreja"],["👃","Nariz"],["👅","Lengua"],["👄","Boca"],["🩹","Curita"],["🩺","Estetoscopio"],["💊","Pastilla"],["💉","Jeringa"],["🌡️","Termómetro"],
    ["🌍","Planeta"],["🌙","Luna"],["🪐","Saturno"],["⭐","Estrella"],["☄️","Cometa"],
    ["✏️","Lápiz"],["✒️","Pluma"],["🖊️","Bolígrafo"],["🖍️","Crayón"],["🖌️","Pincel"],["📝","Nota"],["📁","Carpeta"],["📅","Calendario"],["📎","Clip"],["📌","Chincheta"],["✂️","Tijeras"],["📓","Cuaderno"]
  ]
};

const DB_YONUNCA = [
  "he llegado tarde por quedarme dormido.", "he enviado un audio y luego me he arrepentido.", "he borrado un mensaje para que no lo vieran.", "he dicho “ya voy” cuando ni me había alistado.", "he fingido que no vi un mensaje a propósito.", "me he reído en un momento que no debía.", "he usado una excusa creativa para zafarme de un plan.", "he revisado el perfil de alguien por curiosidad (sin interactuar).", "he perdido algo importante y lo encontré en un lugar obvio.", "he confundido a alguien en la calle y saludé con toda la confianza.", "he cantado con sentimiento en público sin darme cuenta.", "he buscado mi propio nombre en internet.", "he guardado una captura de pantalla «por si acaso».", "he intentado hacer una dieta y he durado menos de un día.", "he hecho un “día productivo” y terminé viendo videos.", "he comprado algo solo porque estaba en oferta.", "he usado un meme para responder algo serio.", "he tenido un día de suerte absurda.", "he tenido un día de mala suerte absurda.", "he usado una palabra en inglés para sonar más profesional.", "he dicho que “conozco” una canción y solo sé el coro.", "he fingido entender un tema para no preguntar.", "he entrado a una reunión sin saber de qué era.", "he olvidado el nombre de alguien justo después de conocerlo.", "he llamado a alguien por el nombre equivocado.", "he mandado un mensaje al chat equivocado.", "me he quedado sin batería en el peor momento.", "he usado la misma contraseña en más de una cuenta.", "he dejado algo para última hora y salió bien (de milagro).", "he dejado algo para última hora y salió mal (como era de esperar).", "he llorado con una película o serie que no era para tanto.", "he “aceptado” un plan y luego me dio pereza.", "he prometido empezar mañana y no empecé.", "he usado el modo avión para que no entraran mensajes.", "he dicho “cinco minutos más” más de tres veces seguidas.", "he comido algo que se me cayó (regla de los 5 segundos).", "he olvidado dónde estacioné.", "he perdido las llaves y me he estresado mucho.", "he tenido una conversación completa en mi cabeza antes de hablar.", "he pensado demasiado un mensaje antes de enviarlo.", "he buscado cómo hacer algo demasiado básico.", "he seguido un tutorial y terminó peor.", "he visto un video pensando «solo uno más» y terminé viendo veinte.", "he iniciado una serie y no la terminé jamás.", "he terminado una serie en un día.", "he cambiado de opinión a último momento.", "he aceptado un reto y me arrepentí a la mitad.", "he tenido un apodo que me da pena.", "he guardado una lista de reproducción para un estado de ánimo específico.", "he bailado a solas en mi cuarto con toda la actitud.", "he intentado seguir una tendencia y lo hice mal.", "he sentido un flechazo inesperado.", "he sentido celos sin motivo real.", "he dicho “no me importa” y sí me importaba.", "he fingido que recordaba a alguien.", "he dicho “ahorita” y fue en horas.", "he dicho “ya casi” y faltaba muchísimo.", "he dicho «voy en camino» sin haber salido de casa.", "he hecho una compra impulsiva nocturna.", "he pedido comida y luego me dio culpa.", "he comido por ansiedad/aburrimiento.", "he tenido un «día de adulto» y me he sentido muy responsable.", "he tenido un «día de caos» total.", "he roto algo y lo escondí.", "he perdido un control remoto por días.", "he usado Google Maps para ir a un lugar que conozco.", "he contestado “jajaja” sin reírme.", "he leído un mensaje desde la notificación sin abrir el chat.", "he puesto una alarma y la apagué sin acordarme.", "he olvidado una fecha importante.", "he confundido los días de la semana.", "he tenido una discusión conmigo mismo/a en la ducha.", "he ensayado una presentación hablando a solas.", "he grabado una nota de voz cinco veces antes de enviarla.", "he hecho una lista de pendientes y luego la he ignorado.", "he visto mi recibo y me sorprendí (para mal).", "he dicho “solo voy a ver” y terminé comprando.", "he perdido un paraguas el mismo día que lo compré.", "me he quemado con algo por impaciente.", "he usado lentes de sol para disimular el cansancio.", "he tenido un estilo que hoy me da risa.", "he querido cambiarme el nombre en redes por vergüenza.", "he subido una historia y la borré por inseguridad.", "he revisado si alguien vio mi historia demasiado rápido.", "he comparado precios por horas para ahorrar poquito.", "he comprado algo y luego lo he visto más barato.", "he guardado una caja “por si sirve” y nunca sirvió.", "he tenido una risa que no pude controlar.", "he dejado un mensaje en visto por accidente.", "he respondido tarde y dije «no me había llegado el mensaje».", "he tenido un malentendido por mensaje.", "he malinterpretado un mensaje por el tono.", "he usado stickers para evitar explicar.", "he inventado una palabra en broma y se quedó.", "he visto un tutorial de cocina y lo arruiné.", "he probado una receta viral y no me salió bien.", "he pensado que era viernes y no lo era.", "he estado en una videollamada con ropa cómoda, pero solo de la cintura para arriba.", "he hecho multitarea y terminé sin hacer nada.", "he dicho “hoy sí” y fue puro cuento.", "he tenido miedo de preguntar y luego resultó ser fácil.", "he hecho una promesa y no la he cumplido.", "me he sentido orgulloso/a de un logro pequeño.", "he saludado a alguien que en realidad estaba saludando a la persona detrás de mí.",
  "he tropezado en la calle y he fingido que estaba trotando o bailando.",
  "he abierto la nevera, mirado, cerrado y vuelto a abrir a los 5 minutos esperando algo nuevo.",
  "he fingido hablar por teléfono para evitar saludar a alguien en la calle.",
  "he comido algo directo de la olla para no tener que lavar un plato.",
  "he buscado mis gafas cuando las tenía puestas o sobre la cabeza.",
  "he buscado mi celular usando la linterna de ese mismo celular.",
  "he llorado cortando cebolla y fingido que estaba triste o conmovido.",
  "he dado «me gusta» por error a una foto muy antigua mientras revisaba el perfil de alguien.",
  "he cantado una canción en inglés inventando todas y cada una de las palabras.",
  "he usado el celular en el baño hasta que se me durmieron las dos piernas.",
  "he ido al supermercado por una cosa y he salido con veinte diferentes.",
  "he olvidado a qué iba a una habitación apenas crucé la puerta.",
  "he dicho 'te lo juro' sabiendo perfectamente que era mentira.",
  "he fingido reírme a carcajadas de un chiste que no entendí en absoluto.",
  "he guardado ropa que ya no me queda «para cuando baje de peso».",
  "he botado comida a la basura y la he tapado con servilletas para que nadie la vea.",
  "he empujado una puerta con todas mis fuerzas que claramente decía 'tire'.",
  "he fingido dormir en el transporte público para no ceder el asiento.",
  "he peleado y maldecido a un objeto inanimado por haberme golpeado con él.",
  "he practicado en el espejo cómo llorar o cómo poner cara de sorprendido.",
  "he ensayado en mi cabeza cómo ganar una discusión que nunca pasó.",
  "he dicho 'qué rico' al comer algo que sabía horrible solo por educación.",
  "he puesto una excusa para cancelar un plan culpando a mi familia o pareja.",
  "he revisado mi horóscopo solo para ver si tenía la razón en algo.",
  "he guardado bolsas de plástico dentro de otra bolsa de plástico más grande.",
  "he dejado la toalla mojada en la cama y la he quitado justo 5 segundos antes de dormir.",
  "he usado champú como jabón corporal porque me dio pereza salir de la ducha a buscar otro producto.",
  "he ignorado una llamada a propósito y enviado un mensaje 10 minutos después diciendo '¿me llamaste?'.",
  "he dejado un carrito de compras en línea lleno de cosas y he cerrado la página sin pagar.",
  "he usado la excusa de 'el internet me está fallando' para salir de una llamada incómoda.",
  "he entrado a una tienda cara, visto una etiqueta y salido disimuladamente por el susto.",
  "he usado la misma ropa del día anterior esperando que nadie se diera cuenta.",
  "he comido pan o algo a escondidas en la cocina antes de que sirvan el almuerzo.",
  "he llorado viendo un comercial de televisión porque me agarró sensible.",
  "he caminado más rápido de noche en la calle porque sentía que un fantasma me seguía.",
  "he dicho la típica frase 'no eres tú, soy yo' al terminar con alguien.",
  "he vuelto a hablarle a un/una ex sabiendo que era una pésima idea.",
  "he revisado por curiosidad las redes sociales de la nueva pareja de mi ex.",
  "he mentido sobre mi edad para parecer mayor o menor.",
  "he dicho que me fascina un regalo cuando en realidad lo odié con todo mi ser.",
  "he regalado algo que originalmente me habían regalado a mí (reciclaje de regalos).",
  "he chupado la tapa del envase del yogur para no desperdiciar absolutamente nada.",
  "he comido cereal con leche en la cena por pura pereza de cocinar.",
  "he quemado tostadas o pan y raspado lo quemado con un cuchillo para comerlo igual.",
  "le he pedido perdón sinceramente a una mascota por pisarla sin querer.",
  "he hablado con mi mascota (o la de otro) con voz súper aguda de bebé.",
  "he dicho 'yo no fui' cuando era evidente para todos que sí había sido yo.",
  "he borrado el historial de búsqueda de internet 'por si acaso'.",
  "he visto la película en lugar de leer el libro para una tarea del colegio o universidad.",
  "he hecho trampa disimuladamente en un juego de mesa familiar.",
  "he robado papas fritas del plato de otra persona diciendo 'solo saco una'.",
  "he apagado la luz del pasillo y corrido a mi cuarto por miedo a que me atrape un monstruo.",
  "he sentido que el maniquí de una tienda me estaba mirando.",
  "he pensado que un maniquí era una persona real y le pedí permiso para pasar.",
  "he hablado mal de alguien y esa persona estaba parada justo detrás de mí.",
  "he mandado un audio de queja al mismo grupo donde estaba la persona de la que me quejaba.",
  "he fingido estar muy concentrado en mi celular para no saludar a alguien en el supermercado.",
  "he intentado destapar una botella con los dientes y me arrepentí al instante.",
  "he puesto música triste a propósito solo para tener la excusa de llorar a gusto.",
  "he mirado la hora en el reloj y a los dos segundos he tenido que volver a mirar porque se me olvidó.",
  "he escrito mi nombre o dibujado cositas en el vidrio empañado del baño.",
  "he tratado de mover un objeto con la mente como si tuviera superpoderes.",
  "he pisado una caca de perro en la calle y he seguido caminando como si nada pasara.",
  "he comido nieve o hielo pegado en las paredes del congelador de la nevera.",
  "he dicho «le entró un virus» cuando en realidad descargué algo que dañó el computador.",
  "he dejado caer mi propio celular en mi cara por estar usándolo acostado boca arriba.",
  "he fingido que me llamaban o me llegó un mensaje urgente para huir de alguien.",
  "he exagerado o mentido en mi hoja de vida para conseguir un trabajo.",
  "he echado agua a la botella de champú o jabón para que rinda un par de días más.",
  "he usado medias con agujeros y he escondido el dedo porque «nadie me las va a ver».",
  "he reído en voz alta por un meme media hora después de haberlo visto en el celular.",
  "he respondido «igualmente» al mesero cuando me dijo «buen provecho».",
  "he dejado la alarma sonar por 10 minutos porque estaba muy lejos para apagarla.",
  "he pisado el piso de la casa recién trapeado y he recibido un regaño histórico.",
  "he cerrado la puerta del microondas justo en el segundo '00:01' para que no pite en la noche.",
  "he caminado en puntillas en mi propia casa para no despertar a mi familia.",
  "he comido pizza completamente fría del día anterior como desayuno y me ha sabido a gloria.",
  "he revisado debajo de la cama antes de dormir después de ver algo de terror.",
  "he hecho la famosa 'bomba de humo' (irme sin despedirme de nadie) en una fiesta.",
  "he tomado un sorbo de una bebida pensando que era otra y he sentido asco por la confusión.",
  "he mentido diciendo que ya vi una película muy famosa para no ser juzgado por la sociedad.",
  "he pedido ropa o un libro prestado y jamás en la vida lo devolví.",
  "he dejado que una planta se muera de sed por olvidar que existía.",
  "he usado una camisa, pantalón o ropa interior al revés todo el día sin darme cuenta.",
  "he ido a una reunión o fiesta de alguien que me caía mal solo porque había comida gratis.",
  "he revisado si olía mal disimuladamente pegando la nariz a mi propia ropa o axila.",
  "he metido el dedo en la vela derretida para hacer moldes de cera en mi dedo.",
  "he sentido un asco profundo al tocar un pedazo de comida mojada lavando los platos.",
  "he dejado que suenen tres canciones que odio en la ducha por no sacar la mano para cambiarla.",
  "he hecho como que leo un libro o miro el celular para escuchar de chismoso una conversación ajena.",
  "he juzgado en silencio lo que lleva en el carrito de compras la persona de adelante en la fila.",
  "he comprado dulces o postres para regalar a alguien y me los he comido yo mismo en el camino.",
  "he dicho 'me encanta el corte' en la peluquería y luego he llorado de frustración al llegar a casa.",
  "he tratado de equilibrar el interruptor de la luz exactamente en la mitad de prendido y apagado.",
  "he hablado o intentado comunicarme con acento español/mexicano/argentino estando solo.",
  "he intentado peinarme como alguien famoso de una revista y quedé pareciendo un loco.",
  "he pensado que me venían siguiendo en la calle y resulta que la persona iba para el mismo edificio.",
  "he dejado de respirar al pasar por un lugar que olía muy mal o un hospital.",
  "he apretado demasiado fuerte la mano de alguien en un saludo por puro nerviosismo.",
  "he saludado de beso a alguien que solo me iba a chocar la mano y fue súper incómodo.",
  "he cerrado un ojo para ver cómo se ve el mundo si fuera pirata.",
  "he tratado de caminar por la calle pisando sin tocar las rayas de las baldosas.",
  "he leído la misma página de un libro o documento tres veces seguidas sin entender absolutamente nada.",
  "he dicho 'mañana sí me levanto temprano a hacer ejercicio' y al otro día apagué la alarma.",
  "he dejado la ropa lavada metida en la lavadora por dos días hasta que olió a humedad.",
  "he sentido una envidia profunda al ver llegar un plato delicioso a otra mesa en el restaurante.",
  "he fingido no conocer a mi familia o amigos en público porque estaban haciendo un oso terrible.",
  "he usado gafas de sol de noche o en un lugar cerrado sintiéndome una estrella de rock.",
  "he comido comida de bebé o compota siendo ya un adulto funcional.",
  "he dicho 'yo te aviso para cuadrar' sabiendo que jamás en la vida iba a avisar.",
  "he escondido un papelito de basura en mi bolsillo por no encontrar caneca y luego lo lavé con el pantalón.",
  "he entrado a un baño público, he visto su estado, he girado 180 grados y he salido huyendo.",
  "he abierto la puerta del horno caliente y he recibido una bofetada de vapor hirviendo en la cara.",
  "he hecho muecas ridículas en el espejo del ascensor pensando que no había cámaras.",
  "he subido el volumen de la música en el carro para no escuchar un ruido mecánico sospechoso.",
  "he dicho 'salud' cuando alguien estornuda, y luego esa persona estornudó 5 veces más y ya me quedé callado.",
  "he puesto a cargar mi celular toda la noche y en la mañana vi que el enchufe no estaba conectado.",
  "he comprado una prenda una talla menos con la esperanza irreal de 'esto me queda en un mes'.",
  "he guardado un regalo de Navidad que era para alguien más porque me gustó mucho para mí.",
  "he entrado a un centro comercial o una tienda en un día caluroso única y exclusivamente por el aire acondicionado.",
  "he intentado cortarme el pelo (el capul/flequillo) yo mismo y ha sido una tragedia.",
  "he tratado de hablar con un hielo o agua en la boca y me he ahogado tosiendo.",
  "he sentido que mi celular vibraba en el bolsillo y al revisar ni siquiera lo tenía ahí.",
  "he usado mi propia saliva en el dedo para intentar limpiar una manchita pequeña en mi ropa o zapatos.",
  "he pisado un charco pensando que no era profundo y me he empapado todo el pie y la media.",
  "he comprado una manilla o dulce inútil en un semáforo por pura incapacidad de decir que no.",
  "he discutido y gritado con la voz del GPS porque me mandó por una ruta horrible.",
  "he sentido pánico y culpa al pasar por el detector de una tienda sin haber robado absolutamente nada.",
  "he salido de mi casa al patio o la calle en pantuflas sin darme cuenta hasta que ya estaba lejos.",
  "he dejado que mi café o té se enfríe, lo he calentado en el microondas, y se ha vuelto a enfriar de nuevo.",
  "he comido comida fría directamente de la olla en la madrugada iluminado por la luz de la nevera.",
  "he borrado fotos mías porque sentía que no habían tenido suficientes 'likes' rápido.",
  "he estado en un lugar silencioso (como el cine, un examen o una misa) y mi estómago ha rugido muy fuerte.",
  "he cerrado una aplicación del celular por inercia y la he vuelto a abrir en el mismo segundo.",
  "he usado una camiseta medio sucia aplicándole bastante perfume para engañar al olfato ajeno.",
  "he dicho 'pongo yo la música' y absolutamente todos se quejaron de mi lista de reproducción.",
  "he buscado un dolor de cabeza o estómago en internet y terminé pensando que me iba a morir.",
  "he hecho como que leo un mensaje larguísimo y súper profundo y solo he respondido 'ok'.",
  "he intentado silbar disimuladamente tras cometer un error tonto para que nadie me mire.",
  "he mordido la punta o la tapa de un bolígrafo prestado hasta dejarlo destruido.",
  "he guardado la caja de un celular o producto tecnológico por años pensando que algún día iba a servir.",
  "he puesto la alarma a las 6:00, 6:05, 6:10, 6:15 y de todas formas me terminé levantando a las 7:30."
];

const DB_VERDADRETO = {
  Verdad: [
    "¿Cuál es tu mayor secreto que nunca has contado?",
    "¿A quién de las personas presentes te llevarías a una isla desierta?",
    "¿Cuál es el mensaje de texto más vergonzoso que has enviado?",
    "¿Alguna vez te ha gustado la pareja de un amigo?",
    "¿Cuál es la mentira más grande que has dicho sin que te atrapen?",
    "¿Qué es lo más ridículo que has hecho para impresionar a alguien?",
    "Si pudieras borrar algo de tu historial de búsqueda, ¿qué sería?",
    "¿Cuál es tu gusto culposo más extraño?",
    "¿Qué es lo peor que has comido solo por cortesía?",
    "¿Alguna vez has husmeado en el celular de otra persona?",
    "¿Cuál ha sido tu peor cita?",
    "¿Qué es lo más ilegal que has hecho?",
    "¿Alguna vez has fingido llorar para conseguir algo?",
    "¿A quién del grupo consideras el peor vistiendo?",
    "¿Cuál es el chisme más jugoso que sabes ahora mismo?",
    "¿Qué es lo más vergonzoso que te ha pasado en público?",
    "Si tuvieras que intercambiar vidas con alguien de aquí, ¿con quién sería?",
    "¿Cuál es el apodo más cursi que te han puesto?",
    "¿Has roto el corazón de alguien a propósito?",
    "¿Cuál es tu talento más inútil pero del que estás orgulloso?",
    "¿Alguna vez te han descubierto mintiendo descaradamente?",
    "¿Cuál es el sueño más raro que has tenido con alguien de este grupo?",
    "¿Te has arrepentido de besar a alguien?",
    "¿Cuál es la excusa más falsa que has usado para cancelar un plan?",
    "¿Quién es tu amor platónico famoso que te da vergüenza admitir?",
    "¿Has culpado alguna vez a alguien más por algo que tú hiciste?",
    "¿Cuál es tu peor hábito secreto?",
    "¿Alguna vez has robado algo?",
    "¿Qué es lo que más te avergüenza de ti mismo?",
    "¿Alguna vez has hecho trampa en un examen o juego?",
    "¿Cuál es el pensamiento más oscuro que has tenido?",
    "¿Alguna vez has enviado una foto comprometedora a la persona equivocada?",
    "¿Cuál es el rumor más loco que has escuchado sobre ti?",
    "¿Alguna vez te han despedido de un trabajo?",
    "¿Qué es lo más infantil que todavía haces?",
    "¿Alguna vez has fingido conocer a alguien para salir de una situación incómoda?",
    "¿Cuál es tu mayor miedo irracional?",
    "¿Alguna vez has espiado a tus vecinos?",
    "¿Qué es lo más egoísta que has hecho?",
    "¿Alguna vez has leído el diario o los mensajes de un hermano/amigo?",
    "¿Cuál es tu recuerdo de la infancia más vergonzoso?",
    "¿Alguna vez te has enamorado de un profesor?",
    "¿Qué es lo más extraño que has buscado en Google a las 3 AM?",
    "¿Alguna vez has pretendido estar enfermo para no ir a una fiesta?",
    "¿Cuál es el regalo más feo que has recibido y fingido que te gustó?",
    "¿Alguna vez has ignorado una llamada de alguien importante a propósito?",
    "¿Qué es lo más raro que has hecho frente al espejo?",
    "¿Alguna vez te has olvidado del cumpleaños de alguien muy cercano?",
    "¿Qué secreto guardas que podría arruinar una relación?",
    "¿Alguna vez has mentido sobre tu edad?",
    "¿De qué te arrepientes más?",
    "¿Qué es lo más tonto por lo que has peleado con alguien?",
    "¿Alguna vez has utilizado a alguien para dar celos?",
    "¿Cuál es tu fobia más extraña?",
    "¿Qué es lo más asqueroso que has hecho cuando nadie te veía?",
    "¿Alguna vez te has comido los mocos de adulto?",
    "¿A quién le tienes más envidia en este momento de tu vida?",
    "¿Qué es lo peor que has dicho de la persona a tu derecha a sus espaldas?",
    "¿Alguna vez has revisado el WhatsApp de tu pareja mientras dormía o se bañaba?",
    "¿Te has hecho el dormido en el transporte público para no ceder el asiento?",
    "¿Alguna vez lloraste en el baño de tu trabajo o colegio por pura frustración?",
    "¿Has mentido sobre tus habilidades en una entrevista laboral?",
    "¿Crees que podrías sobrevivir un mes comiendo solo arroz y huevo?",
    "¿A quién del grupo sacarías primero si el barco se estuviera hundiendo y faltara espacio?",
    "¿Has coqueteado con alguien únicamente para que te hiciera un favor?",
    "¿Qué es lo que más te molesta de la persona que tienes enfrente?",
    "¿Alguna vez te escondiste para no saludar a alguien en la calle o un centro comercial?",
    "¿Te has arrepentido de un tatuaje, un piercing o de un corte de pelo drástico?",
    "¿Qué es lo más raro que le has dado de comer a una mascota?",
    "¿A qué le das más importancia realmente: al dinero o al amor?",
    "¿Has dejado 'en visto' a tu mamá/papá a propósito?",
    "¿Has pretendido que se cortó la llamada o te quedaste sin señal porque no querías hablar más?",
    "¿Qué opinas sinceramente de la forma de vestir de la persona a tu izquierda?",
    "¿Has usado la tarjeta de crédito o el dinero de alguien más sin permiso?",
    "¿Cuál es tu táctica secreta e infalible para coquetear?",
    "¿Alguna vez has olvidado el nombre de la persona con la que te estabas besando?",
    "¿A quién de aquí le confiarías un gran secreto y a quién definitivamente no?",
    "¿Cuál es tu peor foto de perfil que alguna vez subiste a redes sociales?",
    "¿Qué es lo más vergonzoso que has dicho creyendo que estabas solo y alguien te escuchó?",
    "¿Te has metido los dedos a la nariz en el tráfico creyendo que nadie te veía?",
    "¿Has usado el cepillo de dientes, desodorante o ropa interior de otra persona sin decirle?",
    "¿Alguna vez has devuelto ropa a la tienda después de haberla usado en una fiesta?",
    "¿Qué es lo peor que has pensado de un familiar cercano?",
    "¿Alguna vez has escupido o modificado la comida de alguien por venganza?",
    "¿Has llorado exageradamente para evitar una multa o un regaño?",
    "¿Qué hábito de higiene te saltas cuando tienes mucha pereza en casa?",
    "¿Alguna vez te has puesto ropa interior sucia dándole la vuelta?",
    "¿Cuál es el peor chisme o mentira que has inventado de alguien?",
    "¿Has tenido un sueño romántico o subido de tono con alguien de este grupo?",
    "¿Qué es lo que más te irrita de la casa o el cuarto de tu mejor amigo?",
    "¿Alguna vez te has hecho pasar por otra persona en internet o por teléfono?",
    "¿A quién de este grupo le dirías una verdad dolorosa si no hubiera consecuencias de por vida?",
    "¿Cuál es la compra más impulsiva, cara y estúpida que has hecho en tu vida?",
    "¿Alguna vez has revisado tanto el perfil de alguien que le diste «me gusta» por error a una foto muy antigua?",
    "¿Cuál es tu peor y más vergonzosa anécdota en el baño de la casa de alguien más?",
    "¿Has fingido que te gusta un regalo horrible de tu pareja o familia para no ofender?",
    "¿Alguna vez te atraparon cantando o bailando a solas frente al espejo de forma muy ridícula?",
    "¿Qué es lo que más criticas de los demás pero que tú, en secreto, también haces?",
    "¿Alguna vez has sentido celos tóxicos del éxito de tu mejor amigo/a?",
    "¿Cuál es el lugar público más inapropiado donde te has reído a carcajadas sin poder parar?",
    "¿Alguna vez mentiste en una pregunta de 'Verdad o Reto' en un juego anterior?",
    "¿Has ignorado a alguien en la calle fingiendo estar distraído con el celular o ciego?",
    "¿Cuál es tu manía o maña más extraña e incomprensible antes de irte a dormir?",
    "¿Qué es lo más cruel, frío o duro que le has dicho a una expareja?",
    "¿Alguna vez has borrado un chat entero o historial para ocultar evidencias a tu pareja actual?",
    "¿Has tomado dinero de la billetera o el monedero de tus padres repetidamente?",
    "¿Cuál es el favor más incómodo, raro o ilegal que le has pedido a un amigo?",
    "¿Qué es lo más atrevido, riesgoso o inapropiado que has mandado por mensaje directo?",
    "¿Alguna vez te han dejado plantado/a en una cita o has dejado plantado a alguien?",
    "¿Has fingido que alguna comida te daba asco o que eras alérgico/a para no comértela?",
    "¿Qué es lo más raro o inapropiado que has soñado con un personaje famoso?",
    "¿Alguna vez te caíste en público y fingiste que todo era parte de un baile o broma a propósito?",
    "¿Cuál es el secreto familiar o drama del que absolutamente nadie en tu casa quiere hablar?",
    "¿Has usado el perfume caro de otra persona a escondidas porque el tuyo se acabó?",
    "¿Alguna vez te tiraste un gas fuerte en público y la culpa recayó en un perro o en otra persona?",
    "¿Qué es lo que más te avergüenza del estado de tu habitación o de tu casa en este momento?",
    "¿Alguna vez le has escrito o llamado a tu ex estando borracho/a o muy de madrugada?",
    "¿Cuál es tu técnica maestra para manipular a alguien usando lágrimas o chantaje emocional?",
    "¿Has salido a la calle en pijama y pantuflas y te encontraste con alguien muy conocido?"
  ],
  Reto: [
    "Habla con acento extranjero durante las próximas 3 rondas.",
    "Deja que la persona a tu derecha envíe un mensaje a cualquiera de tus contactos.",
    "Canta el coro de tu canción favorita a todo pulmón.",
    "Intenta lamerte el codo.",
    "Baila sin música durante 30 segundos de manera ridícula.",
    "Dale tu celular al grupo y déjalos ver tus fotos durante 1 minuto.",
    "Come una cucharada de salsa picante, mostaza o limón puro.",
    "Haz 10 flexiones o sentadillas ahora mismo.",
    "Déjate hacer un peinado loco por la persona a tu izquierda.",
    "Actúa como un mono hasta que te toque el turno de nuevo.",
    "Imita a alguien de este grupo y deja que adivinemos quién es.",
    "Llama a un lugar al azar (pizzería, farmacia) y pregunta por alguien inventado.",
    "Haz contacto visual con la persona que tienes enfrente durante un minuto sin reírte.",
    "Publica en tus historias de WhatsApp o Instagram la tercera foto de tu galería, sin contexto.",
    "Llama a tu mamá o papá y dile que te vas a casar o mudar mañana.",
    "Usa la ropa (camisa o chaqueta) al revés durante el resto del juego.",
    "Bebe un vaso de agua sin usar las manos.",
    "Huele los zapatos de la persona que tengas más cerca.",
    "Cuenta un chiste malísimo, si nadie se ríe, haz otro reto.",
    "Quítate los calcetines usando solo tus pies y dientes.",
    "Deja que alguien del grupo te dibuje algo en el brazo con un bolígrafo.",
    "Camina de espaldas hasta que sea tu próximo turno.",
    "Habla en tercera persona (por ejemplo, «Juan dice que…») durante las próximas tres rondas.",
    "Dale un abrazo romántico a un cojín o escoba por 30 segundos.",
    "Muerde una cebolla cruda o un ajo (si no hay, haz 20 saltos de estrella).",
    "Permite que el grupo te ponga un apodo y que te llamen así el resto del juego.",
    "Actúa como si estuvieras borracho o mareado durante la próxima ronda.",
    "Hazle una declaración de amor apasionada a la pared.",
    "Intenta hacer malabares con tres objetos pequeños.",
    "Habla sin mover los labios (como un ventrílocuo) durante dos turnos.",
    "Tómate una selfie fea y ponla de perfil de WhatsApp por 10 minutos.",
    "Haz 15 sentadillas gritando el nombre de tu amor platónico en cada una.",
    "Imita a un presentador de noticias informando sobre algo totalmente absurdo.",
    "Canta una canción de cuna clásica como si fuera una canción de rock pesado o metal.",
    "Intenta tocarte la nariz con la lengua.",
    "Pídele un consejo de amor dramático a la persona de tu derecha.",
    "Actúa como un perro, gatea y ladra a la persona de tu izquierda.",
    "Inventa un baile al estilo de TikTok.",
    "Habla como un robot hasta que te toque de nuevo.",
    "Deja que el grupo te maquille o te pinte la cara a su gusto (o con marcador lavable).",
    "Come algo del refrigerador con los ojos cerrados (el grupo elige qué).",
    "Haz una llamada de broma a un amigo que no esté jugando.",
    "Intenta hacer el paso lunar (moonwalk) cruzando toda la habitación.",
    "Inventa un rap sobre la personalidad de la persona de tu izquierda.",
    "Haz una pose de modelo exagerada y mantenla durante un minuto sin moverte.",
    "Habla en cámara superlenta durante tu próximo turno.",
    "Intenta venderle un objeto inútil de la habitación a alguien del grupo como si fuera oro.",
    "Hazte el dormido ronquiendo exageradamente fuerte por 1 minuto.",
    "Dibuja un bigote o monóculo en tu cara con un marcador lavable o delineador.",
    "Da un discurso motivacional de 1 minuto sobre las papas fritas o el pan.",
    "Finge que ganaste la lotería y celebra saltando y gritando por toda la sala.",
    "Ladra fuerte como un perro miniatura súper enojado.",
    "Aúlla hacia el techo como un lobo triste por 15 segundos.",
    "Habla con un acento distinto al tuyo (por ejemplo, argentino o mexicano) durante las próximas dos rondas.",
    "Describe cómo preparar una receta básica como si fueras un chef francés de alta cocina.",
    "Actúa como si el piso fuera lava y súbete a los muebles por 1 minuto.",
    "Déjate hacer cosquillas por 30 segundos sin poder reírte o defenderte.",
    "Llama a un contacto al azar y dile que te perdiste en el centro de la ciudad.",
    "Toma un poco de agua y haz gárgaras intentando cantar el feliz cumpleaños.",
    "Baila reguetón mientras abrazas una escoba o un trapeador.",
    "Ponte los zapatos en las manos y gatea un poco alrededor de la mesa.",
    "Déjate revisar las últimas 3 búsquedas de Google o YouTube en tu celular.",
    "Trata de hacer reír a la persona que esté más seria del grupo en menos de 30 segundos.",
    "Mastica una servilleta de papel limpia por 10 segundos.",
    "Canta una ópera súper dramática sobre lo mucho que odias lavar la loza.",
    "Haz 5 lagartijas o flexiones con alguien sentado suavemente en tu espalda (o al menos inténtalo).",
    "Camina por la habitación como si estuvieras en una pasarela de alta costura.",
    "Abre la nevera, cierra los ojos y tómate un sorbo o bocado de lo primero que tu mano toque.",
    "Hazle un masaje en los hombros a la persona de tu derecha durante 1 minuto.",
    "Ponte un cubo de hielo en la espalda (bajo la camisa) por 30 segundos o hasta que se derrita.",
    "Quítate un zapato y escribe tu nombre con el pie en el aire.",
    "Imita exactamente el sonido de la alarma de tu celular por 20 segundos.",
    "Mantén los ojos abiertos sin parpadear hasta que alguien más en el grupo lo haga primero.",
    "Haz una sentadilla sostenida (silla invisible) contra la pared y quédate abajo por 1 minuto entero.",
    "Habla como si fueras un niño caprichoso de 5 años durante el resto de tu turno.",
    "Besa apasionadamente el dorso de tu propia mano por 10 segundos haciendo ruido.",
    "Ponte la ropa interior o los calcetines en las manos como guantes por las siguientes 3 rondas.",
    "Llama a tu ex (o a alguien con quien no hablas desde hace meses) y cuelga apenas conteste.",
    "Come un poco de café en polvo, cacao o canela sin agua.",
    "Pídele a la persona de tu izquierda que te alimente con algo de la mesa mientras tienes los ojos cerrados.",
    "Canta la 'Macarena' o 'Aserejé' haciendo la coreografía completa.",
    "Haz un baile de tubo imaginario e intenso usando una silla.",
    "Comenta 'Te extraño muchísimo' en la última publicación de Facebook o Instagram de la tercera persona que te aparezca en el feed.",
    "Pon tu foto de perfil de WhatsApp más antigua o vergonzosa por el resto del juego.",
    "Actúa como un bebé recién nacido llorando por 1 minuto completo.",
    "Baila salsa, merengue o bachata muy cerca de la persona que tienes enfrente.",
    "Di el alfabeto al revés lo más rápido que puedas; si fallas, debes hacer 10 sentadillas.",
    "Tómate un vaso de agua que contenga una pizca de sal, pimienta y algo dulce mezclado.",
    "Imita el discurso emocionado de quien acaba de ganar Miss Universo o Mister Universo.",
    "Saluda por la ventana al primer desconocido que pase gritando '¡Hola, mejor amigo de mi alma!'.",
    "Ponte de pie y haz un discurso súper serio y emotivo de 1 minuto sobre por qué los mosquitos deberían ser mascotas.",
    "Quítate los zapatos y deja que alguien del grupo te haga cosquillas en los pies por 20 segundos.",
    "Camina como un pingüino (con los talones juntos y pasos cortos) durante todo tu próximo turno.",
    "Cierra los ojos y adivina quién del grupo te está tocando la cara (deben pasar 3 personas).",
    "Canta tu canción favorita usando única y exclusivamente la vocal 'A'.",
    "Envía una selfie haciendo la mayor cantidad de papada posible al grupo de tu familia en WhatsApp.",
    "Grita por la ventana o la puerta '¡Soy el rey/la reina de este mundo y exijo pleitesía!'.",
    "Haz de cuenta que estás en un comercial de champú bajo la ducha y lanza tu cabello en cámara lenta.",
    "Usa un calcetín de la basura o sucio como marioneta en tu mano y haz que hable por ti la próxima ronda.",
    "Deja que alguien del grupo te revuelva el pelo lo peor posible y quédate así el resto de la noche.",
    "Ponte en posición de plancha (ejercicio) en el piso mientras cantas tu canción favorita hasta que te canses.",
    "Habla con una voz súper aguda, como si hubieras aspirado un globo de helio, hasta que te toque de nuevo.",
    "Intenta lamer tu propia nariz durante 1 minuto continuo sin usar las manos.",
    "Simula que estás en una pelea a golpes estilo Matrix con un fantasma en medio de la sala.",
    "Tómate una foto haciendo bizco (cruzando los ojos) y súbela a tus estados o historias por 5 minutos.",
    "Trata de hacer un truco de magia improvisado y chafa con lo que sea que haya encima de la mesa.",
    "Canta como si fueras un cantante de ópera italiano muy dramático cantando sobre la comida de la casa.",
    "Pasa el resto de la partida sentado en el piso sin derecho a tocar los muebles.",
    "Dale tu celular a la persona de tu izquierda para que envíe un GIF o un sticker al azar a tu jefe o profesor.",
    "Arrástrate por el piso como una serpiente, siseando, desde un lado de la habitación hasta el otro.",
    "Usa los codos para intentar escribir 'Verdad o Reto es lo mejor' en tu celular y envíalo al grupo de amigos.",
    "Ponte una almohada bajo la camisa, actúa como si estuvieras embarazado/a y simula dar a luz.",
    "Habla únicamente mediante preguntas durante tus próximos dos turnos.",
    "Huele la axila de la persona que tengas a la derecha (por encima de la ropa) y califica el olor del 1 al 10.",
    "Tómate un sorbo de lo que el grupo decida (agua con limón, vinagre o una bebida fuerte).",
    "Intenta dibujar un retrato de la persona que tienes al frente pero con los ojos completamente cerrados.",
    "Imita el sonido de tres animales distintos (sin decir cuáles son) y el grupo no podrá avanzar hasta que los adivine."
  ]
};

const DB_BOMBA = [

  "Marcas de ropa", "Países de Europa", "Colores", "Frutas", "Superhéroes", "Nombres de mujer", "Cosas en un baño", "Deportes", 
  "Animales acuáticos", "Profesiones", "Partes del cuerpo", "Instrumentos musicales", "Capitales del mundo", "Comida chatarra", 
  "Cosas que vuelan", "Villanos de películas", "Redes sociales", "Marcas de autos", "Cosas que son rojas", "Nombres de hombre", 
  "Cosas que se conectan", "Marcas de celulares", "Postres", "Películas de terror", "Actores famosos", "Cantantes pop", 
  "Objetos redondos", "Países de América", "Países de Asia", "Películas animadas", "Juegos de mesa", "Animales de granja", 
  "Animales salvajes", "Cosas que huelen mal", "Cosas que huelen bien", "Cosas frías", "Cosas calientes", "Deportes con pelota", 
  "Deportes de invierno", "Instrumentos de viento", "Razas de perros", "Marcas de zapatos", "Equipos de fútbol", 
  "Programas de TV antiguos", "Series de Netflix", "Personajes de anime", "Consolas de videojuegos", "Partes de una casa", 
  "Muebles", "Útiles escolares", "Tipos de flores", "Árboles", "Insectos", "Sabores de helado", "Tipos de pizza", 
  "Cosas que haces en la mañana", "Cosas que haces antes de dormir", "Formas geométricas", "Herramientas", "Materiales de construcción", 
  "Vehículos de 2 ruedas", "Vehículos pesados", "Bebidas alcohólicas", "Bebidas sin gas", "Vegetales", "Platos típicos de tu país", 
  "Marcas de computadoras", "Cosas que se rompen", "Cosas que se doblan", "Cosas de plástico", "Cosas de metal", "Electrodomésticos", 
  "Cosas que hay en la playa", "Cosas que hay en un parque", "Cosas que guardas en el bolsillo", "Cosas que guardas en la cartera", 
  "Excusas para no salir", "Enfermedades comunes", "Cosas que pican", "Cosas que saltan", "Cosas que se arrastran", "Deportes extremos", 
  "Idiomas", "Monedas del mundo", "Ciudades de Europa", "Ciudades de Estados Unidos", "Cosas que tienen botones", "Cosas que tienen ruedas", 
  "Cosas con pantallas", "Cosas que se comen con cuchara", "Cosas que se comen con la mano", "Juguetes", "Canciones infantiles", 
  "Películas de acción", "Directores de cine", "Libros famosos", "Escritores", "Cosas que asustan", "Cosas que dan risa", 
  "Cosas que se enchufan", "Cosas que funcionan a batería", "Cosas que cortan", "Cosas que se pegan", "Cosas que flotan", 
  "Cosas que pesan mucho", "Cosas de bebé", "Palabras en inglés", "Palabras esdrújulas", "Ríos famosos", "Montañas famosas", "Dinosaurios",
  "Supermercados conocidos", "Marcas de champú", "Cosas que hay en la nevera", "Cosas que metes al congelador", "Tipos de queso", 
  "Sabores de papas fritas", "Marcas de galletas", "Frutas cítricas", "Comida de mar", "Salsas para la comida", "Tipos de pan", 
  "Marcas de cerveza", "Cosas de vidrio", "Cosas que se pierden fácil", "Artículos de limpieza", "Cosas con cremallera/cierre", 
  "Países de África", "Lugares turísticos del mundo", "Atracciones de un parque de diversiones", "Aves o pájaros", 
  "Animales venenosos", "Animales muy grandes", "Animales muy pequeños", "Tipos de clima", "Fenómenos naturales", 
  "Mascotas poco comunes", "Cantantes de reggaetón", "Bandas de rock", "Actrices famosas", "Películas de comedia", 
  "Villanos de Disney", "Príncipes o princesas", "Nombres que empiezan con A", "Nombres que empiezan con M", "Apellidos comunes", 
  "Oficios peligrosos", "Cosas suaves", "Cosas ásperas", "Cosas pegajosas", "Cosas que hacen mucho ruido", 
  "Cosas que se derriten", "Cosas que se estiran", "Cosas que brillan", "Cosas transparentes", "Cosas que se encogen", 
  "Cosas que haces en el baño", "Cosas que haces en una fiesta", "Cosas que haces en el gimnasio", "Excusas para llegar tarde", 
  "Instrumentos de percusión", "Partes de un carro", "Marcas de maquillaje", "Tipos de zapatos (tenis, tacones, etc.)", 
  "Juegos de cartas", "Cosas de papelería", "Marcas de relojes", "Deportes olímpicos", "Cosas que encuentras debajo de la cama",
  "Nombres de mujer con la letra S", "Nombres de hombre con la letra C", "Ciudades del mundo", "Platos típicos internacionales",
  "Accesorios de viaje", "Utensilios de cocina", "Cosas que tienen pelo", "Cosas que te hacen llorar", "Cosas que te hacen sudar",
  "Cosas que no se pueden comprar", "Partes de una computadora", "Marcas de comida rápida", "Cosas que encuentras en un hospital",
  "Cosas que encuentras en un avión", "Cosas que encuentras en un hotel", "Profesiones que usan uniforme", "Cosas que te pones en la cabeza",
  "Accesorios de moda", "Cosas que usas para cocinar", "Tipos de sopa", "Bebidas calientes", "Dulces o golosinas",
  "Marcas de gaseosa", "Cosas que encuentras en una granja", "Cosas que encuentras en el espacio", "Tipos de transporte público",
  "Cosas que haces el fin de semana", "Cosas que se pueden reciclar", "Tipos de papel", "Instrumentos de cuerda",
  "Cosas que te pones en los pies", "Cosas que te pones en las manos", "Cosas que te dan alergia", "Razas de gatos",
  "Insectos voladores", "Frutas con semillas grandes", "Verduras verdes", "Verduras rojas", "Especias o condimentos",
  "Cosas que se hornean", "Marcas de leche", "Cosas que haces cuando llueve", "Tipos de baile", "Cosas que compras en la farmacia",
  "Cosas que hay en un gimnasio", "Cosas que hay en una peluquería", "Cosas que haces para relajarte", "Objetos cuadrados",
  "Cosas que cambian de color", "Animales que no tienen patas", "Animales con cuernos", "Películas románticas",
  "Cantantes internacionales", "Materias del colegio", "Cosas que usas para pintar", "Tipos de carne", "Cosas que hay en una iglesia",
  "Cosas que hay en un banco", "Profesiones peor pagadas", "Profesiones mejor pagadas", "Cosas que se inflan", "Cosas que se apagan",
  "Cosas que tienen números", "Cosas que tienen letras", "Juegos de niños en la calle", "Cosas que haces en la playa",
  "Cosas que compras en un supermercado", "Palabras de tres letras", "Palabras que rimen con 'gato'", "Palabras que rimen con 'amor'",
  "Canciones que todos se saben", "Cosas que olvidas en la casa", "Cosas que llevas a un viaje", "Cosas que se pueden quemar",
  "Cosas que son dulces", "Cosas que son saladas", "Cosas amargas", "Cosas picantes", "Meses del año", "Días de la semana",
  "Signos del zodiaco", "Marcas de desodorante", "Marcas de pasta dental", "Cosas que se rompen con facilidad",
  "Cosas que se comen en Navidad", "Cosas que se hacen en Año Nuevo", "Regalos de cumpleaños comunes", "Cosas que te dan miedo",
  "Cosas que te dan asco", "Animales que saltan", "Animales que corren rápido", "Animales muy lentos", "Cosas que se pueden abrir"
,
  "Tipos de animales domésticos",
  "Ejemplos famosos de animales domésticos",
  "Objetos relacionados con animales domésticos",
  "Personas o personajes relacionados con animales domésticos",
  "Lugares relacionados con animales domésticos",
  "Actividades relacionadas con animales domésticos",
  "Palabras que asocias con animales domésticos",
  "Cosas que puedes encontrar en animales domésticos",
  "Tipos de animales de la selva",
  "Ejemplos famosos de animales de la selva",
  "Objetos relacionados con animales de la selva",
  "Personas o personajes relacionados con animales de la selva",
  "Lugares relacionados con animales de la selva",
  "Actividades relacionadas con animales de la selva",
  "Palabras que asocias con animales de la selva",
  "Cosas que puedes encontrar en animales de la selva",
  "Tipos de animales marinos",
  "Ejemplos famosos de animales marinos",
  "Objetos relacionados con animales marinos",
  "Personas o personajes relacionados con animales marinos",
  "Lugares relacionados con animales marinos",
  "Actividades relacionadas con animales marinos",
  "Palabras que asocias con animales marinos",
  "Cosas que puedes encontrar en animales marinos",
  "Tipos de aves",
  "Ejemplos famosos de aves",
  "Objetos relacionados con aves",
  "Personas o personajes relacionados con aves",
  "Lugares relacionados con aves",
  "Actividades relacionadas con aves",
  "Palabras que asocias con aves",
  "Cosas que puedes encontrar en aves",
  "Tipos de insectos",
  "Ejemplos famosos de insectos",
  "Objetos relacionados con insectos",
  "Personas o personajes relacionados con insectos",
  "Lugares relacionados con insectos",
  "Actividades relacionadas con insectos",
  "Palabras que asocias con insectos",
  "Cosas que puedes encontrar en insectos",
  "Tipos de reptiles",
  "Ejemplos famosos de reptiles",
  "Objetos relacionados con reptiles",
  "Personas o personajes relacionados con reptiles",
  "Lugares relacionados con reptiles",
  "Actividades relacionadas con reptiles",
  "Palabras que asocias con reptiles",
  "Cosas que puedes encontrar en reptiles",
  "Tipos de anfibios",
  "Ejemplos famosos de anfibios",
  "Objetos relacionados con anfibios",
  "Personas o personajes relacionados con anfibios",
  "Lugares relacionados con anfibios",
  "Actividades relacionadas con anfibios",
  "Palabras que asocias con anfibios",
  "Cosas que puedes encontrar en anfibios",
  "Tipos de mamíferos",
  "Ejemplos famosos de mamíferos",
  "Objetos relacionados con mamíferos",
  "Personas o personajes relacionados con mamíferos",
  "Lugares relacionados con mamíferos",
  "Actividades relacionadas con mamíferos",
  "Palabras que asocias con mamíferos",
  "Cosas que puedes encontrar en mamíferos",
  "Tipos de razas de perros",
  "Ejemplos famosos de razas de perros",
  "Objetos relacionados con razas de perros",
  "Personas o personajes relacionados con razas de perros",
  "Lugares relacionados con razas de perros",
  "Actividades relacionadas con razas de perros",
  "Palabras que asocias con razas de perros",
  "Cosas que puedes encontrar en razas de perros",
  "Tipos de razas de gatos",
  "Ejemplos famosos de razas de gatos",
  "Objetos relacionados con razas de gatos",
  "Personas o personajes relacionados con razas de gatos",
  "Lugares relacionados con razas de gatos",
  "Actividades relacionadas con razas de gatos",
  "Palabras que asocias con razas de gatos",
  "Cosas que puedes encontrar en razas de gatos",
  "Tipos de frutas tropicales",
  "Ejemplos famosos de frutas tropicales",
  "Objetos relacionados con frutas tropicales",
  "Personas o personajes relacionados con frutas tropicales",
  "Lugares relacionados con frutas tropicales",
  "Actividades relacionadas con frutas tropicales",
  "Palabras que asocias con frutas tropicales",
  "Cosas que puedes encontrar en frutas tropicales",
  "Tipos de frutas de clima frío",
  "Ejemplos famosos de frutas de clima frío",
  "Objetos relacionados con frutas de clima frío",
  "Personas o personajes relacionados con frutas de clima frío",
  "Lugares relacionados con frutas de clima frío",
  "Actividades relacionadas con frutas de clima frío",
  "Palabras que asocias con frutas de clima frío",
  "Cosas que puedes encontrar en frutas de clima frío",
  "Tipos de verduras",
  "Ejemplos famosos de verduras",
  "Objetos relacionados con verduras",
  "Personas o personajes relacionados con verduras",
  "Lugares relacionados con verduras",
  "Actividades relacionadas con verduras",
  "Palabras que asocias con verduras",
  "Cosas que puedes encontrar en verduras",
  "Tipos de tubérculos",
  "Ejemplos famosos de tubérculos",
  "Objetos relacionados con tubérculos",
  "Personas o personajes relacionados con tubérculos",
  "Lugares relacionados con tubérculos",
  "Actividades relacionadas con tubérculos",
  "Palabras que asocias con tubérculos",
  "Cosas que puedes encontrar en tubérculos",
  "Tipos de legumbres",
  "Ejemplos famosos de legumbres",
  "Objetos relacionados con legumbres",
  "Personas o personajes relacionados con legumbres",
  "Lugares relacionados con legumbres",
  "Actividades relacionadas con legumbres",
  "Palabras que asocias con legumbres",
  "Cosas que puedes encontrar en legumbres",
  "Tipos de cereales",
  "Ejemplos famosos de cereales",
  "Objetos relacionados con cereales",
  "Personas o personajes relacionados con cereales",
  "Lugares relacionados con cereales",
  "Actividades relacionadas con cereales",
  "Palabras que asocias con cereales",
  "Cosas que puedes encontrar en cereales",
  "Tipos de especias",
  "Ejemplos famosos de especias",
  "Objetos relacionados con especias",
  "Personas o personajes relacionados con especias",
  "Lugares relacionados con especias",
  "Actividades relacionadas con especias",
  "Palabras que asocias con especias",
  "Cosas que puedes encontrar en especias",
  "Tipos de hierbas aromáticas",
  "Ejemplos famosos de hierbas aromáticas",
  "Objetos relacionados con hierbas aromáticas",
  "Personas o personajes relacionados con hierbas aromáticas",
  "Lugares relacionados con hierbas aromáticas",
  "Actividades relacionadas con hierbas aromáticas",
  "Palabras que asocias con hierbas aromáticas",
  "Cosas que puedes encontrar en hierbas aromáticas",
  "Tipos de quesos",
  "Ejemplos famosos de quesos",
  "Objetos relacionados con quesos",
  "Personas o personajes relacionados con quesos",
  "Lugares relacionados con quesos",
  "Actividades relacionadas con quesos",
  "Palabras que asocias con quesos",
  "Cosas que puedes encontrar en quesos",
  "Tipos de postres",
  "Ejemplos famosos de postres",
  "Objetos relacionados con postres",
  "Personas o personajes relacionados con postres",
  "Lugares relacionados con postres",
  "Actividades relacionadas con postres",
  "Palabras que asocias con postres",
  "Cosas que puedes encontrar en postres",
  "Tipos de comidas callejeras",
  "Ejemplos famosos de comidas callejeras",
  "Objetos relacionados con comidas callejeras",
  "Personas o personajes relacionados con comidas callejeras",
  "Lugares relacionados con comidas callejeras",
  "Actividades relacionadas con comidas callejeras",
  "Palabras que asocias con comidas callejeras",
  "Cosas que puedes encontrar en comidas callejeras",
  "Tipos de comidas de desayuno",
  "Ejemplos famosos de comidas de desayuno",
  "Objetos relacionados con comidas de desayuno",
  "Personas o personajes relacionados con comidas de desayuno",
  "Lugares relacionados con comidas de desayuno",
  "Actividades relacionadas con comidas de desayuno",
  "Palabras que asocias con comidas de desayuno",
  "Cosas que puedes encontrar en comidas de desayuno",
  "Tipos de comidas de almuerzo",
  "Ejemplos famosos de comidas de almuerzo",
  "Objetos relacionados con comidas de almuerzo",
  "Personas o personajes relacionados con comidas de almuerzo",
  "Lugares relacionados con comidas de almuerzo",
  "Actividades relacionadas con comidas de almuerzo",
  "Palabras que asocias con comidas de almuerzo",
  "Cosas que puedes encontrar en comidas de almuerzo",
  "Tipos de comidas de cena",
  "Ejemplos famosos de comidas de cena",
  "Objetos relacionados con comidas de cena",
  "Personas o personajes relacionados con comidas de cena",
  "Lugares relacionados con comidas de cena",
  "Actividades relacionadas con comidas de cena",
  "Palabras que asocias con comidas de cena",
  "Cosas que puedes encontrar en comidas de cena",
  "Tipos de sopas",
  "Ejemplos famosos de sopas",
  "Objetos relacionados con sopas",
  "Personas o personajes relacionados con sopas",
  "Lugares relacionados con sopas",
  "Actividades relacionadas con sopas",
  "Palabras que asocias con sopas",
  "Cosas que puedes encontrar en sopas",
  "Tipos de ensaladas",
  "Ejemplos famosos de ensaladas",
  "Objetos relacionados con ensaladas",
  "Personas o personajes relacionados con ensaladas",
  "Lugares relacionados con ensaladas",
  "Actividades relacionadas con ensaladas",
  "Palabras que asocias con ensaladas",
  "Cosas que puedes encontrar en ensaladas",
  "Tipos de panadería",
  "Ejemplos famosos de panadería",
  "Objetos relacionados con panadería",
  "Personas o personajes relacionados con panadería",
  "Lugares relacionados con panadería",
  "Actividades relacionadas con panadería",
  "Palabras que asocias con panadería",
  "Cosas que puedes encontrar en panadería",
  "Tipos de bebidas calientes",
  "Ejemplos famosos de bebidas calientes",
  "Objetos relacionados con bebidas calientes",
  "Personas o personajes relacionados con bebidas calientes",
  "Lugares relacionados con bebidas calientes",
  "Actividades relacionadas con bebidas calientes",
  "Palabras que asocias con bebidas calientes",
  "Cosas que puedes encontrar en bebidas calientes",
  "Tipos de bebidas frías",
  "Ejemplos famosos de bebidas frías",
  "Objetos relacionados con bebidas frías",
  "Personas o personajes relacionados con bebidas frías",
  "Lugares relacionados con bebidas frías",
  "Actividades relacionadas con bebidas frías",
  "Palabras que asocias con bebidas frías",
  "Cosas que puedes encontrar en bebidas frías",
  "Tipos de salsas",
  "Ejemplos famosos de salsas",
  "Objetos relacionados con salsas",
  "Personas o personajes relacionados con salsas",
  "Lugares relacionados con salsas",
  "Actividades relacionadas con salsas",
  "Palabras que asocias con salsas",
  "Cosas que puedes encontrar en salsas",
  "Tipos de deportes olímpicos",
  "Ejemplos famosos de deportes olímpicos",
  "Objetos relacionados con deportes olímpicos",
  "Personas o personajes relacionados con deportes olímpicos",
  "Lugares relacionados con deportes olímpicos",
  "Actividades relacionadas con deportes olímpicos",
  "Palabras que asocias con deportes olímpicos",
  "Cosas que puedes encontrar en deportes olímpicos",
  "Tipos de deportes acuáticos",
  "Ejemplos famosos de deportes acuáticos",
  "Objetos relacionados con deportes acuáticos",
  "Personas o personajes relacionados con deportes acuáticos",
  "Lugares relacionados con deportes acuáticos",
  "Actividades relacionadas con deportes acuáticos",
  "Palabras que asocias con deportes acuáticos",
  "Cosas que puedes encontrar en deportes acuáticos",
  "Tipos de deportes de raqueta",
  "Ejemplos famosos de deportes de raqueta",
  "Objetos relacionados con deportes de raqueta",
  "Personas o personajes relacionados con deportes de raqueta",
  "Lugares relacionados con deportes de raqueta",
  "Actividades relacionadas con deportes de raqueta",
  "Palabras que asocias con deportes de raqueta",
  "Cosas que puedes encontrar en deportes de raqueta",
  "Tipos de deportes de combate",
  "Ejemplos famosos de deportes de combate",
  "Objetos relacionados con deportes de combate",
  "Personas o personajes relacionados con deportes de combate",
  "Lugares relacionados con deportes de combate",
  "Actividades relacionadas con deportes de combate",
  "Palabras que asocias con deportes de combate",
  "Cosas que puedes encontrar en deportes de combate",
  "Tipos de deportes extremos",
  "Ejemplos famosos de deportes extremos",
  "Objetos relacionados con deportes extremos",
  "Personas o personajes relacionados con deportes extremos",
  "Lugares relacionados con deportes extremos",
  "Actividades relacionadas con deportes extremos",
  "Palabras que asocias con deportes extremos",
  "Cosas que puedes encontrar en deportes extremos",
  "Tipos de juegos de mesa",
  "Ejemplos famosos de juegos de mesa",
  "Objetos relacionados con juegos de mesa",
  "Personas o personajes relacionados con juegos de mesa",
  "Lugares relacionados con juegos de mesa",
  "Actividades relacionadas con juegos de mesa",
  "Palabras que asocias con juegos de mesa",
  "Cosas que puedes encontrar en juegos de mesa",
  "Tipos de juegos de cartas",
  "Ejemplos famosos de juegos de cartas",
  "Objetos relacionados con juegos de cartas",
  "Personas o personajes relacionados con juegos de cartas",
  "Lugares relacionados con juegos de cartas",
  "Actividades relacionadas con juegos de cartas",
  "Palabras que asocias con juegos de cartas",
  "Cosas que puedes encontrar en juegos de cartas",
  "Tipos de videojuegos",
  "Ejemplos famosos de videojuegos",
  "Objetos relacionados con videojuegos",
  "Personas o personajes relacionados con videojuegos",
  "Lugares relacionados con videojuegos",
  "Actividades relacionadas con videojuegos",
  "Palabras que asocias con videojuegos",
  "Cosas que puedes encontrar en videojuegos",
  "Tipos de juguetes clásicos",
  "Ejemplos famosos de juguetes clásicos",
  "Objetos relacionados con juguetes clásicos",
  "Personas o personajes relacionados con juguetes clásicos",
  "Lugares relacionados con juguetes clásicos",
  "Actividades relacionadas con juguetes clásicos",
  "Palabras que asocias con juguetes clásicos",
  "Cosas que puedes encontrar en juguetes clásicos",
  "Tipos de pasatiempos",
  "Ejemplos famosos de pasatiempos",
  "Objetos relacionados con pasatiempos",
  "Personas o personajes relacionados con pasatiempos",
  "Lugares relacionados con pasatiempos",
  "Actividades relacionadas con pasatiempos",
  "Palabras que asocias con pasatiempos",
  "Cosas que puedes encontrar en pasatiempos",
  "Tipos de instrumentos musicales",
  "Ejemplos famosos de instrumentos musicales",
  "Objetos relacionados con instrumentos musicales",
  "Personas o personajes relacionados con instrumentos musicales",
  "Lugares relacionados con instrumentos musicales",
  "Actividades relacionadas con instrumentos musicales",
  "Palabras que asocias con instrumentos musicales",
  "Cosas que puedes encontrar en instrumentos musicales",
  "Tipos de géneros musicales",
  "Ejemplos famosos de géneros musicales",
  "Objetos relacionados con géneros musicales",
  "Personas o personajes relacionados con géneros musicales",
  "Lugares relacionados con géneros musicales",
  "Actividades relacionadas con géneros musicales",
  "Palabras que asocias con géneros musicales",
  "Cosas que puedes encontrar en géneros musicales",
  "Tipos de cantantes latinos",
  "Ejemplos famosos de cantantes latinos",
  "Objetos relacionados con cantantes latinos",
  "Personas o personajes relacionados con cantantes latinos",
  "Lugares relacionados con cantantes latinos",
  "Actividades relacionadas con cantantes latinos",
  "Palabras que asocias con cantantes latinos",
  "Cosas que puedes encontrar en cantantes latinos",
  "Tipos de bandas musicales",
  "Ejemplos famosos de bandas musicales",
  "Objetos relacionados con bandas musicales",
  "Personas o personajes relacionados con bandas musicales",
  "Lugares relacionados con bandas musicales",
  "Actividades relacionadas con bandas musicales",
  "Palabras que asocias con bandas musicales",
  "Cosas que puedes encontrar en bandas musicales",
  "Tipos de compositores",
  "Ejemplos famosos de compositores",
  "Objetos relacionados con compositores",
  "Personas o personajes relacionados con compositores",
  "Lugares relacionados con compositores",
  "Actividades relacionadas con compositores",
  "Palabras que asocias con compositores",
  "Cosas que puedes encontrar en compositores",
  "Tipos de bailes",
  "Ejemplos famosos de bailes",
  "Objetos relacionados con bailes",
  "Personas o personajes relacionados con bailes",
  "Lugares relacionados con bailes",
  "Actividades relacionadas con bailes",
  "Palabras que asocias con bailes",
  "Cosas que puedes encontrar en bailes",
  "Tipos de películas de ciencia ficción",
  "Ejemplos famosos de películas de ciencia ficción",
  "Objetos relacionados con películas de ciencia ficción",
  "Personas o personajes relacionados con películas de ciencia ficción",
  "Lugares relacionados con películas de ciencia ficción",
  "Actividades relacionadas con películas de ciencia ficción",
  "Palabras que asocias con películas de ciencia ficción",
  "Cosas que puedes encontrar en películas de ciencia ficción",
  "Tipos de películas de aventura",
  "Ejemplos famosos de películas de aventura",
  "Objetos relacionados con películas de aventura",
  "Personas o personajes relacionados con películas de aventura",
  "Lugares relacionados con películas de aventura",
  "Actividades relacionadas con películas de aventura",
  "Palabras que asocias con películas de aventura",
  "Cosas que puedes encontrar en películas de aventura",
  "Tipos de películas de animación",
  "Ejemplos famosos de películas de animación",
  "Objetos relacionados con películas de animación",
  "Personas o personajes relacionados con películas de animación",
  "Lugares relacionados con películas de animación",
  "Actividades relacionadas con películas de animación",
  "Palabras que asocias con películas de animación",
  "Cosas que puedes encontrar en películas de animación",
  "Tipos de géneros cinematográficos",
  "Ejemplos famosos de géneros cinematográficos",
  "Objetos relacionados con géneros cinematográficos",
  "Personas o personajes relacionados con géneros cinematográficos",
  "Lugares relacionados con géneros cinematográficos",
  "Actividades relacionadas con géneros cinematográficos",
  "Palabras que asocias con géneros cinematográficos",
  "Cosas que puedes encontrar en géneros cinematográficos",
  "Tipos de series de televisión",
  "Ejemplos famosos de series de televisión",
  "Objetos relacionados con series de televisión",
  "Personas o personajes relacionados con series de televisión",
  "Lugares relacionados con series de televisión",
  "Actividades relacionadas con series de televisión",
  "Palabras que asocias con series de televisión",
  "Cosas que puedes encontrar en series de televisión",
  "Tipos de personajes de ficción",
  "Ejemplos famosos de personajes de ficción",
  "Objetos relacionados con personajes de ficción",
  "Personas o personajes relacionados con personajes de ficción",
  "Lugares relacionados con personajes de ficción",
  "Actividades relacionadas con personajes de ficción",
  "Palabras que asocias con personajes de ficción",
  "Cosas que puedes encontrar en personajes de ficción",
  "Tipos de superhéroes",
  "Ejemplos famosos de superhéroes",
  "Objetos relacionados con superhéroes",
  "Personas o personajes relacionados con superhéroes",
  "Lugares relacionados con superhéroes",
  "Actividades relacionadas con superhéroes",
  "Palabras que asocias con superhéroes",
  "Cosas que puedes encontrar en superhéroes",
  "Tipos de villanos",
  "Ejemplos famosos de villanos",
  "Objetos relacionados con villanos",
  "Personas o personajes relacionados con villanos",
  "Lugares relacionados con villanos",
  "Actividades relacionadas con villanos",
  "Palabras que asocias con villanos",
  "Cosas que puedes encontrar en villanos",
  "Tipos de personajes de videojuegos",
  "Ejemplos famosos de personajes de videojuegos",
  "Objetos relacionados con personajes de videojuegos",
  "Personas o personajes relacionados con personajes de videojuegos",
  "Lugares relacionados con personajes de videojuegos",
  "Actividades relacionadas con personajes de videojuegos",
  "Palabras que asocias con personajes de videojuegos",
  "Cosas que puedes encontrar en personajes de videojuegos",
  "Tipos de personajes de cuentos",
  "Ejemplos famosos de personajes de cuentos",
  "Objetos relacionados con personajes de cuentos",
  "Personas o personajes relacionados con personajes de cuentos",
  "Lugares relacionados con personajes de cuentos",
  "Actividades relacionadas con personajes de cuentos",
  "Palabras que asocias con personajes de cuentos",
  "Cosas que puedes encontrar en personajes de cuentos",
  "Tipos de libros juveniles",
  "Ejemplos famosos de libros juveniles",
  "Objetos relacionados con libros juveniles",
  "Personas o personajes relacionados con libros juveniles",
  "Lugares relacionados con libros juveniles",
  "Actividades relacionadas con libros juveniles",
  "Palabras que asocias con libros juveniles",
  "Cosas que puedes encontrar en libros juveniles",
  "Tipos de autores latinoamericanos",
  "Ejemplos famosos de autores latinoamericanos",
  "Objetos relacionados con autores latinoamericanos",
  "Personas o personajes relacionados con autores latinoamericanos",
  "Lugares relacionados con autores latinoamericanos",
  "Actividades relacionadas con autores latinoamericanos",
  "Palabras que asocias con autores latinoamericanos",
  "Cosas que puedes encontrar en autores latinoamericanos",
  "Tipos de mitología griega",
  "Ejemplos famosos de mitología griega",
  "Objetos relacionados con mitología griega",
  "Personas o personajes relacionados con mitología griega",
  "Lugares relacionados con mitología griega",
  "Actividades relacionadas con mitología griega",
  "Palabras que asocias con mitología griega",
  "Cosas que puedes encontrar en mitología griega",
  "Tipos de mitología nórdica",
  "Ejemplos famosos de mitología nórdica",
  "Objetos relacionados con mitología nórdica",
  "Personas o personajes relacionados con mitología nórdica",
  "Lugares relacionados con mitología nórdica",
  "Actividades relacionadas con mitología nórdica",
  "Palabras que asocias con mitología nórdica",
  "Cosas que puedes encontrar en mitología nórdica",
  "Tipos de países de América",
  "Ejemplos famosos de países de América",
  "Objetos relacionados con países de América",
  "Personas o personajes relacionados con países de América",
  "Lugares relacionados con países de América",
  "Actividades relacionadas con países de América",
  "Palabras que asocias con países de América",
  "Cosas que puedes encontrar en países de América",
  "Tipos de países de Europa",
  "Ejemplos famosos de países de Europa",
  "Objetos relacionados con países de Europa",
  "Personas o personajes relacionados con países de Europa",
  "Lugares relacionados con países de Europa",
  "Actividades relacionadas con países de Europa",
  "Palabras que asocias con países de Europa",
  "Cosas que puedes encontrar en países de Europa",
  "Tipos de países de Asia",
  "Ejemplos famosos de países de Asia",
  "Objetos relacionados con países de Asia",
  "Personas o personajes relacionados con países de Asia",
  "Lugares relacionados con países de Asia",
  "Actividades relacionadas con países de Asia",
  "Palabras que asocias con países de Asia",
  "Cosas que puedes encontrar en países de Asia",
  "Tipos de países de África",
  "Ejemplos famosos de países de África",
  "Objetos relacionados con países de África",
  "Personas o personajes relacionados con países de África",
  "Lugares relacionados con países de África",
  "Actividades relacionadas con países de África",
  "Palabras que asocias con países de África",
  "Cosas que puedes encontrar en países de África",
  "Tipos de capitales",
  "Ejemplos famosos de capitales",
  "Objetos relacionados con capitales",
  "Personas o personajes relacionados con capitales",
  "Lugares relacionados con capitales",
  "Actividades relacionadas con capitales",
  "Palabras que asocias con capitales",
  "Cosas que puedes encontrar en capitales",
  "Tipos de islas",
  "Ejemplos famosos de islas",
  "Objetos relacionados con islas",
  "Personas o personajes relacionados con islas",
  "Lugares relacionados con islas",
  "Actividades relacionadas con islas",
  "Palabras que asocias con islas",
  "Cosas que puedes encontrar en islas",
  "Tipos de ríos",
  "Ejemplos famosos de ríos",
  "Objetos relacionados con ríos",
  "Personas o personajes relacionados con ríos",
  "Lugares relacionados con ríos",
  "Actividades relacionadas con ríos",
  "Palabras que asocias con ríos",
  "Cosas que puedes encontrar en ríos",
  "Tipos de montañas",
  "Ejemplos famosos de montañas",
  "Objetos relacionados con montañas",
  "Personas o personajes relacionados con montañas",
  "Lugares relacionados con montañas",
  "Actividades relacionadas con montañas",
  "Palabras que asocias con montañas",
  "Cosas que puedes encontrar en montañas",
  "Tipos de volcanes",
  "Ejemplos famosos de volcanes",
  "Objetos relacionados con volcanes",
  "Personas o personajes relacionados con volcanes",
  "Lugares relacionados con volcanes",
  "Actividades relacionadas con volcanes",
  "Palabras que asocias con volcanes",
  "Cosas que puedes encontrar en volcanes",
  "Tipos de desiertos",
  "Ejemplos famosos de desiertos",
  "Objetos relacionados con desiertos",
  "Personas o personajes relacionados con desiertos",
  "Lugares relacionados con desiertos",
  "Actividades relacionadas con desiertos",
  "Palabras que asocias con desiertos",
  "Cosas que puedes encontrar en desiertos",
  "Tipos de ciudades colombianas",
  "Ejemplos famosos de ciudades colombianas",
  "Objetos relacionados con ciudades colombianas",
  "Personas o personajes relacionados con ciudades colombianas",
  "Lugares relacionados con ciudades colombianas",
  "Actividades relacionadas con ciudades colombianas",
  "Palabras que asocias con ciudades colombianas",
  "Cosas que puedes encontrar en ciudades colombianas",
  "Tipos de ciudades latinoamericanas",
  "Ejemplos famosos de ciudades latinoamericanas",
  "Objetos relacionados con ciudades latinoamericanas",
  "Personas o personajes relacionados con ciudades latinoamericanas",
  "Lugares relacionados con ciudades latinoamericanas",
  "Actividades relacionadas con ciudades latinoamericanas",
  "Palabras que asocias con ciudades latinoamericanas",
  "Cosas que puedes encontrar en ciudades latinoamericanas",
  "Tipos de lugares turísticos",
  "Ejemplos famosos de lugares turísticos",
  "Objetos relacionados con lugares turísticos",
  "Personas o personajes relacionados con lugares turísticos",
  "Lugares relacionados con lugares turísticos",
  "Actividades relacionadas con lugares turísticos",
  "Palabras que asocias con lugares turísticos",
  "Cosas que puedes encontrar en lugares turísticos",
  "Tipos de monumentos",
  "Ejemplos famosos de monumentos",
  "Objetos relacionados con monumentos",
  "Personas o personajes relacionados con monumentos",
  "Lugares relacionados con monumentos",
  "Actividades relacionadas con monumentos",
  "Palabras que asocias con monumentos",
  "Cosas que puedes encontrar en monumentos",
  "Tipos de museos",
  "Ejemplos famosos de museos",
  "Objetos relacionados con museos",
  "Personas o personajes relacionados con museos",
  "Lugares relacionados con museos",
  "Actividades relacionadas con museos",
  "Palabras que asocias con museos",
  "Cosas que puedes encontrar en museos",
  "Tipos de parques nacionales",
  "Ejemplos famosos de parques nacionales",
  "Objetos relacionados con parques nacionales",
  "Personas o personajes relacionados con parques nacionales",
  "Lugares relacionados con parques nacionales",
  "Actividades relacionadas con parques nacionales",
  "Palabras que asocias con parques nacionales",
  "Cosas que puedes encontrar en parques nacionales",
  "Tipos de medios de transporte",
  "Ejemplos famosos de medios de transporte",
  "Objetos relacionados con medios de transporte",
  "Personas o personajes relacionados con medios de transporte",
  "Lugares relacionados con medios de transporte",
  "Actividades relacionadas con medios de transporte",
  "Palabras que asocias con medios de transporte",
  "Cosas que puedes encontrar en medios de transporte",
  "Tipos de vehículos eléctricos",
  "Ejemplos famosos de vehículos eléctricos",
  "Objetos relacionados con vehículos eléctricos",
  "Personas o personajes relacionados con vehículos eléctricos",
  "Lugares relacionados con vehículos eléctricos",
  "Actividades relacionadas con vehículos eléctricos",
  "Palabras que asocias con vehículos eléctricos",
  "Cosas que puedes encontrar en vehículos eléctricos",
  "Tipos de vehículos de carga",
  "Ejemplos famosos de vehículos de carga",
  "Objetos relacionados con vehículos de carga",
  "Personas o personajes relacionados con vehículos de carga",
  "Lugares relacionados con vehículos de carga",
  "Actividades relacionadas con vehículos de carga",
  "Palabras que asocias con vehículos de carga",
  "Cosas que puedes encontrar en vehículos de carga",
  "Tipos de partes de un automóvil",
  "Ejemplos famosos de partes de un automóvil",
  "Objetos relacionados con partes de un automóvil",
  "Personas o personajes relacionados con partes de un automóvil",
  "Lugares relacionados con partes de un automóvil",
  "Actividades relacionadas con partes de un automóvil",
  "Palabras que asocias con partes de un automóvil",
  "Cosas que puedes encontrar en partes de un automóvil",
  "Tipos de profesiones creativas",
  "Ejemplos famosos de profesiones creativas",
  "Objetos relacionados con profesiones creativas",
  "Personas o personajes relacionados con profesiones creativas",
  "Lugares relacionados con profesiones creativas",
  "Actividades relacionadas con profesiones creativas",
  "Palabras que asocias con profesiones creativas",
  "Cosas que puedes encontrar en profesiones creativas",
  "Tipos de profesiones científicas",
  "Ejemplos famosos de profesiones científicas",
  "Objetos relacionados con profesiones científicas",
  "Personas o personajes relacionados con profesiones científicas",
  "Lugares relacionados con profesiones científicas",
  "Actividades relacionadas con profesiones científicas",
  "Palabras que asocias con profesiones científicas",
  "Cosas que puedes encontrar en profesiones científicas",
  "Tipos de profesiones de salud",
  "Ejemplos famosos de profesiones de salud",
  "Objetos relacionados con profesiones de salud",
  "Personas o personajes relacionados con profesiones de salud",
  "Lugares relacionados con profesiones de salud",
  "Actividades relacionadas con profesiones de salud",
  "Palabras que asocias con profesiones de salud",
  "Cosas que puedes encontrar en profesiones de salud",
  "Tipos de oficios manuales",
  "Ejemplos famosos de oficios manuales",
  "Objetos relacionados con oficios manuales",
  "Personas o personajes relacionados con oficios manuales",
  "Lugares relacionados con oficios manuales",
  "Actividades relacionadas con oficios manuales",
  "Palabras que asocias con oficios manuales",
  "Cosas que puedes encontrar en oficios manuales",
  "Tipos de herramientas",
  "Ejemplos famosos de herramientas",
  "Objetos relacionados con herramientas",
  "Personas o personajes relacionados con herramientas",
  "Lugares relacionados con herramientas",
  "Actividades relacionadas con herramientas",
  "Palabras que asocias con herramientas",
  "Cosas que puedes encontrar en herramientas",
  "Tipos de materiales de construcción",
  "Ejemplos famosos de materiales de construcción",
  "Objetos relacionados con materiales de construcción",
  "Personas o personajes relacionados con materiales de construcción",
  "Lugares relacionados con materiales de construcción",
  "Actividades relacionadas con materiales de construcción",
  "Palabras que asocias con materiales de construcción",
  "Cosas que puedes encontrar en materiales de construcción",
  "Tipos de electrodomésticos",
  "Ejemplos famosos de electrodomésticos",
  "Objetos relacionados con electrodomésticos",
  "Personas o personajes relacionados con electrodomésticos",
  "Lugares relacionados con electrodomésticos",
  "Actividades relacionadas con electrodomésticos",
  "Palabras que asocias con electrodomésticos",
  "Cosas que puedes encontrar en electrodomésticos",
  "Tipos de muebles",
  "Ejemplos famosos de muebles",
  "Objetos relacionados con muebles",
  "Personas o personajes relacionados con muebles",
  "Lugares relacionados con muebles",
  "Actividades relacionadas con muebles",
  "Palabras que asocias con muebles",
  "Cosas que puedes encontrar en muebles",
  "Tipos de objetos de cocina",
  "Ejemplos famosos de objetos de cocina",
  "Objetos relacionados con objetos de cocina",
  "Personas o personajes relacionados con objetos de cocina",
  "Lugares relacionados con objetos de cocina",
  "Actividades relacionadas con objetos de cocina",
  "Palabras que asocias con objetos de cocina",
  "Cosas que puedes encontrar en objetos de cocina",
  "Tipos de utensilios de cocina",
  "Ejemplos famosos de utensilios de cocina",
  "Objetos relacionados con utensilios de cocina",
  "Personas o personajes relacionados con utensilios de cocina",
  "Lugares relacionados con utensilios de cocina",
  "Actividades relacionadas con utensilios de cocina",
  "Palabras que asocias con utensilios de cocina",
  "Cosas que puedes encontrar en utensilios de cocina",
  "Tipos de prendas de vestir",
  "Ejemplos famosos de prendas de vestir",
  "Objetos relacionados con prendas de vestir",
  "Personas o personajes relacionados con prendas de vestir",
  "Lugares relacionados con prendas de vestir",
  "Actividades relacionadas con prendas de vestir",
  "Palabras que asocias con prendas de vestir",
  "Cosas que puedes encontrar en prendas de vestir",
  "Tipos de accesorios de moda",
  "Ejemplos famosos de accesorios de moda",
  "Objetos relacionados con accesorios de moda",
  "Personas o personajes relacionados con accesorios de moda",
  "Lugares relacionados con accesorios de moda",
  "Actividades relacionadas con accesorios de moda",
  "Palabras que asocias con accesorios de moda",
  "Cosas que puedes encontrar en accesorios de moda",
  "Tipos de tipos de calzado",
  "Ejemplos famosos de tipos de calzado"
];

const DB_TABU = [
  {
    "cat": "general",
    "word": "Reloj",
    "forbidden": [
      "Hora",
      "Tiempo",
      "Muñeca",
      "Manecillas",
      "Tic-tac"
    ]
  },
  {
    "cat": "general",
    "word": "Cama",
    "forbidden": [
      "Dormir",
      "Colchón",
      "Almohada",
      "Noche",
      "Sábanas"
    ]
  },
  {
    "cat": "general",
    "word": "Espejo",
    "forbidden": [
      "Reflejo",
      "Mirar",
      "Vidrio",
      "Cara",
      "Baño"
    ]
  },
  {
    "cat": "general",
    "word": "Llave",
    "forbidden": [
      "Puerta",
      "Abrir",
      "Cerradura",
      "Metal",
      "Casa"
    ]
  },
  {
    "cat": "general",
    "word": "Zapato",
    "forbidden": [
      "Pie",
      "Caminar",
      "Suela",
      "Tenis",
      "Cordones"
    ]
  },
  {
    "cat": "general",
    "word": "Sombrilla",
    "forbidden": [
      "Lluvia",
      "Agua",
      "Mojar",
      "Sol",
      "Abrir"
    ]
  },
  {
    "cat": "general",
    "word": "Bicicleta",
    "forbidden": [
      "Pedal",
      "Ruedas",
      "Montar",
      "Cadena",
      "Casco"
    ]
  },
  {
    "cat": "general",
    "word": "Avión",
    "forbidden": [
      "Volar",
      "Cielo",
      "Aeropuerto",
      "Piloto",
      "Alas"
    ]
  },
  {
    "cat": "general",
    "word": "Guitarra",
    "forbidden": [
      "Cuerdas",
      "Música",
      "Tocar",
      "Instrumento",
      "Acústica"
    ]
  },
  {
    "cat": "general",
    "word": "Celular",
    "forbidden": [
      "Llamar",
      "Pantalla",
      "Teléfono",
      "Mensaje",
      "Batería"
    ]
  },
  {
    "cat": "general",
    "word": "Gafas",
    "forbidden": [
      "Ojos",
      "Ver",
      "Lentes",
      "Sol",
      "Miopía"
    ]
  },
  {
    "cat": "general",
    "word": "Dinero",
    "forbidden": [
      "Comprar",
      "Billetes",
      "Monedas",
      "Banco",
      "Pagar"
    ]
  },
  {
    "cat": "general",
    "word": "Anillo",
    "forbidden": [
      "Dedo",
      "Boda",
      "Matrimonio",
      "Oro",
      "Joya"
    ]
  },
  {
    "cat": "general",
    "word": "Perfume",
    "forbidden": [
      "Oler",
      "Aroma",
      "Frasco",
      "Líquido",
      "Colonia"
    ]
  },
  {
    "cat": "general",
    "word": "Jabón",
    "forbidden": [
      "Lavar",
      "Agua",
      "Espuma",
      "Baño",
      "Limpiar"
    ]
  },
  {
    "cat": "general",
    "word": "Tijeras",
    "forbidden": [
      "Cortar",
      "Papel",
      "Pelo",
      "Filo",
      "Herramienta"
    ]
  },
  {
    "cat": "general",
    "word": "Libro",
    "forbidden": [
      "Leer",
      "Páginas",
      "Letras",
      "Biblioteca",
      "Historia"
    ]
  },
  {
    "cat": "general",
    "word": "Cuchillo",
    "forbidden": [
      "Cortar",
      "Comida",
      "Filo",
      "Tenedor",
      "Cocina"
    ]
  },
  {
    "cat": "general",
    "word": "Televisor",
    "forbidden": [
      "Ver",
      "Pantalla",
      "Control",
      "Canal",
      "Series"
    ]
  },
  {
    "cat": "general",
    "word": "Cepillo",
    "forbidden": [
      "Dientes",
      "Pelo",
      "Peinar",
      "Pasta",
      "Boca"
    ]
  },
  {
    "cat": "comida",
    "word": "Pizza",
    "forbidden": [
      "Queso",
      "Italiana",
      "Masa",
      "Pepperoni",
      "Horno"
    ]
  },
  {
    "cat": "comida",
    "word": "Hamburguesa",
    "forbidden": [
      "Carne",
      "Pan",
      "Papas",
      "McDonalds",
      "Comida Rápida"
    ]
  },
  {
    "cat": "comida",
    "word": "Helado",
    "forbidden": [
      "Frío",
      "Cono",
      "Postre",
      "Derretir",
      "Sabores"
    ]
  },
  {
    "cat": "comida",
    "word": "Sushi",
    "forbidden": [
      "Arroz",
      "Pescado",
      "Japón",
      "Crudo",
      "Palillos"
    ]
  },
  {
    "cat": "comida",
    "word": "Empanada",
    "forbidden": [
      "Freír",
      "Masa",
      "Relleno",
      "Carne",
      "Ají"
    ]
  },
  {
    "cat": "comida",
    "word": "Tortilla de maíz",
    "forbidden": [
      "Maíz",
      "Queso",
      "Desayuno",
      "Asar",
      "Mantequilla"
    ]
  },
  {
    "cat": "comida",
    "word": "Queso",
    "forbidden": [
      "Leche",
      "Vaca",
      "Ratón",
      "Amarillo",
      "Derretir"
    ]
  },
  {
    "cat": "comida",
    "word": "Leche",
    "forbidden": [
      "Vaca",
      "Blanca",
      "Líquido",
      "Beber",
      "Cereal"
    ]
  },
  {
    "cat": "comida",
    "word": "Café",
    "forbidden": [
      "Café negro",
      "Mañana",
      "Despertar",
      "Taza",
      "Bebida"
    ]
  },
  {
    "cat": "comida",
    "word": "Cerveza",
    "forbidden": [
      "Alcohol",
      "Bebida",
      "Lata",
      "Botella",
      "Fiesta"
    ]
  },
  {
    "cat": "comida",
    "word": "Vino",
    "forbidden": [
      "Uva",
      "Copa",
      "Rojo",
      "Blanco",
      "Brindis"
    ]
  },
  {
    "cat": "comida",
    "word": "Manzana",
    "forbidden": [
      "Roja",
      "Fruta",
      "Árbol",
      "Eva",
      "Blanca Nieves"
    ]
  },
  {
    "cat": "comida",
    "word": "Banano",
    "forbidden": [
      "Mono",
      "Amarillo",
      "Fruta",
      "Cáscara",
      "Potasio"
    ]
  },
  {
    "cat": "comida",
    "word": "Huevo",
    "forbidden": [
      "Gallina",
      "Frito",
      "Revuelto",
      "Blanco",
      "Yema"
    ]
  },
  {
    "cat": "comida",
    "word": "Chocolate",
    "forbidden": [
      "Dulce",
      "Cacao",
      "Café",
      "Leche",
      "Derretir"
    ]
  },
  {
    "cat": "comida",
    "word": "Tacos",
    "forbidden": [
      "México",
      "Tortilla",
      "Picante",
      "Carne",
      "Comida"
    ]
  },
  {
    "cat": "comida",
    "word": "Ensalada",
    "forbidden": [
      "Lechuga",
      "Verde",
      "Sana",
      "Tomate",
      "Vegetales"
    ]
  },
  {
    "cat": "comida",
    "word": "Sopa",
    "forbidden": [
      "Cuchara",
      "Caliente",
      "Líquido",
      "Caldo",
      "Enfermo"
    ]
  },
  {
    "cat": "comida",
    "word": "Galleta",
    "forbidden": [
      "Dulce",
      "Horno",
      "Chips",
      "Chocolate",
      "Comer"
    ]
  },
  {
    "cat": "cine",
    "word": "Harry Potter",
    "forbidden": [
      "Magia",
      "Varita",
      "Cicatriz",
      "Gafas",
      "Hogwarts"
    ]
  },
  {
    "cat": "cine",
    "word": "Star Wars",
    "forbidden": [
      "Espacio",
      "Jedi",
      "Sable",
      "Darth Vader",
      "Galaxia"
    ]
  },
  {
    "cat": "cine",
    "word": "Spiderman",
    "forbidden": [
      "Araña",
      "Peter Parker",
      "Telaraña",
      "Rojo",
      "Marvel"
    ]
  },
  {
    "cat": "cine",
    "word": "Batman",
    "forbidden": [
      "Murciélago",
      "Ciudad Gótica",
      "Noche",
      "Joker",
      "Bruce Wayne"
    ]
  },
  {
    "cat": "cine",
    "word": "Titanic",
    "forbidden": [
      "Barco",
      "Hundir",
      "Hielo",
      "Jack",
      "Rose"
    ]
  },
  {
    "cat": "cine",
    "word": "Shrek",
    "forbidden": [
      "Ogro",
      "Verde",
      "Burro",
      "Princesa",
      "Pantano"
    ]
  },
  {
    "cat": "cine",
    "word": "Toy Story",
    "forbidden": [
      "Juguetes",
      "Woody",
      "Buzz",
      "Vaquero",
      "Animación"
    ]
  },
  {
    "cat": "cine",
    "word": "El Rey León",
    "forbidden": [
      "Simba",
      "Mufasa",
      "África",
      "Animales",
      "Disney"
    ]
  },
  {
    "cat": "cine",
    "word": "Los Simpson",
    "forbidden": [
      "Amarillos",
      "Homero",
      "Bart",
      "Animada",
      "Televisión"
    ]
  },
  {
    "cat": "cine",
    "word": "Stranger Things",
    "forbidden": [
      "Niños",
      "Monstruo",
      "Ochenta",
      "Netflix",
      "Poderes"
    ]
  },
  {
    "cat": "cine",
    "word": "Game of Thrones",
    "forbidden": [
      "Dragones",
      "Rey",
      "Trono",
      "Hielo",
      "HBO"
    ]
  },
  {
    "cat": "cine",
    "word": "Matrix",
    "forbidden": [
      "Pastilla",
      "Keanu Reeves",
      "Simulación",
      "Verde",
      "Neo"
    ]
  },
  {
    "cat": "cine",
    "word": "Avengers",
    "forbidden": [
      "Marvel",
      "Superhéroes",
      "Iron Man",
      "Capitán América",
      "Thanos"
    ]
  },
  {
    "cat": "cine",
    "word": "Jurassic Park",
    "forbidden": [
      "Dinosaurios",
      "Isla",
      "T-Rex",
      "Parque",
      "Fósil"
    ]
  },
  {
    "cat": "cine",
    "word": "El Señor de los Anillos",
    "forbidden": [
      "Frodo",
      "Magia",
      "Hobbit",
      "Gollum",
      "Libro"
    ]
  },
  {
    "cat": "cine",
    "word": "Breaking Bad",
    "forbidden": [
      "Química",
      "Drogas",
      "Walter White",
      "Profesor",
      "Dinero"
    ]
  },
  {
    "cat": "cine",
    "word": "Avatar",
    "forbidden": [
      "Azules",
      "Planeta",
      "James Cameron",
      "Naturaleza",
      "Película"
    ]
  },
  {
    "cat": "cine",
    "word": "La Casa de Papel",
    "forbidden": [
      "Robo",
      "Máscara",
      "España",
      "Banco",
      "Profesor"
    ]
  },
  {
    "cat": "cine",
    "word": "El Juego del Calamar",
    "forbidden": [
      "Corea",
      "Juegos",
      "Supervivencia",
      "Dinero",
      "Muñeca"
    ]
  },
  {
    "cat": "cine",
    "word": "Voldemort",
    "forbidden": [
      "Villano",
      "Nariz",
      "Malo",
      "Magia",
      "Harry Potter"
    ]
  },
  {
    "cat": "internet",
    "word": "Google",
    "forbidden": [
      "Buscador",
      "Internet",
      "Buscar",
      "Web",
      "Página"
    ]
  },
  {
    "cat": "internet",
    "word": "YouTube",
    "forbidden": [
      "Videos",
      "Ver",
      "Canal",
      "Suscribirse",
      "Play"
    ]
  },
  {
    "cat": "internet",
    "word": "TikTok",
    "forbidden": [
      "Videos",
      "Bailes",
      "Cortos",
      "Red Social",
      "Scroll"
    ]
  },
  {
    "cat": "internet",
    "word": "Instagram",
    "forbidden": [
      "Fotos",
      "Historias",
      "Likes",
      "Red Social",
      "Filtros"
    ]
  },
  {
    "cat": "internet",
    "word": "WhatsApp",
    "forbidden": [
      "Mensajes",
      "Chat",
      "Verde",
      "Llamar",
      "Grupos"
    ]
  },
  {
    "cat": "internet",
    "word": "wifi",
    "forbidden": [
      "Internet",
      "Conexión",
      "Contraseña",
      "Inalámbrico",
      "Señal"
    ]
  },
  {
    "cat": "internet",
    "word": "Bluetooth",
    "forbidden": [
      "Conectar",
      "Audífonos",
      "Inalámbrico",
      "Celular",
      "Emparejar"
    ]
  },
  {
    "cat": "internet",
    "word": "Hacker",
    "forbidden": [
      "Computadora",
      "Robar",
      "Contraseñas",
      "Código",
      "Virus"
    ]
  },
  {
    "cat": "internet",
    "word": "Virus",
    "forbidden": [
      "Computadora",
      "Enfermo",
      "Dañar",
      "Antivirus",
      "Troyano"
    ]
  },
  {
    "cat": "internet",
    "word": "Influencer",
    "forbidden": [
      "Famoso",
      "Seguidores",
      "Redes",
      "Marcas",
      "Fotos"
    ]
  },
  {
    "cat": "internet",
    "word": "Meme",
    "forbidden": [
      "Chiste",
      "Imagen",
      "Risa",
      "Internet",
      "Compartir"
    ]
  },
  {
    "cat": "internet",
    "word": "Emoji",
    "forbidden": [
      "Carita",
      "Mensaje",
      "Emoción",
      "Amarillo",
      "WhatsApp"
    ]
  },
  {
    "cat": "internet",
    "word": "Streamer",
    "forbidden": [
      "En Vivo",
      "Twitch",
      "Jugar",
      "Videos",
      "Cámara"
    ]
  },
  {
    "cat": "internet",
    "word": "Videojuego",
    "forbidden": [
      "Consola",
      "Jugar",
      "Control",
      "Gamer",
      "Pantalla"
    ]
  },
  {
    "cat": "internet",
    "word": "PlayStation",
    "forbidden": [
      "Consola",
      "Jugar",
      "Sony",
      "Control",
      "Videojuegos"
    ]
  },
  {
    "cat": "internet",
    "word": "Netflix",
    "forbidden": [
      "Series",
      "Películas",
      "Suscripción",
      "Ver",
      "Televisor"
    ]
  },
  {
    "cat": "internet",
    "word": "Spotify",
    "forbidden": [
      "Música",
      "Escuchar",
      "Canciones",
      "Lista de reproducción",
      "Podcast"
    ]
  },
  {
    "cat": "internet",
    "word": "Twitter",
    "forbidden": [
      "X",
      "Mensajes",
      "Pájaro",
      "Hilo",
      "Tendencia"
    ]
  },
  {
    "cat": "internet",
    "word": "Buscador",
    "forbidden": [
      "Internet",
      "Google",
      "Preguntar",
      "Escribir",
      "Resultados"
    ]
  },
  {
    "cat": "internet",
    "word": "Programador",
    "forbidden": [
      "Código",
      "Computadora",
      "Escribir",
      "Software",
      "Hacker"
    ]
  },
  {
    "cat": "familia",
    "word": "Mamá",
    "forbidden": [
      "Madre",
      "Hijos",
      "Dar a luz",
      "Mujer",
      "Casa"
    ]
  },
  {
    "cat": "familia",
    "word": "Papá",
    "forbidden": [
      "Padre",
      "Hijos",
      "Hombre",
      "Familia",
      "Esposo"
    ]
  },
  {
    "cat": "familia",
    "word": "Abuelo",
    "forbidden": [
      "Viejo",
      "Papá",
      "Canas",
      "Edad",
      "Familia"
    ]
  },
  {
    "cat": "familia",
    "word": "Hermano",
    "forbidden": [
      "Familia",
      "Sangre",
      "Mayor",
      "Menor",
      "Compartir"
    ]
  },
  {
    "cat": "familia",
    "word": "Bebé",
    "forbidden": [
      "Llorar",
      "Pañal",
      "Nacer",
      "Pequeño",
      "Cuna"
    ]
  },
  {
    "cat": "familia",
    "word": "Mascota",
    "forbidden": [
      "Perro",
      "Gato",
      "Animal",
      "Casa",
      "Cuidar"
    ]
  },
  {
    "cat": "familia",
    "word": "Perro",
    "forbidden": [
      "Ladrar",
      "Mascota",
      "Hueso",
      "Pasear",
      "Guau"
    ]
  },
  {
    "cat": "familia",
    "word": "Gato",
    "forbidden": [
      "Miau",
      "Mascota",
      "Ratón",
      "Ronronear",
      "Felino"
    ]
  },
  {
    "cat": "familia",
    "word": "Casa",
    "forbidden": [
      "Vivir",
      "Hogar",
      "Techo",
      "Puerta",
      "Familia"
    ]
  },
  {
    "cat": "familia",
    "word": "Colegio",
    "forbidden": [
      "Estudiar",
      "Profesor",
      "Clases",
      "Aprender",
      "Alumnos"
    ]
  },
  {
    "cat": "familia",
    "word": "Universidad",
    "forbidden": [
      "Carrera",
      "Estudiar",
      "Grado",
      "Profesión",
      "Campus"
    ]
  },
  {
    "cat": "familia",
    "word": "Trabajo",
    "forbidden": [
      "Dinero",
      "Jefe",
      "Oficina",
      "Labor",
      "Horario"
    ]
  },
  {
    "cat": "familia",
    "word": "Jefe",
    "forbidden": [
      "Trabajo",
      "Mandar",
      "Despedir",
      "Sueldo",
      "Oficina"
    ]
  },
  {
    "cat": "familia",
    "word": "Vacaciones",
    "forbidden": [
      "Descansar",
      "Viajar",
      "Playa",
      "Trabajo",
      "Días"
    ]
  },
  {
    "cat": "familia",
    "word": "Cumpleaños",
    "forbidden": [
      "Fiesta",
      "Regalo",
      "Pastel",
      "Edad",
      "Celebrar"
    ]
  },
  {
    "cat": "familia",
    "word": "Médico",
    "forbidden": [
      "Enfermo",
      "Hospital",
      "Curar",
      "Doctor",
      "Salud"
    ]
  },
  {
    "cat": "familia",
    "word": "Policía",
    "forbidden": [
      "Ladrón",
      "Arma",
      "Arresto",
      "Patrulla",
      "Seguridad"
    ]
  },
  {
    "cat": "familia",
    "word": "Bombero",
    "forbidden": [
      "Fuego",
      "Agua",
      "Apagar",
      "Manguera",
      "Emergencia"
    ]
  },
  {
    "cat": "familia",
    "word": "Vecino",
    "forbidden": [
      "Barrio",
      "Casa",
      "Puerta",
      "Cerca",
      "Persona"
    ]
  },
  {
    "cat": "familia",
    "word": "Amigo",
    "forbidden": [
      "Compañero",
      "Confianza",
      "Persona",
      "Conocer",
      "Lealtad"
    ]
  },
  {
    "cat": "general",
    "word": "Mochila",
    "forbidden": [
      "Libros",
      "Espalda",
      "Viaje",
      "Cargar",
      "Cremallera"
    ]
  },
  {
    "cat": "general",
    "word": "Paraguas",
    "forbidden": [
      "Lluvia",
      "Agua",
      "Abrir",
      "Tormenta",
      "Mojar"
    ]
  },
  {
    "cat": "general",
    "word": "Escalera",
    "forbidden": [
      "Subir",
      "Bajar",
      "Peldaños",
      "Piso",
      "Altura"
    ]
  },
  {
    "cat": "general",
    "word": "Ventana",
    "forbidden": [
      "Vidrio",
      "Casa",
      "Mirar",
      "Abrir",
      "Cortina"
    ]
  },
  {
    "cat": "general",
    "word": "Puerta",
    "forbidden": [
      "Entrada",
      "Casa",
      "Abrir",
      "Cerradura",
      "Salir"
    ]
  },
  {
    "cat": "general",
    "word": "Almohada",
    "forbidden": [
      "Dormir",
      "Cama",
      "Cabeza",
      "Suave",
      "Noche"
    ]
  },
  {
    "cat": "general",
    "word": "Cobija",
    "forbidden": [
      "Frío",
      "Cama",
      "Dormir",
      "Calor",
      "Manta"
    ]
  },
  {
    "cat": "general",
    "word": "Linterna",
    "forbidden": [
      "Luz",
      "Oscuridad",
      "Pilas",
      "Camping",
      "Iluminar"
    ]
  },
  {
    "cat": "general",
    "word": "Martillo",
    "forbidden": [
      "Clavo",
      "Golpear",
      "Herramienta",
      "Construcción",
      "Madera"
    ]
  },
  {
    "cat": "general",
    "word": "Destornillador",
    "forbidden": [
      "Tornillo",
      "Herramienta",
      "Girar",
      "Phillips",
      "Reparar"
    ]
  },
  {
    "cat": "general",
    "word": "Regla",
    "forbidden": [
      "Medir",
      "Centímetros",
      "Línea",
      "Colegio",
      "Longitud"
    ]
  },
  {
    "cat": "general",
    "word": "Cuaderno",
    "forbidden": [
      "Hojas",
      "Escribir",
      "Colegio",
      "Notas",
      "Lápiz"
    ]
  },
  {
    "cat": "general",
    "word": "Lápiz",
    "forbidden": [
      "Escribir",
      "Grafito",
      "Borrador",
      "Punta",
      "Colegio"
    ]
  },
  {
    "cat": "general",
    "word": "Borrador",
    "forbidden": [
      "Lápiz",
      "Goma",
      "Borrar",
      "Colegio",
      "Escribir"
    ]
  },
  {
    "cat": "general",
    "word": "Pizarra",
    "forbidden": [
      "Tiza",
      "Colegio",
      "Escribir",
      "Clase",
      "Negra"
    ]
  },
  {
    "cat": "general",
    "word": "Escritorio",
    "forbidden": [
      "Mesa",
      "Computador",
      "Oficina",
      "Silla",
      "Trabajar"
    ]
  },
  {
    "cat": "general",
    "word": "Silla",
    "forbidden": [
      "Sentarse",
      "Mesa",
      "Espalda",
      "Cuatro patas",
      "Mueble"
    ]
  },
  {
    "cat": "general",
    "word": "Sofá",
    "forbidden": [
      "Sala",
      "Sentarse",
      "Cojines",
      "Televisión",
      "Mueble"
    ]
  },
  {
    "cat": "general",
    "word": "Alfombra",
    "forbidden": [
      "Piso",
      "Casa",
      "Tapete",
      "Caminar",
      "Decoración"
    ]
  },
  {
    "cat": "general",
    "word": "Cortina",
    "forbidden": [
      "Ventana",
      "Tela",
      "Casa",
      "Privacidad",
      "Abrir"
    ]
  },
  {
    "cat": "general",
    "word": "Vela",
    "forbidden": [
      "Fuego",
      "Cera",
      "Luz",
      "Cumpleaños",
      "Encender"
    ]
  },
  {
    "cat": "general",
    "word": "Fósforo",
    "forbidden": [
      "Fuego",
      "Caja",
      "Encender",
      "Cerilla",
      "Humo"
    ]
  },
  {
    "cat": "general",
    "word": "Parlante",
    "forbidden": [
      "Música",
      "Sonido",
      "Bluetooth",
      "Audio",
      "Bocina"
    ]
  },
  {
    "cat": "general",
    "word": "Auriculares",
    "forbidden": [
      "Música",
      "Oídos",
      "Escuchar",
      "Cable",
      "Bluetooth"
    ]
  },
  {
    "cat": "general",
    "word": "Cargador",
    "forbidden": [
      "Celular",
      "Batería",
      "Cable",
      "Electricidad",
      "Conectar"
    ]
  },
  {
    "cat": "general",
    "word": "Enchufe",
    "forbidden": [
      "Electricidad",
      "Pared",
      "Tomacorriente",
      "Cable",
      "Conectar"
    ]
  },
  {
    "cat": "general",
    "word": "Ventilador",
    "forbidden": [
      "Aire",
      "Calor",
      "Aspas",
      "Girar",
      "Enfriar"
    ]
  },
  {
    "cat": "general",
    "word": "Nevera",
    "forbidden": [
      "Frío",
      "Comida",
      "Cocina",
      "Hielo",
      "Electrodoméstico"
    ]
  },
  {
    "cat": "general",
    "word": "Lavadora",
    "forbidden": [
      "Ropa",
      "Agua",
      "Jabón",
      "Centrifugar",
      "Casa"
    ]
  },
  {
    "cat": "general",
    "word": "Ducha",
    "forbidden": [
      "Baño",
      "Agua",
      "Bañarse",
      "Jabón",
      "Cabello"
    ]
  },
  {
    "cat": "general",
    "word": "Toalla",
    "forbidden": [
      "Secar",
      "Baño",
      "Agua",
      "Cuerpo",
      "Tela"
    ]
  },
  {
    "cat": "general",
    "word": "Peine",
    "forbidden": [
      "Cabello",
      "Peinar",
      "Púas",
      "Cabeza",
      "Cepillo"
    ]
  },
  {
    "cat": "general",
    "word": "Esponja",
    "forbidden": [
      "Lavar",
      "Agua",
      "Jabón",
      "Limpiar",
      "Cocina"
    ]
  },
  {
    "cat": "general",
    "word": "Escoba",
    "forbidden": [
      "Barrer",
      "Piso",
      "Basura",
      "Casa",
      "Limpiar"
    ]
  },
  {
    "cat": "general",
    "word": "Trapeador",
    "forbidden": [
      "Piso",
      "Agua",
      "Limpiar",
      "Balde",
      "Casa"
    ]
  },
  {
    "cat": "general",
    "word": "Balde",
    "forbidden": [
      "Agua",
      "Plástico",
      "Llenar",
      "Limpiar",
      "Asa"
    ]
  },
  {
    "cat": "general",
    "word": "Candado",
    "forbidden": [
      "Llave",
      "Cerrar",
      "Seguridad",
      "Puerta",
      "Metal"
    ]
  },
  {
    "cat": "general",
    "word": "Maleta",
    "forbidden": [
      "Viaje",
      "Ropa",
      "Aeropuerto",
      "Equipaje",
      "Cremallera"
    ]
  },
  {
    "cat": "comida",
    "word": "Tamales",
    "forbidden": [
      "Masa",
      "Hoja",
      "Pollo",
      "Desayuno",
      "Tradición"
    ]
  },
  {
    "cat": "comida",
    "word": "Avena",
    "forbidden": [
      "Leche",
      "Desayuno",
      "Cereal",
      "Bebida",
      "Canela"
    ]
  },
  {
    "cat": "comida",
    "word": "Limonada",
    "forbidden": [
      "Limón",
      "Agua",
      "Azúcar",
      "Bebida",
      "Fría"
    ]
  },
  {
    "cat": "comida",
    "word": "Mango",
    "forbidden": [
      "Fruta",
      "Amarillo",
      "Dulce",
      "Árbol",
      "Tropical"
    ]
  },
  {
    "cat": "comida",
    "word": "Piña",
    "forbidden": [
      "Fruta",
      "Tropical",
      "Corona",
      "Amarilla",
      "Ácida"
    ]
  },
  {
    "cat": "comida",
    "word": "Sandía",
    "forbidden": [
      "Fruta",
      "Roja",
      "Semillas",
      "Verano",
      "Verde"
    ]
  },
  {
    "cat": "comida",
    "word": "Fresa",
    "forbidden": [
      "Fruta",
      "Roja",
      "Pequeña",
      "Dulce",
      "Crema"
    ]
  },
  {
    "cat": "comida",
    "word": "Uva",
    "forbidden": [
      "Fruta",
      "Racimo",
      "Vino",
      "Morada",
      "Semillas"
    ]
  },
  {
    "cat": "comida",
    "word": "Naranja",
    "forbidden": [
      "Fruta",
      "Jugo",
      "Cítrica",
      "Vitamina C",
      "Árbol"
    ]
  },
  {
    "cat": "comida",
    "word": "Papaya",
    "forbidden": [
      "Fruta",
      "Naranja",
      "Semillas",
      "Tropical",
      "Desayuno"
    ]
  },
  {
    "cat": "comida",
    "word": "Maracuyá",
    "forbidden": [
      "Fruta",
      "Ácida",
      "Jugo",
      "Semillas",
      "Amarillo"
    ]
  },
  {
    "cat": "comida",
    "word": "Guayaba",
    "forbidden": [
      "Fruta",
      "Rosada",
      "Dulce",
      "Dulce de fruta",
      "Árbol"
    ]
  },
  {
    "cat": "comida",
    "word": "Natilla",
    "forbidden": [
      "Navidad",
      "Postre",
      "Canela",
      "Leche",
      "Dulce"
    ]
  },
  {
    "cat": "comida",
    "word": "Flan",
    "forbidden": [
      "Postre",
      "Huevo",
      "Caramelo",
      "Leche",
      "Molde"
    ]
  },
  {
    "cat": "comida",
    "word": "Brownie",
    "forbidden": [
      "Chocolate",
      "Postre",
      "Horno",
      "Cuadrado",
      "Dulce"
    ]
  },
  {
    "cat": "comida",
    "word": "Torta",
    "forbidden": [
      "Cumpleaños",
      "Pastel",
      "Velas",
      "Horno",
      "Crema"
    ]
  },
  {
    "cat": "comida",
    "word": "Palomitas",
    "forbidden": [
      "Maíz",
      "Cine",
      "Mantequilla",
      "Sal",
      "Estallar"
    ]
  },
  {
    "cat": "comida",
    "word": "Nachos",
    "forbidden": [
      "Maíz",
      "Queso",
      "Totopos",
      "Salsa",
      "México"
    ]
  },
  {
    "cat": "comida",
    "word": "Burrito",
    "forbidden": [
      "México",
      "Tortilla",
      "Arroz",
      "Frijoles",
      "Enrollado"
    ]
  },
  {
    "cat": "comida",
    "word": "Pasta",
    "forbidden": [
      "Italia",
      "Espagueti",
      "Salsa",
      "Harina",
      "Fideos"
    ]
  },
  {
    "cat": "comida",
    "word": "Lasaña",
    "forbidden": [
      "Pasta",
      "Capas",
      "Queso",
      "Carne",
      "Horno"
    ]
  },
  {
    "cat": "comida",
    "word": "Panqueque",
    "forbidden": [
      "Harina",
      "Desayuno",
      "Sartén",
      "Miel",
      "Redondo"
    ]
  },
  {
    "cat": "comida",
    "word": "Waffle",
    "forbidden": [
      "Desayuno",
      "Cuadrícula",
      "Harina",
      "Sirope",
      "Dulce"
    ]
  },
  {
    "cat": "comida",
    "word": "Cereal",
    "forbidden": [
      "Leche",
      "Desayuno",
      "Caja",
      "Granos",
      "Tazón"
    ]
  },
  {
    "cat": "comida",
    "word": "Yogur",
    "forbidden": [
      "Leche",
      "Frío",
      "Desayuno",
      "Probióticos",
      "Vaso"
    ]
  },
  {
    "cat": "comida",
    "word": "Gelatina",
    "forbidden": [
      "Postre",
      "Frío",
      "Temblar",
      "Molde",
      "Dulce"
    ]
  },
  {
    "cat": "comida",
    "word": "Paleta",
    "forbidden": [
      "Helado",
      "Palo",
      "Dulce",
      "Fría",
      "Caramelo"
    ]
  },
  {
    "cat": "comida",
    "word": "Churro",
    "forbidden": [
      "Frito",
      "Azúcar",
      "Masa",
      "Canela",
      "Dulce"
    ]
  },
  {
    "cat": "comida",
    "word": "Croissant",
    "forbidden": [
      "Francia",
      "Pan",
      "Mantequilla",
      "Hojaldre",
      "Desayuno"
    ]
  },
  {
    "cat": "comida",
    "word": "Ravioli",
    "forbidden": [
      "Pasta",
      "Relleno",
      "Italia",
      "Salsa",
      "Cuadrado"
    ]
  },
  {
    "cat": "cine",
    "word": "Actor",
    "forbidden": [
      "Película",
      "Personaje",
      "Cámara",
      "Hollywood",
      "Interpretar"
    ]
  },
  {
    "cat": "cine",
    "word": "Actriz",
    "forbidden": [
      "Película",
      "Personaje",
      "Cámara",
      "Hollywood",
      "Interpretar"
    ]
  },
  {
    "cat": "cine",
    "word": "Director",
    "forbidden": [
      "Película",
      "Rodaje",
      "Cámara",
      "Escena",
      "Filmar"
    ]
  },
  {
    "cat": "cine",
    "word": "Guion",
    "forbidden": [
      "Historia",
      "Diálogo",
      "Película",
      "Escribir",
      "Escena"
    ]
  },
  {
    "cat": "cine",
    "word": "Escena",
    "forbidden": [
      "Película",
      "Actores",
      "Rodaje",
      "Momento",
      "Cámara"
    ]
  },
  {
    "cat": "cine",
    "word": "Tráiler",
    "forbidden": [
      "Avance",
      "Película",
      "Video",
      "Estreno",
      "Cine"
    ]
  },
  {
    "cat": "cine",
    "word": "Estreno",
    "forbidden": [
      "Película",
      "Fecha",
      "Cine",
      "Primera vez",
      "Lanzamiento"
    ]
  },
  {
    "cat": "cine",
    "word": "Taquilla",
    "forbidden": [
      "Cine",
      "Entradas",
      "Dinero",
      "Película",
      "Recaudo"
    ]
  },
  {
    "cat": "cine",
    "word": "Óscar",
    "forbidden": [
      "Premio",
      "Estatuilla",
      "Hollywood",
      "Academia",
      "Cine"
    ]
  },
  {
    "cat": "cine",
    "word": "Proyector",
    "forbidden": [
      "Pantalla",
      "Película",
      "Luz",
      "Sala",
      "Imagen"
    ]
  },
  {
    "cat": "cine",
    "word": "Subtítulos",
    "forbidden": [
      "Texto",
      "Idioma",
      "Pantalla",
      "Diálogo",
      "Traducir"
    ]
  },
  {
    "cat": "cine",
    "word": "Doblaje",
    "forbidden": [
      "Voz",
      "Idioma",
      "Película",
      "Actores",
      "Audio"
    ]
  },
  {
    "cat": "cine",
    "word": "Villano",
    "forbidden": [
      "Malo",
      "Héroe",
      "Enemigo",
      "Película",
      "Malvado"
    ]
  },
  {
    "cat": "cine",
    "word": "Héroe",
    "forbidden": [
      "Bueno",
      "Villano",
      "Salvar",
      "Personaje",
      "Poderes"
    ]
  },
  {
    "cat": "cine",
    "word": "Superhéroe",
    "forbidden": [
      "Capa",
      "Poderes",
      "Héroe",
      "Marvel",
      "DC"
    ]
  },
  {
    "cat": "cine",
    "word": "Comedia",
    "forbidden": [
      "Risa",
      "Humor",
      "Película",
      "Chistes",
      "Género"
    ]
  },
  {
    "cat": "cine",
    "word": "Terror",
    "forbidden": [
      "Miedo",
      "Monstruo",
      "Susto",
      "Película",
      "Oscuridad"
    ]
  },
  {
    "cat": "cine",
    "word": "Romance",
    "forbidden": [
      "Amor",
      "Pareja",
      "Beso",
      "Película",
      "Corazón"
    ]
  },
  {
    "cat": "cine",
    "word": "Acción",
    "forbidden": [
      "Peleas",
      "Explosiones",
      "Héroe",
      "Película",
      "Adrenalina"
    ]
  },
  {
    "cat": "cine",
    "word": "Animación",
    "forbidden": [
      "Dibujos",
      "Personajes",
      "Película",
      "Caricatura",
      "Digital"
    ]
  },
  {
    "cat": "cine",
    "word": "Documental",
    "forbidden": [
      "Real",
      "Historia",
      "Información",
      "Cámara",
      "Película"
    ]
  },
  {
    "cat": "cine",
    "word": "Secuela",
    "forbidden": [
      "Segunda",
      "Película",
      "Continuación",
      "Saga",
      "Historia"
    ]
  },
  {
    "cat": "cine",
    "word": "Remake",
    "forbidden": [
      "Nueva versión",
      "Película",
      "Original",
      "Rehacer",
      "Adaptación"
    ]
  },
  {
    "cat": "cine",
    "word": "Saga",
    "forbidden": [
      "Películas",
      "Historia",
      "Secuelas",
      "Franquicia",
      "Capítulos"
    ]
  },
  {
    "cat": "cine",
    "word": "Franquicia",
    "forbidden": [
      "Saga",
      "Marca",
      "Películas",
      "Personajes",
      "Serie"
    ]
  },
  {
    "cat": "cine",
    "word": "Cortometraje",
    "forbidden": [
      "Corto",
      "Película",
      "Minutos",
      "Historia",
      "Cine"
    ]
  },
  {
    "cat": "cine",
    "word": "Cineasta",
    "forbidden": [
      "Director",
      "Película",
      "Rodaje",
      "Cámara",
      "Filmación"
    ]
  },
  {
    "cat": "cine",
    "word": "Guionista",
    "forbidden": [
      "Guion",
      "Escribir",
      "Diálogo",
      "Película",
      "Historia"
    ]
  },
  {
    "cat": "cine",
    "word": "Productor",
    "forbidden": [
      "Dinero",
      "Película",
      "Producción",
      "Rodaje",
      "Estudio"
    ]
  },
  {
    "cat": "cine",
    "word": "Casting",
    "forbidden": [
      "Audición",
      "Actores",
      "Personajes",
      "Prueba",
      "Director"
    ]
  },
  {
    "cat": "cine",
    "word": "Audición",
    "forbidden": [
      "Prueba",
      "Actor",
      "Casting",
      "Papel",
      "Personaje"
    ]
  },
  {
    "cat": "cine",
    "word": "Fotograma",
    "forbidden": [
      "Imagen",
      "Película",
      "Cuadro",
      "Cámara",
      "Video"
    ]
  },
  {
    "cat": "cine",
    "word": "Plano",
    "forbidden": [
      "Cámara",
      "Escena",
      "Filmación",
      "Imagen",
      "Encuadre"
    ]
  },
  {
    "cat": "cine",
    "word": "Maquillaje",
    "forbidden": [
      "Actor",
      "Cara",
      "Cine",
      "Caracterización",
      "Pintura"
    ]
  },
  {
    "cat": "cine",
    "word": "Vestuario",
    "forbidden": [
      "Ropa",
      "Actor",
      "Personaje",
      "Cine",
      "Traje"
    ]
  },
  {
    "cat": "cine",
    "word": "Claqueta",
    "forbidden": [
      "Rodaje",
      "Cámara",
      "Acción",
      "Director",
      "Escena"
    ]
  },
  {
    "cat": "cine",
    "word": "Cinematografía",
    "forbidden": [
      "Imagen",
      "Cámara",
      "Luz",
      "Película",
      "Director"
    ]
  },
  {
    "cat": "cine",
    "word": "Montaje",
    "forbidden": [
      "Editar",
      "Cortes",
      "Película",
      "Video",
      "Escenas"
    ]
  },
  {
    "cat": "internet",
    "word": "Router",
    "forbidden": [
      "Internet",
      "Red",
      "Señal",
      "Conexión",
      "Antena"
    ]
  },
  {
    "cat": "internet",
    "word": "Contraseña",
    "forbidden": [
      "Clave",
      "Cuenta",
      "Seguridad",
      "Login",
      "Acceso"
    ]
  },
  {
    "cat": "internet",
    "word": "Usuario",
    "forbidden": [
      "Cuenta",
      "Nombre",
      "Perfil",
      "Login",
      "Persona"
    ]
  },
  {
    "cat": "internet",
    "word": "Perfil",
    "forbidden": [
      "Cuenta",
      "Foto",
      "Usuario",
      "Red social",
      "Información"
    ]
  },
  {
    "cat": "internet",
    "word": "Comentario",
    "forbidden": [
      "Escribir",
      "Publicación",
      "Opinión",
      "Red social",
      "Texto"
    ]
  },
  {
    "cat": "internet",
    "word": "Publicación",
    "forbidden": [
      "Red social",
      "Foto",
      "Texto",
      "Compartir",
      "Perfil"
    ]
  },
  {
    "cat": "internet",
    "word": "Notificación",
    "forbidden": [
      "Alerta",
      "Celular",
      "Mensaje",
      "Aviso",
      "Aplicación"
    ]
  },
  {
    "cat": "internet",
    "word": "Hashtag",
    "forbidden": [
      "Almohadilla",
      "Etiqueta",
      "Red social",
      "Tendencia",
      "Publicación"
    ]
  },
  {
    "cat": "internet",
    "word": "Reel",
    "forbidden": [
      "Instagram",
      "Video",
      "Corto",
      "Red social",
      "Deslizar"
    ]
  },
  {
    "cat": "internet",
    "word": "Podcast",
    "forbidden": [
      "Audio",
      "Episodio",
      "Micrófono",
      "Programa",
      "Spotify"
    ]
  },
  {
    "cat": "internet",
    "word": "Blog",
    "forbidden": [
      "Artículo",
      "Web",
      "Escribir",
      "Publicación",
      "Página"
    ]
  },
  {
    "cat": "internet",
    "word": "Foro",
    "forbidden": [
      "Internet",
      "Preguntas",
      "Comunidad",
      "Debate",
      "Usuarios"
    ]
  },
  {
    "cat": "internet",
    "word": "Chat",
    "forbidden": [
      "Mensaje",
      "Conversación",
      "Internet",
      "Escribir",
      "Tiempo real"
    ]
  },
  {
    "cat": "internet",
    "word": "Videollamada",
    "forbidden": [
      "Cámara",
      "Llamada",
      "Internet",
      "Pantalla",
      "Zoom"
    ]
  },
  {
    "cat": "internet",
    "word": "Spam",
    "forbidden": [
      "Correo",
      "Publicidad",
      "Basura",
      "Mensajes",
      "Indeseado"
    ]
  },
  {
    "cat": "internet",
    "word": "Enlace",
    "forbidden": [
      "URL",
      "Página",
      "Clic",
      "Internet",
      "Dirección"
    ]
  },
  {
    "cat": "internet",
    "word": "Navegador",
    "forbidden": [
      "Chrome",
      "Web",
      "Internet",
      "Pestaña",
      "Buscar"
    ]
  },
  {
    "cat": "internet",
    "word": "Pestaña",
    "forbidden": [
      "Navegador",
      "Ventana",
      "Abrir",
      "Web",
      "Chrome"
    ]
  },
  {
    "cat": "internet",
    "word": "Traductor",
    "forbidden": [
      "Idioma",
      "Texto",
      "Palabras",
      "Interpretar",
      "Diccionario"
    ]
  },
  {
    "cat": "internet",
    "word": "Aplicación",
    "forbidden": [
      "App",
      "Celular",
      "Programa",
      "Instalar",
      "Software"
    ]
  },
  {
    "cat": "internet",
    "word": "Descarga",
    "forbidden": [
      "Archivo",
      "Internet",
      "Bajar",
      "Guardar",
      "Computador"
    ]
  },
  {
    "cat": "internet",
    "word": "Nube",
    "forbidden": [
      "Internet",
      "Archivos",
      "Guardar",
      "Servidor",
      "En línea"
    ]
  },
  {
    "cat": "internet",
    "word": "Servidor",
    "forbidden": [
      "Computador",
      "Web",
      "Datos",
      "Internet",
      "Alojamiento"
    ]
  },
  {
    "cat": "internet",
    "word": "GPS",
    "forbidden": [
      "Ubicación",
      "Mapa",
      "Satélite",
      "Ruta",
      "Celular"
    ]
  },
  {
    "cat": "internet",
    "word": "GIF",
    "forbidden": [
      "Animación",
      "Imagen",
      "Internet",
      "Bucle",
      "Video"
    ]
  },
  {
    "cat": "internet",
    "word": "Seguidor",
    "forbidden": [
      "Instagram",
      "Red social",
      "Persona",
      "Seguir",
      "Cuenta"
    ]
  },
  {
    "cat": "internet",
    "word": "Suscripción",
    "forbidden": [
      "Pagar",
      "Mensual",
      "Servicio",
      "Cuenta",
      "De pago"
    ]
  },
  {
    "cat": "internet",
    "word": "Algoritmo",
    "forbidden": [
      "Computador",
      "Datos",
      "Reglas",
      "Redes",
      "Recomendación"
    ]
  },
  {
    "cat": "internet",
    "word": "Dominio",
    "forbidden": [
      "Web",
      "Dirección",
      "Página",
      "URL",
      "Internet"
    ]
  },
  {
    "cat": "internet",
    "word": "Cookie",
    "forbidden": [
      "Navegador",
      "Web",
      "Datos",
      "Sitio",
      "Privacidad"
    ]
  },
  {
    "cat": "internet",
    "word": "Firewall",
    "forbidden": [
      "Seguridad",
      "Red",
      "Bloquear",
      "Protección",
      "Internet"
    ]
  },
  {
    "cat": "internet",
    "word": "Actualización",
    "forbidden": [
      "Software",
      "Nueva versión",
      "Aplicación",
      "Instalar",
      "Mejora"
    ]
  },
  {
    "cat": "familia",
    "word": "Hija",
    "forbidden": [
      "Padres",
      "Niña",
      "Familia",
      "Descendiente",
      "Casa"
    ]
  },
  {
    "cat": "familia",
    "word": "Hermana",
    "forbidden": [
      "Familia",
      "Misma madre",
      "Mujer",
      "Hermanos",
      "Casa"
    ]
  },
  {
    "cat": "familia",
    "word": "Abuela",
    "forbidden": [
      "Madre",
      "Anciana",
      "Nietos",
      "Familia",
      "Mamá"
    ]
  },
  {
    "cat": "familia",
    "word": "Tío",
    "forbidden": [
      "Hermano",
      "Padres",
      "Sobrino",
      "Familia",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Tía",
    "forbidden": [
      "Hermana",
      "Padres",
      "Sobrino",
      "Familia",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Primo",
    "forbidden": [
      "Familia",
      "Tío",
      "Pariente",
      "Mismo abuelo",
      "Hermano"
    ]
  },
  {
    "cat": "familia",
    "word": "Prima",
    "forbidden": [
      "Familia",
      "Tía",
      "Pariente",
      "Mismo abuelo",
      "Hermana"
    ]
  },
  {
    "cat": "familia",
    "word": "Sobrino",
    "forbidden": [
      "Tío",
      "Hermano",
      "Hijo",
      "Familia",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Sobrina",
    "forbidden": [
      "Tía",
      "Hermana",
      "Hija",
      "Familia",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Nieto",
    "forbidden": [
      "Abuelo",
      "Hijo",
      "Familia",
      "Descendiente",
      "Anciano"
    ]
  },
  {
    "cat": "familia",
    "word": "Nieta",
    "forbidden": [
      "Abuela",
      "Hija",
      "Familia",
      "Descendiente",
      "Anciana"
    ]
  },
  {
    "cat": "familia",
    "word": "Adolescente",
    "forbidden": [
      "Joven",
      "Colegio",
      "Edad",
      "Pubertad",
      "Familia"
    ]
  },
  {
    "cat": "familia",
    "word": "Esposo",
    "forbidden": [
      "Marido",
      "Pareja",
      "Hombre",
      "Matrimonio",
      "Anillo"
    ]
  },
  {
    "cat": "familia",
    "word": "Esposa",
    "forbidden": [
      "Mujer",
      "Pareja",
      "Matrimonio",
      "Anillo",
      "Marido"
    ]
  },
  {
    "cat": "familia",
    "word": "Novio",
    "forbidden": [
      "Pareja",
      "Hombre",
      "Amor",
      "Beso",
      "Relación"
    ]
  },
  {
    "cat": "familia",
    "word": "Novia",
    "forbidden": [
      "Pareja",
      "Mujer",
      "Amor",
      "Beso",
      "Relación"
    ]
  },
  {
    "cat": "familia",
    "word": "Suegro",
    "forbidden": [
      "Esposo",
      "Padre",
      "Pareja",
      "Familia",
      "Yerno"
    ]
  },
  {
    "cat": "familia",
    "word": "Suegra",
    "forbidden": [
      "Esposa",
      "Madre",
      "Pareja",
      "Familia",
      "Nuera"
    ]
  },
  {
    "cat": "familia",
    "word": "Yerno",
    "forbidden": [
      "Esposo",
      "Hija",
      "Suegro",
      "Familia",
      "Matrimonio"
    ]
  },
  {
    "cat": "familia",
    "word": "Nuera",
    "forbidden": [
      "Esposa",
      "Hijo",
      "Suegra",
      "Familia",
      "Matrimonio"
    ]
  },
  {
    "cat": "familia",
    "word": "Cuñado",
    "forbidden": [
      "Hermana",
      "Esposa",
      "Hermano",
      "Familia",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Cuñada",
    "forbidden": [
      "Hermano",
      "Esposa",
      "Hermana",
      "Familia",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Gemelo",
    "forbidden": [
      "Igual",
      "Hermano",
      "Nacimiento",
      "Dos",
      "Parecido"
    ]
  },
  {
    "cat": "familia",
    "word": "Bautizo",
    "forbidden": [
      "Iglesia",
      "Bebé",
      "Agua",
      "Ceremonia",
      "Padrinos"
    ]
  },
  {
    "cat": "familia",
    "word": "Boda",
    "forbidden": [
      "Matrimonio",
      "Novios",
      "Iglesia",
      "Anillos",
      "Fiesta"
    ]
  },
  {
    "cat": "familia",
    "word": "Aniversario",
    "forbidden": [
      "Pareja",
      "Fecha",
      "Años",
      "Celebración",
      "Matrimonio"
    ]
  },
  {
    "cat": "familia",
    "word": "Regalo",
    "forbidden": [
      "Cumpleaños",
      "Caja",
      "Sorpresa",
      "Dar",
      "Navidad"
    ]
  },
  {
    "cat": "familia",
    "word": "Padrino",
    "forbidden": [
      "Bautizo",
      "Madrina",
      "Ceremonia",
      "Ahijado",
      "Familia"
    ]
  },
  {
    "cat": "familia",
    "word": "Madrina",
    "forbidden": [
      "Bautizo",
      "Padrino",
      "Ceremonia",
      "Ahijada",
      "Familia"
    ]
  },
  {
    "cat": "familia",
    "word": "Pariente",
    "forbidden": [
      "Familia",
      "Sangre",
      "Tío",
      "Primo",
      "Persona"
    ]
  },
  {
    "cat": "familia",
    "word": "Cuidador",
    "forbidden": [
      "Cuidar",
      "Persona",
      "Ayuda",
      "Casa",
      "Responsable"
    ]
  },
  {
    "cat": "familia",
    "word": "Tutor",
    "forbidden": [
      "Estudio",
      "Responsable",
      "Colegio",
      "Aprender",
      "Adulto"
    ]
  },
  {
    "cat": "familia",
    "word": "Hogar",
    "forbidden": [
      "Casa",
      "Familia",
      "Vivir",
      "Techo",
      "Lugar"
    ]
  },
  {
    "cat": "familia",
    "word": "Parentesco",
    "forbidden": [
      "Familia",
      "Relación",
      "Sangre",
      "Pariente",
      "Vínculo"
    ]
  },
  {
    "cat": "familia",
    "word": "Generación",
    "forbidden": [
      "Familia",
      "Años",
      "Abuelos",
      "Padres",
      "Hijos"
    ]
  },
  {
    "cat": "familia",
    "word": "Hermanastro",
    "forbidden": [
      "Hermano",
      "Padre",
      "Madre",
      "Familia",
      "Medio"
    ]
  },
  {
    "cat": "familia",
    "word": "Padrastro",
    "forbidden": [
      "Madre",
      "Pareja",
      "Hijo",
      "Familia",
      "Esposo"
    ]
  },
  {
    "cat": "familia",
    "word": "Madrastra",
    "forbidden": [
      "Padre",
      "Pareja",
      "Hija",
      "Familia",
      "Esposa"
    ]
  },
  {
    "cat": "general",
    "word": "Brújula",
    "forbidden": [
      "Norte",
      "Dirección",
      "Mapa",
      "Orientación",
      "Aguja"
    ]
  },
  {
    "cat": "general",
    "word": "Botella",
    "forbidden": [
      "Agua",
      "Vidrio",
      "Plástico",
      "Beber",
      "Tapa"
    ]
  },
  {
    "cat": "general",
    "word": "Termómetro",
    "forbidden": [
      "Temperatura",
      "Grados",
      "Fiebre",
      "Calor",
      "Mercurio"
    ]
  },
  {
    "cat": "general",
    "word": "Calendario",
    "forbidden": [
      "Fecha",
      "Mes",
      "Año",
      "Día",
      "Agenda"
    ]
  },
  {
    "cat": "general",
    "word": "Imán",
    "forbidden": [
      "Metal",
      "Atraer",
      "Fuerza",
      "Polo",
      "Nevera"
    ]
  },
  {
    "cat": "general",
    "word": "Silbato",
    "forbidden": [
      "Sonido",
      "Soplar",
      "Árbitro",
      "Boca",
      "Agudo"
    ]
  },
  {
    "cat": "general",
    "word": "Telescopio",
    "forbidden": [
      "Estrellas",
      "Espacio",
      "Lente",
      "Astronomía",
      "Observar"
    ]
  },
  {
    "cat": "general",
    "word": "Micrófono",
    "forbidden": [
      "Voz",
      "Cantar",
      "Sonido",
      "Grabar",
      "Cable"
    ]
  },
  {
    "cat": "general",
    "word": "Batería",
    "forbidden": [
      "Energía",
      "Carga",
      "Electricidad",
      "Celular",
      "Pilas"
    ]
  },
  {
    "cat": "general",
    "word": "Candela",
    "forbidden": [
      "Fuego",
      "Luz",
      "Cera",
      "Llama",
      "Encender"
    ]
  },
  {
    "cat": "comida",
    "word": "Mandarina",
    "forbidden": [
      "Naranja",
      "Fruta",
      "Cáscara",
      "Jugo",
      "Gajos"
    ]
  },
  {
    "cat": "comida",
    "word": "Pera",
    "forbidden": [
      "Fruta",
      "Verde",
      "Dulce",
      "Jugo",
      "Árbol"
    ]
  },
  {
    "cat": "comida",
    "word": "Ciruela",
    "forbidden": [
      "Fruta",
      "Morada",
      "Semilla",
      "Dulce",
      "Árbol"
    ]
  },
  {
    "cat": "comida",
    "word": "Durazno",
    "forbidden": [
      "Fruta",
      "Pelusa",
      "Hueso",
      "Dulce",
      "Naranja"
    ]
  },
  {
    "cat": "comida",
    "word": "Cebolla",
    "forbidden": [
      "Lágrimas",
      "Cocina",
      "Blanca",
      "Morada",
      "Capas"
    ]
  },
  {
    "cat": "comida",
    "word": "Tomate",
    "forbidden": [
      "Rojo",
      "Ensalada",
      "Salsa",
      "Verdura",
      "Semillas"
    ]
  },
  {
    "cat": "comida",
    "word": "Zanahoria",
    "forbidden": [
      "Naranja",
      "Conejo",
      "Verdura",
      "Raíz",
      "Ensalada"
    ]
  },
  {
    "cat": "comida",
    "word": "Lechuga",
    "forbidden": [
      "Ensalada",
      "Verde",
      "Hoja",
      "Verdura",
      "Tomate"
    ]
  },
  {
    "cat": "comida",
    "word": "Pepino",
    "forbidden": [
      "Verde",
      "Ensalada",
      "Verdura",
      "Largo",
      "Fresco"
    ]
  },
  {
    "cat": "comida",
    "word": "Calabaza",
    "forbidden": [
      "Naranja",
      "Halloween",
      "Verdura",
      "Semillas",
      "Crema"
    ]
  },
  {
    "cat": "comida",
    "word": "Lenteja",
    "forbidden": [
      "Legumbre",
      "Sopa",
      "Roja",
      "Grano",
      "Comida"
    ]
  },
  {
    "cat": "comida",
    "word": "Frijol",
    "forbidden": [
      "Legumbre",
      "Sopa",
      "Rojo",
      "Grano",
      "Comida"
    ]
  },
  {
    "cat": "comida",
    "word": "Garbanzo",
    "forbidden": [
      "Legumbre",
      "Hummus",
      "Grano",
      "Beige",
      "Sopa"
    ]
  },
  {
    "cat": "comida",
    "word": "Remolacha",
    "forbidden": [
      "Roja",
      "Verdura",
      "Raíz",
      "Ensalada",
      "Jugo"
    ]
  },
  {
    "cat": "cine",
    "word": "Inception",
    "forbidden": [
      "Sueño",
      "Leonardo",
      "Mente",
      "Película",
      "Realidad"
    ]
  },
  {
    "cat": "cine",
    "word": "Gladiador",
    "forbidden": [
      "Roma",
      "Coliseo",
      "Guerrero",
      "Russell",
      "Arena"
    ]
  },
  {
    "cat": "cine",
    "word": "Terminator",
    "forbidden": [
      "Robot",
      "Futuro",
      "Arnold",
      "Máquina",
      "Cyborg"
    ]
  },
  {
    "cat": "cine",
    "word": "Rocky",
    "forbidden": [
      "Boxeo",
      "Pelea",
      "Balboa",
      "Ring",
      "Guantes"
    ]
  },
  {
    "cat": "cine",
    "word": "Coco",
    "forbidden": [
      "México",
      "Música",
      "Familia",
      "Muertos",
      "Miguel"
    ]
  },
  {
    "cat": "cine",
    "word": "Moana",
    "forbidden": [
      "Océano",
      "Isla",
      "Disney",
      "Maui",
      "Princesa"
    ]
  },
  {
    "cat": "cine",
    "word": "Interestelar",
    "forbidden": [
      "Espacio",
      "Nolan",
      "Planetas",
      "Astronauta",
      "Tiempo"
    ]
  },
  {
    "cat": "cine",
    "word": "Parasite",
    "forbidden": [
      "Corea",
      "Familia",
      "Casa",
      "Óscar",
      "Película"
    ]
  },
  {
    "cat": "cine",
    "word": "Mulán",
    "forbidden": [
      "China",
      "Guerrera",
      "Disney",
      "Dragón",
      "Princesa"
    ]
  },
  {
    "cat": "internet",
    "word": "Streaming",
    "forbidden": [
      "Video",
      "Internet",
      "Series",
      "Películas",
      "Plataforma"
    ]
  },
  {
    "cat": "internet",
    "word": "Protocolo",
    "forbidden": [
      "Red",
      "Internet",
      "Regla",
      "Comunicación",
      "Datos"
    ]
  },
  {
    "cat": "internet",
    "word": "Plataforma",
    "forbidden": [
      "Servicio",
      "Internet",
      "Página",
      "Aplicación",
      "Usuario"
    ]
  },
  {
    "cat": "internet",
    "word": "Conexión",
    "forbidden": [
      "Internet",
      "Red",
      "wifi",
      "Señal",
      "Enlace"
    ]
  },
  {
    "cat": "internet",
    "word": "Moderador",
    "forbidden": [
      "Foro",
      "Comentarios",
      "Reglas",
      "Usuario",
      "Control"
    ]
  },
  {
    "cat": "internet",
    "word": "CAPTCHA",
    "forbidden": [
      "Robot",
      "Verificación",
      "Web",
      "Seguridad",
      "Imágenes"
    ]
  },
  {
    "cat": "internet",
    "word": "Píxel",
    "forbidden": [
      "Imagen",
      "Pantalla",
      "Color",
      "Gráfico",
      "Resolución"
    ]
  },
  {
    "cat": "internet",
    "word": "Bit",
    "forbidden": [
      "Cero",
      "Uno",
      "Datos",
      "Computador",
      "Digital"
    ]
  },
  {
    "cat": "internet",
    "word": "Tuit",
    "forbidden": [
      "Twitter",
      "Mensaje",
      "Publicar",
      "Red",
      "Texto"
    ]
  },
  {
    "cat": "internet",
    "word": "Búsqueda",
    "forbidden": [
      "Google",
      "Buscar",
      "Internet",
      "Resultado",
      "Palabras"
    ]
  },
  {
    "cat": "internet",
    "word": "Motor",
    "forbidden": [
      "Búsqueda",
      "Google",
      "Internet",
      "Resultados",
      "Web"
    ]
  },
  {
    "cat": "internet",
    "word": "Consola",
    "forbidden": [
      "Videojuego",
      "Control",
      "Jugar",
      "Pantalla",
      "PlayStation"
    ]
  },
  {
    "cat": "internet",
    "word": "Código",
    "forbidden": [
      "Programar",
      "Computador",
      "Lenguaje",
      "Software",
      "Líneas"
    ]
  },
  {
    "cat": "internet",
    "word": "Etiqueta",
    "forbidden": [
      "Hashtag",
      "Palabra",
      "Red",
      "Publicación",
      "Tema"
    ]
  },
  {
    "cat": "familia",
    "word": "Padres",
    "forbidden": [
      "Mamá",
      "Papá",
      "Hijos",
      "Familia",
      "Casa"
    ]
  },
  {
    "cat": "familia",
    "word": "Descendiente",
    "forbidden": [
      "Familia",
      "Hijo",
      "Generación",
      "Pariente",
      "Herencia"
    ]
  },
  {
    "cat": "familia",
    "word": "Antepasado",
    "forbidden": [
      "Familia",
      "Ancestro",
      "Pasado",
      "Generación",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Tatarabuelo",
    "forbidden": [
      "Familia",
      "Abuelo",
      "Ancestro",
      "Generación",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Tatarabuela",
    "forbidden": [
      "Familia",
      "Abuela",
      "Ancestro",
      "Generación",
      "Pariente"
    ]
  },
  {
    "cat": "familia",
    "word": "Nietos",
    "forbidden": [
      "Abuelos",
      "Hijos",
      "Familia",
      "Generación",
      "Descendientes"
    ]
  },
  {
    "cat": "familia",
    "word": "Parientes",
    "forbidden": [
      "Familia",
      "Personas",
      "Sangre",
      "Tíos",
      "Primos"
    ]
  },
  {
    "cat": "familia",
    "word": "Consuegro",
    "forbidden": [
      "Familia",
      "Suegro",
      "Padres",
      "Hijo",
      "Boda"
    ]
  },
  {
    "cat": "familia",
    "word": "Consuegra",
    "forbidden": [
      "Familia",
      "Suegra",
      "Padres",
      "Hija",
      "Boda"
    ]
  },
  {
    "cat": "familia",
    "word": "Primogénito",
    "forbidden": [
      "Hijo",
      "Primero",
      "Familia",
      "Nacimiento",
      "Hermano"
    ]
  },
  {
    "cat": "general",
    "word": "Semáforo",
    "forbidden": [
      "Tráfico",
      "Luz",
      "Rojo",
      "Verde",
      "Cruce"
    ]
  },
  {
    "cat": "general",
    "word": "Ascensor",
    "forbidden": [
      "Edificio",
      "Subir",
      "Bajar",
      "Piso",
      "Botones"
    ]
  },
  {
    "cat": "general",
    "word": "Pasaporte",
    "forbidden": [
      "Viajar",
      "Documento",
      "País",
      "Frontera",
      "Visa"
    ]
  },
  {
    "cat": "general",
    "word": "Volcán",
    "forbidden": [
      "Lava",
      "Erupción",
      "Montaña",
      "Cráter",
      "Fuego"
    ]
  },
  {
    "cat": "general",
    "word": "Cascada",
    "forbidden": [
      "Agua",
      "Caída",
      "Río",
      "Salto",
      "Naturaleza"
    ]
  },
  {
    "cat": "general",
    "word": "Dron",
    "forbidden": [
      "Control remoto",
      "Volar",
      "Cámara",
      "Aeronave",
      "Hélices"
    ]
  },
  {
    "cat": "general",
    "word": "Termostato",
    "forbidden": [
      "Temperatura",
      "Calefacción",
      "Aire",
      "Grados",
      "Regular"
    ]
  },
  {
    "cat": "general",
    "word": "Binoculares",
    "forbidden": [
      "Mirar",
      "Lejos",
      "Lentes",
      "Aumento",
      "Observar"
    ]
  },
  {
    "cat": "comida",
    "word": "Risotto",
    "forbidden": [
      "Arroz",
      "Italia",
      "Cremoso",
      "Queso",
      "Cocinar"
    ]
  },
  {
    "cat": "comida",
    "word": "Falafel",
    "forbidden": [
      "Garbanzos",
      "Medio Oriente",
      "Frito",
      "Bolitas",
      "Comida"
    ]
  },
  {
    "cat": "comida",
    "word": "Ñoquis",
    "forbidden": [
      "Pasta",
      "Papa",
      "Italia",
      "Salsa",
      "Harina"
    ]
  },
  {
    "cat": "comida",
    "word": "Gazpacho",
    "forbidden": [
      "Sopa",
      "Fría",
      "Tomate",
      "España",
      "Verano"
    ]
  },
  {
    "cat": "cine",
    "word": "Casablanca",
    "forbidden": [
      "Película",
      "Humphrey Bogart",
      "Marruecos",
      "Romance",
      "Blanco y negro"
    ]
  },
  {
    "cat": "cine",
    "word": "Frozen",
    "forbidden": [
      "Elsa",
      "Disney",
      "Hielo",
      "Princesa",
      "Let It Go"
    ]
  },
  {
    "cat": "cine",
    "word": "Pulp Fiction",
    "forbidden": [
      "Tarantino",
      "Maletín",
      "Uma Thurman",
      "Crimen",
      "Película"
    ]
  },
  {
    "cat": "internet",
    "word": "Cámara web",
    "forbidden": [
      "Cámara",
      "Computador",
      "Video",
      "Videollamada",
      "Imagen"
    ]
  },
  {
    "cat": "internet",
    "word": "Antivirus",
    "forbidden": [
      "Virus",
      "Seguridad",
      "Protección",
      "Programa",
      "Analizar"
    ]
  },
  {
    "cat": "internet",
    "word": "Ciberseguridad",
    "forbidden": [
      "Internet",
      "Ataque",
      "Protección",
      "Datos",
      "Hacker"
    ]
  }
];
