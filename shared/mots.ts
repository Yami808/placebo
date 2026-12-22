/**
 * La banque de mots. Un mot par virgule, 14 caractères maximum, sans doublon
 * (`npm test` le vérifie). Les catégories ne servent qu'à s'y retrouver.
 */
const BANQUE = {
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

export const MOTS: string[] = Object.values(BANQUE).flatMap((liste) => liste.split(",").map((mot) => mot.trim().replace(/\s+/g, " ")));
