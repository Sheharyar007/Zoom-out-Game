import type { WordList } from '../../rules/answers';

/** Everything the game recognises for "Name the animal", not only its answers. */
const names =
  'Aardvark,Albatross,Alligator,Alpaca,Anaconda,Ant,Anteater,Antelope,Armadillo,Baboon,Badger,Bat,Bear,Beaver,Bee,Beetle,Boa Constrictor,Buffalo,Butterfly,Camel,Capybara,Cassowary,Cat,Caterpillar,Chameleon,Cheetah,Chicken,Chinchilla,Chipmunk,Clownfish,Cobra,Cockatoo,Cockroach,Cow,Coyote,Crab,Crane,Cricket,Crocodile,Crow,Deer,Dingo,Dog,Dolphin,Donkey,Dragonfly,Duck,Eagle,Echidna,Eel,Elephant,Emu,Falcon,Ferret,Flamingo,Fly,Fox,Frog,Gazelle,Gecko,Gerbil,Gibbon,Giraffe,Goat,Goldfish,Goose,Gorilla,Grasshopper,Guinea Pig,Hamster,Hare,Hawk,Hedgehog,Heron,Horse,Hummingbird,Hyena,Iguana,Impala,Jackal,Jaguar,Jellyfish,Kangaroo,Kingfisher,Koala,Komodo Dragon,Ladybird,Lemur,Leopard,Lion,Lizard,Llama,Lobster,Lynx,Macaw,Magpie,Manatee,Mandrill,Meerkat,Mole,Mongoose,Mosquito,Moth,Mouse,Narwhal,Newt,Octopus,Okapi,Opossum,Orangutan,Oryx,Ostrich,Otter,Owl,Ox,Oyster,Panther,Parrot,Peacock,Pelican,Penguin,Pig,Pigeon,Piranha,Platypus,Polar Bear,Porcupine,Python,Quail,Rabbit,Raccoon,Rat,Rattlesnake,Raven,Red Panda,Reindeer,Robin,Salamander,Scorpion,Sea Lion,Sea Urchin,Seahorse,Seal,Shark,Sheep,Shrimp,Skunk,Sloth,Slug,Snail,Snake,Sparrow,Spider,Squid,Squirrel,Starfish,Stingray,Stork,Swan,Swordfish,Tapir,Tarantula,Tasmanian Devil,Termite,Tiger,Toad,Tortoise,Toucan,Turkey,Turtle,Vulture,Wallaby,Walrus,Warthog,Wasp,Weasel,Whale,Wild Boar,Wildebeest,Wolf,Wolverine,Wombat,Woodpecker,Worm,Yak,Zebra'.split(
    ',',
  );

export const animals: WordList = [
  ...names.map((name) => ({ name })),
  { name: 'Bison', aliases: ['American Buffalo'] },
  { name: 'Chimpanzee', aliases: ['Chimp'] },
  { name: 'Cougar', aliases: ['Puma', 'Mountain Lion'] },
  { name: 'Hippopotamus', aliases: ['Hippo'] },
  { name: 'Killer Whale', aliases: ['Orca'] },
  { name: 'Monkey', aliases: ['Macaque', 'Japanese Macaque', 'Snow Monkey', 'Baby Monkey'] },
  { name: 'Moose', aliases: ['Elk'] },
  { name: 'Panda', aliases: ['Giant Panda', 'Panda Bear'] },
  { name: 'Rhinoceros', aliases: ['Rhino'] },
];
