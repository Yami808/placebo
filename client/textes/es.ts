import type { Equipe } from "../../shared/regles.ts";
import type { Textes } from "./fr.ts";

const NOMS: Record<Equipe, string> = { A: "Zorros", B: "Ballenas" };

const les = (e: Equipe) => `${e === "A" ? "Los" : "Las"} ${NOMS[e]}`;
/** « de los Zorros », « para las Ballenas » */
const los = (e: Equipe) => `${e === "A" ? "los" : "las"} ${NOMS[e]}`;
const signe = (n: number) => (n > 0 ? `+${n}` : `${n}`).replace("-", "−");
const points = (n: number) => `${signe(n)} punto${Math.abs(n) === 1 ? "" : "s"}`;

export const es: Textes = {
  noms: NOMS,
  les,
  score: (n) => `${n}`.replace("-", "−"),

  pied: { langue: "Idioma", legal: "Aviso legal, condiciones y privacidad" },

  accueil: {
    accroche: "Una palabra escondida en el tablero. ¿Sabe tu equipo cómo piensas?",
    pseudo: "Tu apodo",
    code: "Código de la partida",
    creer: "Crear una partida",
    rejoindre: "Unirse",
    ou: "o únete a tus amigos",
    invitation: (code) => `Te esperan en la partida ${code}.`,
    autrePartie: "Crear mi propia partida",
    connexion: "Conectando…",
  },

  salon: {
    titre: "La sala",
    code: "Código de la partida",
    copier: "Copiar enlace",
    copie: "¡Enlace copiado!",
    choisis: "Elige tu equipo y tu papel",
    placeur: "Escondedor",
    devineurs: "Tiradores",
    libre: "Puesto libre",
    personne: "Nadie por ahora",
    devenirPlaceur: "Ser escondedor",
    devenirDevineur: "Ser tirador",
    lancer: "Empezar la partida",
    mots: "Las palabras de la partida estarán en español.",
    attenteHote: (pseudo) => `${pseudo} va a empezar la partida.`,
    incomplet: "Cada equipo necesita 1 escondedor conectado. Los tiradores pueden unirse durante la partida.",
    toi: "tú",
    hote: "anfitrión",
    absent: "ausente",
  },

  jeu: {
    toi: (role, e) => `Tú: ${role === "placeur" ? "escondedor" : "tirador"} de ${los(e)}`,
    tour: "¡Te toca!",
    menu: "Menú",
    grille: "Tablero de juego",
    grilleActive: "Tablero de juego. Toca para colocar la carta o usa las flechas del teclado.",
    choisirMot: "Elige una palabra y colócala cerca de lo que se le parezca.",
    poserMot: (mot) => `Coloca «${mot}» donde tu equipo la buscará.`,
    poser: "Esconder aquí",
    choisisDabord: "Elige primero una palabra",
    placeurReflechit: (pseudo, e) => `Juegan ${los(e)}: ${pseudo} esconde una palabra…`,
    tonPlaceur: (pseudo) => `${pseudo} esconde una palabra para ti…`,
    chercher: (mot) => `¿Dónde está «${mot}»? Moved la carta juntos y confirmad.`,
    chut: (mot) => `Buscan tu palabra «${mot}». ¡Chis, solo tú ves dónde está!`,
    onCherche: (mot, e) => `${les(e)} buscan «${mot}».`,
    prepareVol: "Si fallan, podréis robarla.",
    voler: (mot) => `¡Han fallado! Robad «${mot}»: un solo intento.`,
    onVole: (mot, e) => `¡Fallo! ${les(e)} intentan robar «${mot}».`,
    valider: "Confirmar aquí",
    bougeDabord: "Mueve primero la carta",
    rate: "Fallo",
    suspense: (mot) => `«${mot}» estaba…`,
    trouve: (e, n) => `¡Encontrada! ${points(n)} para ${los(e)}.`,
    vole: (e, n) => `¡Buen robo! ${points(n)} para ${los(e)}.`,
    perdu: (mot) => `Nadie la ha encontrado. «${mot}» sale del tablero.`,
    tampon: { trouve: "¡Encontrada!", vol: "¡Robada!", rate: "¡Perdida!" },
    continuer: "Continuar",
    mots: (n, max) => `${n}/${max} palabras`,
    objectif: (n) => `Objetivo: ${n} puntos`,
  },

  fin: {
    gagne: (e) => `¡${les(e)} ganan la partida!`,
    egalite: "¡Empate! Han ganado todos, o nadie.",
    rejouer: "Jugar otra vez",
    attente: (pseudo) => `${pseudo} puede empezar otra partida.`,
  },

  absence: {
    placeur: (e) => `${les(e)} se han quedado sin escondedor.`,
    choisir: "¿Quién ocupa su lugar?",
    attendreHote: (pseudo) => `${pseudo} puede elegir un sustituto.`,
    devineur: (e) => `Falta un tirador más con ${los(e)}. Comparte el código:`,
  },

  menu: {
    titre: "La partida",
    placeur: "Escondedor:",
    fermer: "Cerrar",
    retourSalon: "Parar y volver a la sala",
    confirmerSalon: "¿Parar la partida en curso para todos?",
    quitter: "Salir de la partida",
    confirmerQuitter: "¿Salir de la partida? Tu puesto quedará libre.",
  },

  connexion: {
    perdue: "Conexión perdida, volviendo a conectar…",
    remplaceTitre: "Estás jugando en otra pestaña",
    remplaceTexte: "Este puesto se acaba de abrir en otro sitio.",
    reprendreIci: "Seguir aquí",
  },

  erreurs: {
    pseudoVide: "Elige un apodo para entrar.",
    pseudoPris: "Ese apodo ya está en uso en esta partida. Si es el tuyo, inténtalo de nuevo en unos segundos.",
    codeInconnu: "No hay ninguna partida con ese código. Compruébalo con el anfitrión.",
    sessionPerdue: "Esta partida ya no existe. Puedes crear una nueva.",
    placeurPris: "Este equipo ya tiene un escondedor.",
    equipesIncompletes: "Cada equipo necesita 1 escondedor conectado. Los tiradores pueden unirse durante la partida.",
    manqueDevineur: "El equipo debe conservar al menos un tirador.",
    interdit: "",
  },
};
