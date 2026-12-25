import type { WordList } from '../../rules/answers';

/** Everything the game recognises for "Name the landmark", not only its answers. */
const names =
  'Abu Simbel,Acropolis,Alhambra,Angkor Wat,Atomium,Blue Mosque,Borobudur,Brandenburg Gate,Brooklyn Bridge,Buckingham Palace,Burj Al Arab,Burj Khalifa,Capitol Building,Chichen Itza,Chrysler Building,CN Tower,Edinburgh Castle,Forbidden City,Gateway Arch,Golden Gate Bridge,Golden Temple,Grand Canyon,Great Sphinx,Hadrian\'s Wall,Hagia Sophia,Himeji Castle,Hollywood Sign,Hoover Dam,Kremlin,Leaning Tower of Pisa,Lincoln Memorial,Little Mermaid,London Eye,Louvre,Machu Picchu,Marina Bay Sands,Milan Cathedral,Mont Saint-Michel,Mount Everest,Mount Fuji,Mount Kilimanjaro,Mount Rushmore,Neuschwanstein Castle,Niagara Falls,Notre-Dame,Palace of Versailles,Pantheon,Parthenon,Petra,Petronas Towers,Potala Palace,Rialto Bridge,Sacré-Cœur,Sagrada Familia,Space Needle,St Basil\'s Cathedral,St Paul\'s Cathedral,St Peter\'s Basilica,Stonehenge,Sydney Harbour Bridge,Sydney Opera House,Table Mountain,Taj Mahal,Terracotta Army,The Shard,Times Square,Tokyo Tower,Tower Bridge,Tower of London,Trevi Fountain,Victoria Falls,Washington Monument,Westminster Abbey,White House,Windsor Castle'.split(
    ',',
  );

export const landmarks: WordList = [
  ...names.map((name) => ({ name })),
  { name: 'Arc de Triomphe', aliases: ['Triumphal Arch'] },
  { name: 'Big Ben', aliases: ['Elizabeth Tower'] },
  { name: 'Christ the Redeemer', aliases: ['Cristo Redentor'] },
  { name: 'Colosseum', aliases: ['Coliseum'] },
  { name: 'Easter Island', aliases: ['Moai', 'Easter Island Heads'] },
  { name: 'Eiffel Tower', aliases: ['Tour Eiffel'] },
  { name: 'Empire State Building', aliases: ['Empire State'] },
  { name: 'Great Wall of China', aliases: ['Great Wall'] },
  { name: 'Pyramids of Giza', aliases: ['Pyramids', 'Great Pyramid', 'Great Pyramid of Giza'] },
  { name: 'Statue of Liberty', aliases: ['Lady Liberty', 'Liberty Statue'] },
  { name: 'Uluru', aliases: ['Ayers Rock'] },
];
