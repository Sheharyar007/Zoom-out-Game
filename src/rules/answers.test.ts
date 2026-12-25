import { judgeAnswer, normalise, suggest, WordEntry } from './answers';

const words: WordEntry[] = [
  { name: 'Cat' },
  { name: 'Bat' },
  { name: 'Lion' },
  { name: 'Horse' },
  { name: 'House Cat', aliases: ['Domestic Cat'] },
  { name: 'Moose', aliases: ['Elk'] },
  { name: 'Mouse' },
  { name: 'Gorilla' },
  { name: 'Elephant' },
  { name: 'Big Ben', aliases: ['Elizabeth Tower'] },
  { name: "St Paul's Cathedral" },
  { name: 'The Shard' },
];

const judge = (text: string, name: string, aliases?: string[]) =>
  judgeAnswer(text, { name, aliases }, words);
const check = (text: string, name: string, aliases?: string[]) =>
  judge(text, name, aliases).verdict === 'correct';

describe('tidying typed text', () => {
  test.each([
    ['ignores capitals', 'BIG Ben', 'big ben'],
    ['ignores accents', 'Sacré-Cœur', 'sacre coeur'],
    ['folds letters that do not split', 'Ø Ł Æ Œ ß Đ', 'o l ae oe ss d'],
    ['removes apostrophes', "St Paul's", 'st pauls'],
    ['removes curly apostrophes', 'St Paul’s', 'st pauls'],
    ['treats hyphens as spaces', 'Spider-Man', 'spider man'],
    ['treats other punctuation as spaces', 'Washington, D.C.!', 'washington d c'],
    ['ignores extra spaces', '  big   ben ', 'big ben'],
    ['ignores a leading "the"', 'The Shard', 'shard'],
    ['keeps "the" when it is the whole text', 'The', 'the'],
    ['keeps words that only begin with "the"', 'Theatre', 'theatre'],
  ])('%s', (_, text, expected) => {
    expect(normalise(text)).toBe(expected);
  });
});

describe('judging an answer', () => {
  test('the exact name is correct', () => expect(check('lion', 'Lion')).toBe(true));
  test('an alternative name is correct', () =>
    expect(check('elizabeth tower', 'Big Ben', ['Elizabeth Tower'])).toBe(true));
  test('spaces do not matter', () => expect(check('bigben', 'Big Ben')).toBe(true));
  test('accents, "the", apostrophes and hyphens do not matter', () => {
    expect(check('the shárd', 'The Shard')).toBe(true);
    expect(check('shard', 'The Shard')).toBe(true);
    expect(check('st pauls cathedral', "St Paul's Cathedral")).toBe(true);
    expect(check('spiderman', 'Spider-Man')).toBe(true);
  });
  test('blank text is not correct', () => {
    expect(check('', 'Lion')).toBe(false);
    expect(check('  -!  ', 'Lion')).toBe(false);
  });
  test('words of up to 3 letters allow no typos', () => {
    expect(check('cot', 'Cat')).toBe(false);
    expect(check('ow', 'Owl')).toBe(false);
  });
  test('words of 4 to 7 letters allow one typo', () => {
    expect(check('lian', 'Lion')).toBe(true);
    expect(check('gorila', 'Gorilla')).toBe(true);
    expect(check('gorela', 'Gorilla')).toBe(false);
    expect(check('girafe', 'Giraffe')).toBe(true);
  });
  test('words of 8 or more letters allow two typos', () => {
    expect(check('elefant', 'Elephant')).toBe(true);
    expect(check('elefan', 'Elephant')).toBe(false);
  });
  test('swapping two neighbouring letters counts as one typo', () =>
    expect(check('loin', 'Lion')).toBe(true));
  test('a typo of an alternative name is accepted', () =>
    expect(check('elizabeth towr', 'Big Ben', ['Elizabeth Tower'])).toBe(true));
  test('another real word is always wrong: cat is not bat', () => {
    expect(check('bat', 'Cat')).toBe(false);
    expect(check('cat', 'Bat')).toBe(false);
  });
  test('another real word is wrong even within typo tolerance', () =>
    expect(check('mouse', 'Moose', ['Elk'])).toBe(false));
  test("another entry's alternative name is wrong too", () =>
    expect(check('domestic cat', 'Domestic Bat')).toBe(false));
  test('a typo closer to another entry is wrong', () =>
    expect(check('domestik cat', 'Domestic Rat')).toBe(false));
  test("the answer's own word-list entry does not count against it", () => {
    expect(check('moos', 'Moose')).toBe(true);
    expect(check('mooze', 'Elk', ['Moose'])).toBe(true);
    expect(check('house cta', 'House Cat')).toBe(true);
  });
});

describe('telling wrong from unclear', () => {
  test('another real name is wrong, and says which name', () =>
    expect(judge('mouse', 'Lion')).toEqual({ verdict: 'wrong', name: 'Mouse', known: true }));
  test('a typo of another name is wrong, and gives the proper name', () =>
    expect(judge('gorila', 'Lion')).toEqual({ verdict: 'wrong', name: 'Gorilla', known: true }));
  test("another entry's alternative name gives its main name", () =>
    expect(judge('elizabeth tower', 'Lion')).toEqual({ verdict: 'wrong', name: 'Big Ben', known: true }));
  test('a word that is not in the list is wrong, in the words the player used', () => {
    expect(judge(' Pangolin ', 'Lion')).toEqual({ verdict: 'wrong', name: 'Pangolin', known: false });
    expect(judge('elep', 'Elephant')).toEqual({ verdict: 'wrong', name: 'elep', known: false });
  });
  test('blanks and single letters are not judged', () => {
    expect(judge('  ', 'Lion')).toEqual({ verdict: 'tooShort' });
    expect(judge('l', 'Lion')).toEqual({ verdict: 'tooShort' });
  });
  test('a typo equally close to two names is unclear, and looks the same whatever the answer is', () => {
    const unclear = { verdict: 'unclear', names: ['Moose', 'Mouse'] };
    expect(judge('mose', 'Moose')).toEqual(unclear);
    expect(judge('mose', 'Mouse')).toEqual(unclear);
    expect(judge('mose', 'Lion')).toEqual(unclear);
  });
  test('an exact name is never treated as a tie', () =>
    expect(judge('moose', 'Moose')).toEqual({ verdict: 'correct' }));
  test('a name shared by two entries is right for either and wrong for others', () => {
    const list: WordEntry[] = [
      { name: 'Moose', aliases: ['Elk'] },
      { name: 'Wapiti', aliases: ['Elk'] },
      { name: 'Lion' },
    ];
    expect(judgeAnswer('elk', { name: 'Moose' }, list)).toEqual({ verdict: 'correct' });
    expect(judgeAnswer('elk', { name: 'Wapiti' }, list)).toEqual({ verdict: 'correct' });
    expect(judgeAnswer('elk', { name: 'Lion' }, list)).toEqual({ verdict: 'wrong', name: 'Moose', known: true });
  });
  test("alternative names in the answer's own word-list entry are accepted", () =>
    expect(judge('elk', 'Moose')).toEqual({ verdict: 'correct' }));
});

describe('suggestions', () => {
  test('nothing is suggested for fewer than 2 letters', () => {
    expect(suggest('', words)).toEqual([]);
    expect(suggest('c', words)).toEqual([]);
    expect(suggest(' c- ', words)).toEqual([]);
  });
  test('suggestions start at 2 letters', () => expect(suggest('li', words)).toEqual(['Lion']));
  test('names come first, then alternative names, then inner words', () => {
    const list: WordEntry[] = [
      { name: 'African Lion' },
      { name: 'Cougar', aliases: ['Lion of the mountains'] },
      { name: 'Lionfish' },
      { name: 'Lion' },
    ];
    expect(suggest('lio', list)).toEqual(['Lion', 'Lionfish', 'Cougar', 'African Lion']);
  });
  test('names are alphabetical within a rank', () =>
    expect(suggest('mo', words)).toEqual(['Moose', 'Mouse']));
  test('a word inside an alternative name matches', () =>
    expect(suggest('tow', words)).toEqual(['Big Ben']));
  test('the middle of a word does not match', () => expect(suggest('ion', words)).toEqual([]));
  test('capitals, accents, apostrophes and "the" are ignored', () => {
    expect(suggest('ST PÁUL', words)).toEqual(["St Paul's Cathedral"]);
    expect(suggest('the sh', words)).toEqual(['The Shard']);
  });
  test('no name is listed twice', () =>
    expect(suggest('ca', [{ name: 'Cat', aliases: ['Cat cat'] }, { name: 'Cat' }])).toEqual(['Cat']));
  test('at most 5 are returned', () => {
    const list = ['Caf', 'Cae', 'Cad', 'Cac', 'Cab', 'Caa'].map((name) => ({ name }));
    expect(suggest('ca', list)).toEqual(['Caa', 'Cab', 'Cac', 'Cad', 'Cae']);
  });
});
