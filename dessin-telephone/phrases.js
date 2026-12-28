// Des phrases à dessiner : les idées soufflées à ceux qui sèchent, et celles que l'app écrit à la place d'un absent. Toutes publiques.
const PHRASES = `
Un chat qui repasse sa cravate
Une mamie qui surfe sur une pizza
Un pingouin perdu dans le désert
Une vache qui fait du trampoline
Un vampire chez le dentiste
Un requin dans une baignoire
Le père Noël coincé dans la cheminée
Un éléphant sur une trottinette
Une girafe dans un ascenseur
Un escargot flashé par un radar
Un fantôme qui a peur du noir
Une sorcière en panne de balai
Un cactus qui veut un câlin
Un robot qui pleure devant un film
Un dinosaure qui rate son bus
Un pirate qui a le mal de mer
Une licorne chez le coiffeur
Un chien qui promène son maître
Une tortue qui double une voiture de course
Un hibou qui n'arrive pas à dormir
Un ours qui mange une raclette
Un loup déguisé en mouton
Un cochon dans une piscine de boue
Un cheval qui fait du vélo
Une poule qui couve un ballon de foot
Un lapin qui sort un magicien de son chapeau
Un roi assis sur les toilettes
Une princesse qui embrasse un crapaud
Un chevalier qui repeint son château
Un dragon qui allume un barbecue
Une sirène qui apprend à nager
Un extraterrestre qui demande son chemin
Un astronaute qui a oublié ses clés sur la Lune
La Lune qui mange un croissant
Le Soleil qui met de la crème solaire
Un nuage qui pleure sur un parapluie
Un bonhomme de neige à la plage
Un volcan qui éternue
Un facteur poursuivi par une oie
Un pompier qui arrose ses plantes
Un cuisinier qui a perdu sa toque dans la soupe
Un boulanger qui dort dans le pain
Un coiffeur qui rate une coupe
Un policier qui arrête un pigeon
Un clown triste sous la pluie
Un musicien qui joue du saucisson
Un footballeur qui tire dans un melon
Un sumo sur une balançoire
Un bébé qui conduit un camion
Un papi qui fait du skate
Une maîtresse avec une tête de hibou
Un cowboy sur une autruche
Un ninja qui glisse sur une banane
Un homme des cavernes avec un téléphone
Une momie qui se déroule
Un zombie qui fait son jogging
Un squelette qui boit un jus d'orange
Un ogre qui mange une salade
Un géant qui marche sur une brique de jouet
Un lutin bloqué dans une bouteille
Une frite amoureuse d'un ketchup
Une saucisse qui fuit le barbecue
Deux tomates qui se marient
Un œuf qui descend un toboggan
Un fromage poursuivi par des souris
Une baguette qui fait de la musculation
Un oignon qui fait pleurer tout le monde
Une glace qui fond de rire
Une fourmi qui porte un canapé
Une abeille allergique aux fleurs
Une araignée qui tricote un pull
Un moustique qui boit à la paille
Un poisson rouge qui s'évade
Un crabe qui joue des castagnettes
Une pieuvre au standard téléphonique
Une baleine dans un verre d'eau
Un crocodile avec un appareil dentaire
Un singe qui vole un chapeau
Un paresseux qui gagne une course
Un kangourou avec un bébé humain dans sa poche
Un hérisson qui gonfle des ballons
Un mouton qui saute par-dessus un lit
Une chauve-souris qui dort debout
Un canard en costume de mariage
Un hamster qui fait tourner une grande roue
Un caméléon devant un arc-en-ciel
Un paon qui a perdu ses plumes
Un perroquet qui dispute son maître
Une voiture qui a peur du garagiste
Un avion qui se pose sur un trampoline
Un sous-marin dans une fontaine
Un train qui traverse un salon
Une fusée à pédales
Un tracteur dans un défilé de mode
Une montgolfière avec un trou
Une tente emportée par le vent
Un réveil qui se fait écraser par un marteau
Une chaussette qui cherche sa jumelle
Un frigo qui a froid
Un aspirateur qui avale un tapis
Une lampe qui a une idée
Un livre qui dort dans un lit
Une télé qui regarde des gens
Un parapluie qui s'envole avec un monsieur
Une valise qui part en vacances toute seule
Une chaise à trois pattes qui boite
Un miroir qui fait une grimace
Un sapin de Noël en maillot de bain
La tour Eiffel qui fait du yoga
La statue de la Liberté qui prend une photo
Un gâteau d'anniversaire qui explose
Un trésor gardé par un poussin
Une course de chariots au supermarché
Un pique-nique attaqué par des fourmis
Une bataille de boules de neige dans la cuisine
Un concert de casseroles
Une soirée pyjama chez les ours
Un karaoké sous la mer
Un mariage sur un manège
Un match de tennis avec des poêles
Une photo de famille ratée
Un coup de soleil en forme de main
Quelqu'un coincé dans une porte tournante
Un selfie avec un taureau
Une sieste sur un passage piéton
Un château de sable avec un ascenseur
Un secret crié dans un mégaphone
Une grenouille qui passe le permis
Un mouton chez le tatoueur
Une baleine dans un bocal
Un hérisson qui gonfle des ballons
Un paresseux qui court un marathon
Un aigle qui a le vertige
Une araignée qui tricote un pull
Un caméléon dans un magasin de peinture
Un crocodile qui se brosse les dents
Une fourmi qui porte un réfrigérateur
Un serpent qui fait un nœud de cravate
Un perroquet qui répond au téléphone
Un sapin de Noël en maillot de bain
Une pomme de terre qui prend un bain de soleil
Un fromage poursuivi par des souris
Une banane qui met son pyjama
Un œuf qui fait du parachute
Un hamburger qui fait un régime
Une carotte qui a peur d'un lapin
Un glaçon amoureux d'un radiateur
Une chaussette qui cherche sa jumelle
Un frigo qui a froid
Une horloge en retard
Une voiture qui mange une station-service
Un avion qui bat des ailes
Un bateau dans les embouteillages
Un piano qui tombe sur un trompettiste
Une statue qui éternue
La tour Eiffel qui fait du limbo
Le père Noël en vacances d'été
Une fée qui a cassé sa baguette
Un génie coincé dans une bouteille de ketchup
Cendrillon en baskets
Un loup-garou chez le toiletteur
Un Viking qui fait du pédalo
Un Romain dans le métro
Un juge qui joue à cache-cache
Un déménageur avec un éléphant sur le dos
Un arbitre qui prend un carton rouge
Un plongeur dans un aquarium à poissons rouges
Une institutrice punie au coin
Un professeur de yoga coincé dans sa posture
Un marié qui a perdu son pantalon
Une grand-mère au volant d'une moto
Deux escargots qui font la course
Trois cochons dans une décapotable
Un duel de brosses à dents
Une dispute entre le sel et le poivre
Un concert de casseroles
Un match de tennis sous l'eau
`.trim().split("\n");
