import type { Langue } from "./config.ts";

/**
 * La banque de mots, une par langue. Un mot par virgule, 14 caractères maximum, sans doublon
 * (`npm test` le vérifie). Les catégories ne servent qu'à s'y retrouver.
 * Les listes sont adaptées, pas traduites : chacune prend des références connues dans sa langue.
 */
const FR = {
  lieux: `Paris, Marseille, Bretagne, Corse, Alpes, Sahara, New York, Tokyo, Venise, Égypte,
    Australie, Brésil, Amazonie, Pôle Nord, Lune, Plage, Forêt, Désert, Volcan, École,
    Hôpital, Prison, Cinéma, Piscine, Camping, Boulangerie, Aéroport, Las Vegas`,
  monuments: `Tour Eiffel, Louvre, Notre-Dame, Versailles, Colisée, Pyramides, Taj Mahal, Big Ben,
    Tour de Pise, Mont St-Michel, Obélisque, Sacré-Cœur, Stonehenge, Pont du Gard`,
  personnalites: `Napoléon, Cléopâtre, Jeanne d'Arc, Louis XIV, Jules César, Einstein, Mozart, Picasso,
    Victor Hugo, Molière, Zidane, Mbappé, Édith Piaf, Johnny, Céline Dion, Louis de Funès,
    Coluche, Marie Curie, Gandhi, Charlot, Marilyn Monroe, Elvis, Beyoncé,
    Madonna, Astérix, Tintin, Dracula, Père Noël, Harry Potter, James Bond, Batman,
    Barbie, Mickey, Pikachu`,
  animaux: `Chat, Chien, Lion, Éléphant, Girafe, Requin, Dauphin, Baleine, Pingouin, Loup,
    Renard, Serpent, Araignée, Moustique, Abeille, Papillon, Escargot, Tortue, Vache,
    Cochon, Cheval, Coq, Pigeon, Hibou, Panda, Kangourou, Crocodile, Dinosaure`,
  objets: `Téléphone, Télévision, Voiture, Vélo, Avion, Fusée, Parapluie, Lunettes, Montre,
    Marteau, Ciseaux, Couteau, Bougie, Miroir, Valise, Clé, Livre, Stylo, Guitare, Piano,
    Ballon, Poubelle, Aspirateur, Frigo, Canapé, Oreiller, Brosse à dents, Savon, Couronne,
    Diamant, Robot, Épée, Trottinette`,
  nourriture: `Croissant, Baguette, Fromage, Raclette, Pizza, Sushi, Hamburger, Frites, Crêpe,
    Chocolat, Glace, Bonbon, Banane, Fraise, Citron, Tomate, Carotte, Oignon, Ail, Piment,
    Œuf, Miel, Café, Vin, Champagne, Spaghetti`,
  evenements: `Noël, Halloween, Mariage, Anniversaire, Enterrement, Naissance, Divorce, Carnaval,
    14 Juillet, Pâques, Coupe du Monde, Tour de France, Festival, Rentrée, Vacances,
    Grève, Révolution, Guerre, Orage, Canicule, Éclipse`,
  emotions: `Amour, Colère, Peur, Joie, Tristesse, Jalousie, Honte, Fierté, Ennui, Surprise,
    Dégoût, Nostalgie, Stress, Espoir, Solitude, Fou rire`,
};

const EN = {
  lieux: `Paris, London, Hollywood, Scotland, Alps, Sahara, New York, Tokyo, Venice, Egypt,
    Australia, Brazil, Amazon, North Pole, Moon, Beach, Forest, Desert, Volcano, School,
    Hospital, Prison, Cinema, Swimming Pool, Campsite, Bakery, Airport, Las Vegas`,
  monuments: `Eiffel Tower, White House, Notre-Dame, Lady Liberty, Colosseum, Pyramids, Taj Mahal, Big Ben,
    Tower of Pisa, Mt Rushmore, Times Square, Golden Gate, Stonehenge, Great Wall`,
  personnalites: `Napoleon, Cleopatra, Joan of Arc, Shakespeare, Julius Caesar, Einstein, Mozart, Picasso,
    Queen Victoria, Churchill, Lincoln, Beckham, Messi, Muhammad Ali, Michael Jordan, The Beatles,
    Mr. Bean, Marie Curie, Gandhi, Taylor Swift, Marilyn Monroe, Elvis, Beyoncé,
    Madonna, Robin Hood, Frankenstein, Dracula, Santa Claus, Harry Potter, James Bond, Batman,
    Barbie, Mickey Mouse, Pikachu`,
  animaux: `Cat, Dog, Lion, Elephant, Giraffe, Shark, Dolphin, Whale, Penguin, Wolf,
    Fox, Snake, Spider, Mosquito, Bee, Butterfly, Snail, Turtle, Cow,
    Pig, Horse, Rooster, Pigeon, Owl, Panda, Kangaroo, Crocodile, Dinosaur`,
  objets: `Phone, Television, Car, Bicycle, Plane, Rocket, Umbrella, Glasses, Watch,
    Hammer, Scissors, Knife, Candle, Mirror, Suitcase, Key, Book, Pen, Guitar, Piano,
    Ball, Trash Can, Vacuum, Fridge, Sofa, Pillow, Toothbrush, Soap, Crown,
    Diamond, Robot, Sword, Scooter`,
  nourriture: `Pancake, Sandwich, Cheese, Barbecue, Pizza, Sushi, Hamburger, Fries, Donut,
    Chocolate, Ice Cream, Candy, Banana, Strawberry, Lemon, Tomato, Carrot, Onion, Garlic, Chili,
    Egg, Honey, Coffee, Wine, Champagne, Spaghetti`,
  evenements: `Christmas, Halloween, Wedding, Birthday, Funeral, Birth, Divorce, Carnival,
    New Year, Easter, World Cup, Olympics, Festival, Thanksgiving, Vacation,
    Strike, Revolution, War, Thunderstorm, Heatwave, Eclipse`,
  emotions: `Love, Anger, Fear, Joy, Sadness, Jealousy, Shame, Pride, Boredom, Surprise,
    Disgust, Nostalgia, Stress, Hope, Loneliness, Giggles`,
};

const ES = {
  lieux: `París, Madrid, Barcelona, México, Andes, Sáhara, Nueva York, Tokio, Venecia, Egipto,
    Australia, Brasil, Amazonas, Polo Norte, Luna, Playa, Bosque, Desierto, Volcán, Escuela,
    Hospital, Cárcel, Cine, Piscina, Camping, Panadería, Aeropuerto, Las Vegas`,
  monuments: `Torre Eiffel, Alhambra, Notre-Dame, Machu Picchu, Coliseo, Pirámides, Taj Mahal, Big Ben,
    Torre de Pisa, Casa Blanca, Chichén Itzá, Acueducto, Stonehenge, Gran Muralla`,
  personnalites: `Napoleón, Cleopatra, Juana de Arco, Don Quijote, Julio César, Einstein, Mozart, Picasso,
    Cervantes, Colón, Dalí, Frida Kahlo, Messi, Maradona, Rafa Nadal, Shakira,
    Julio Iglesias, Che Guevara, Marie Curie, Gandhi, Cantinflas, Marilyn Monroe, Elvis, Beyoncé,
    Madonna, Mafalda, Drácula, Papá Noel, Harry Potter, James Bond, Batman,
    Barbie, Mickey, Pikachu`,
  animaux: `Gato, Perro, León, Elefante, Jirafa, Tiburón, Delfín, Orca, Pingüino, Lobo,
    Zorro, Serpiente, Araña, Mosquito, Abeja, Mariposa, Caracol, Tortuga, Vaca,
    Cerdo, Caballo, Gallo, Paloma, Búho, Panda, Canguro, Cocodrilo, Dinosaurio`,
  objets: `Teléfono, Televisión, Coche, Bicicleta, Avión, Cohete, Paraguas, Gafas, Reloj,
    Martillo, Tijeras, Cuchillo, Vela, Espejo, Maleta, Llave, Libro, Bolígrafo, Guitarra, Piano,
    Pelota, Basura, Aspiradora, Nevera, Sofá, Almohada, Cepillo, Jabón, Corona,
    Diamante, Robot, Espada, Patinete`,
  nourriture: `Churros, Paella, Queso, Jamón, Pizza, Sushi, Hamburguesa, Tacos, Tortilla,
    Chocolate, Helado, Caramelo, Plátano, Fresa, Limón, Tomate, Zanahoria, Cebolla, Ajo, Chile,
    Huevo, Miel, Café, Vino, Champán, Espaguetis`,
  evenements: `Navidad, Halloween, Boda, Cumpleaños, Funeral, Nacimiento, Divorcio, Carnaval,
    Nochevieja, Reyes Magos, Mundial, Olimpiadas, Festival, Siesta, Vacaciones,
    Huelga, Revolución, Guerra, Tormenta, Ola de calor, Eclipse`,
  emotions: `Amor, Ira, Miedo, Alegría, Tristeza, Celos, Vergüenza, Orgullo, Aburrimiento, Sorpresa,
    Asco, Nostalgia, Estrés, Esperanza, Soledad, Carcajada`,
};

const lire = (banque: Record<string, string>) => Object.values(banque).flatMap((liste) => liste.split(",").map((mot) => mot.trim().replace(/\s+/g, " ")));

export const MOTS: Record<Langue, string[]> = { fr: lire(FR), en: lire(EN), es: lire(ES) };
