'use strict';

(function () {
  const TOTAL_QUESTIONS = 10;
  const HISTORY_LIMIT = 15;
  const STORAGE_BEST_PREFIX = 'v1:vocab:best:';
  const STORAGE_HISTORY_PREFIX = 'v1:vocab:history:';
  const CHOICE_KEYS = ['A', 'B', 'C', 'D'];

  const LEVELS = [
    {
      id: 'kindergarten',
      name: '幼稚園卒園レベル',
      shortName: '幼稚園レベル',
      enLabel: 'Kindergarten',
      icon: '🧸',
      desc: '身近な生活ことば。大きなイラストと一緒になかよく学べるよ！'
    },
    {
      id: 'elementary',
      name: '小学校卒業レベル',
      shortName: '小学校レベル',
      enLabel: 'Elementary School',
      icon: '🎒',
      desc: '学校や自然・日常の基本語。例文とワンポイント解説つき。'
    },
    {
      id: 'junior_high',
      name: '中学校卒業レベル',
      shortName: '中学校レベル',
      enLabel: 'Junior High School',
      icon: '📘',
      desc: '英検準2級〜3級相当の重要語。品詞・コロケーションも確認。'
    },
    {
      id: 'high_school',
      name: '高校卒業レベル',
      shortName: '高校レベル',
      enLabel: 'High School',
      icon: '🎓',
      desc: '抽象語・論説語のコア語彙。ニュアンスと混同しやすい語を比較。'
    },
    {
      id: 'general',
      name: '一般教養レベル',
      shortName: '一般教養レベル',
      enLabel: 'General Education',
      icon: '🏛️',
      desc: 'ニュースや洋書で出会う教養語彙。語源（接頭辞・語根）と類義語つき。'
    }
  ];

  const WORD_BANK = {
    kindergarten: [
      {
        word: 'apple',
        meaning: 'りんご',
        pos: 'noun',
        emoji: '🍎',
        bg: '#fee2e2',
        accent: '#ef4444',
        exampleEn: 'I eat a red apple.',
        exampleJa: 'あかい りんごを たべるよ。',
        tip: 'あかくて おいしい くだものだよ！'
      },
      {
        word: 'dog',
        meaning: 'いぬ',
        pos: 'noun',
        emoji: '🐶',
        bg: '#fef3c7',
        accent: '#d97706',
        exampleEn: 'The dog is very cute.',
        exampleJa: 'いぬが とても かわいいね。',
        tip: 'ワンワン と なく どうぶつだよ！'
      },
      {
        word: 'cat',
        meaning: 'ねこ',
        pos: 'noun',
        emoji: '🐱',
        bg: '#ffedd5',
        accent: '#ea580c',
        exampleEn: 'My cat likes milk.',
        exampleJa: 'わたしの ねこは ぎゅうにゅうが すきだよ。',
        tip: 'ニャー と なく どうぶつだよ！'
      },
      {
        word: 'sun',
        meaning: 'たいよう',
        pos: 'noun',
        emoji: '☀️',
        bg: '#fef9c3',
        accent: '#eab308',
        exampleEn: 'The sun is bright.',
        exampleJa: 'たいようが ぴかぴか ひかっているよ。',
        tip: 'おそらで ぽかぽか てらしてくれるよ！'
      },
      {
        word: 'book',
        meaning: 'ほん',
        pos: 'noun',
        emoji: '📖',
        bg: '#dbeafe',
        accent: '#2563eb',
        exampleEn: 'I read a picture book.',
        exampleJa: 'えほんを よむよ。',
        tip: 'えほん や ずかん も book だよ！'
      },
      {
        word: 'run',
        meaning: 'はしる',
        pos: 'verb',
        emoji: '🏃',
        bg: '#dcfce7',
        accent: '#16a34a',
        exampleEn: 'I can run fast!',
        exampleJa: 'はやく はしれるよ！',
        tip: 'げんきに かけっこ することだよ！'
      },
      {
        word: 'water',
        meaning: 'みず',
        pos: 'noun',
        emoji: '💧',
        bg: '#e0f2fe',
        accent: '#0284c7',
        exampleEn: 'Drink some water.',
        exampleJa: 'おみずを のもうね。',
        tip: 'のどが かわいたら ごくごく のもう！'
      },
      {
        word: 'happy',
        meaning: 'うれしい',
        pos: 'adj',
        emoji: '😄',
        bg: '#fef3c7',
        accent: '#f59e0b',
        exampleEn: 'I am so happy!',
        exampleJa: 'とっても うれしいな！',
        tip: 'にこにこ わらっている きもちだよ！'
      },
      {
        word: 'red',
        meaning: 'あか',
        pos: 'adj',
        emoji: '🔴',
        bg: '#fee2e2',
        accent: '#dc2626',
        exampleEn: 'This is a red hat.',
        exampleJa: 'これは あかい ぼうしだよ。',
        tip: 'りんごや いちごの いろだよ！'
      },
      {
        word: 'car',
        meaning: 'くるま',
        pos: 'noun',
        emoji: '🚗',
        bg: '#e0e7ff',
        accent: '#4f46e5',
        exampleEn: 'The blue car goes fast.',
        exampleJa: 'あおい くるまが はやく はしるよ。',
        tip: 'ぶーぶー と みちを はしる のりものだよ！'
      },
      {
        word: 'star',
        meaning: 'ほし',
        pos: 'noun',
        emoji: '⭐',
        bg: '#fef9c3',
        accent: '#ca8a04',
        exampleEn: 'Look at the bright star.',
        exampleJa: 'きらきら ひかる ほしを みて！',
        tip: 'よぞらで きらきら ひかるよ！'
      },
      {
        word: 'fish',
        meaning: 'さかな',
        pos: 'noun',
        emoji: '🐟',
        bg: '#cffafe',
        accent: '#0891b2',
        exampleEn: 'A small fish swims.',
        exampleJa: 'ちいさな さかなが およぐよ。',
        tip: 'うみや かわを すいすい およぐよ！'
      },
      {
        word: 'bird',
        meaning: 'とり',
        pos: 'noun',
        emoji: '🐦',
        bg: '#e0f2fe',
        accent: '#0284c7',
        exampleEn: 'The bird sings a song.',
        exampleJa: 'とりが うたを うたっているよ。',
        tip: 'はねを ひろげて おそらを とぶよ！'
      },
      {
        word: 'flower',
        meaning: 'はな',
        pos: 'noun',
        emoji: '🌸',
        bg: '#fce7f3',
        accent: '#db2777',
        exampleEn: 'What a pretty flower!',
        exampleJa: 'なんて きれいな おはなだろう！',
        tip: 'いい においが する きれいな おはなだよ！'
      },
      {
        word: 'moon',
        meaning: 'つき',
        pos: 'noun',
        emoji: '🌙',
        bg: '#ede9fe',
        accent: '#7c3aed',
        exampleEn: 'Good night, moon.',
        exampleJa: 'おつきさま、おやすみ。',
        tip: 'よるに おそらに でてくるよ！'
      },
      {
        word: 'milk',
        meaning: 'ぎゅうにゅう',
        pos: 'noun',
        emoji: '🥛',
        bg: '#f1f5f9',
        accent: '#475569',
        exampleEn: 'I drink milk every morning.',
        exampleJa: 'まいあさ ぎゅうにゅうを のむよ。',
        tip: 'しろくて げんきが でる のみものだよ！'
      },
      {
        word: 'cake',
        meaning: 'ケーキ',
        pos: 'noun',
        emoji: '🎂',
        bg: '#ffe4e6',
        accent: '#e11d48',
        exampleEn: 'Happy birthday! Here is a cake.',
        exampleJa: 'おたんじょうび おめでとう！ケーキだよ。',
        tip: 'おたんじょうびに たべる あまい おかしだよ！'
      },
      {
        word: 'train',
        meaning: 'でんしゃ',
        pos: 'noun',
        emoji: '🚆',
        bg: '#dcfce7',
        accent: '#15803d',
        exampleEn: 'The train is coming!',
        exampleJa: 'でんしゃが くるよ！',
        tip: 'せんろの うえを がたんごとん はしるよ！'
      },
      {
        word: 'rain',
        meaning: 'あめ',
        pos: 'noun',
        emoji: '☔',
        bg: '#dbeafe',
        accent: '#1d4ed8',
        exampleEn: 'It is rain time. Use an umbrella.',
        exampleJa: 'あめが ふってきたよ。かさを さそう。',
        tip: 'しとしと おそらから ふってくるよ！'
      },
      {
        word: 'tree',
        meaning: 'き',
        pos: 'noun',
        emoji: '🌳',
        bg: '#dcfce7',
        accent: '#16a34a',
        exampleEn: 'A big green tree stands there.',
        exampleJa: 'おおきな みどりの きが たっているよ。',
        tip: 'はっぱが たくさん ついている おおきな きだよ！'
      },
      {
        word: 'ball',
        meaning: 'ボール',
        pos: 'noun',
        emoji: '⚽',
        bg: '#f1f5f9',
        accent: '#334155',
        exampleEn: 'Let us kick the ball!',
        exampleJa: 'ボールを けって あそぼう！',
        tip: 'ころころ ころがる まるい おもちゃだよ！'
      },
      {
        word: 'bear',
        meaning: 'くま',
        pos: 'noun',
        emoji: '🐻',
        bg: '#fef3c7',
        accent: '#b45309',
        exampleEn: 'The brown bear is big.',
        exampleJa: 'ちゃいろい くまは おおきいね。',
        tip: 'もりに すんでいる おおきな どうぶつだよ！'
      },
      {
        word: 'blue',
        meaning: 'あお',
        pos: 'adj',
        emoji: '🔵',
        bg: '#dbeafe',
        accent: '#2563eb',
        exampleEn: 'The sky is blue today.',
        exampleJa: 'きょうの おそらは あおいね。',
        tip: 'はれた おそらや うみの いろだよ！'
      },
      {
        word: 'sleep',
        meaning: 'ねる',
        pos: 'verb',
        emoji: '😴',
        bg: '#ede9fe',
        accent: '#6d28d9',
        exampleEn: 'Time to sleep now.',
        exampleJa: 'もう ねる じかんだよ。',
        tip: 'おふとんで すやすや ねむることだよ！'
      },
      {
        word: 'smile',
        meaning: 'わらう・えがお',
        pos: 'verb',
        emoji: '😊',
        bg: '#fef9c3',
        accent: '#d97706',
        exampleEn: 'Show me your big smile!',
        exampleJa: 'すてきな えがおを みせて！',
        tip: 'にっこり わらう ことだよ！'
      }
    ],

    elementary: [
      {
        word: 'bridge',
        meaning: '橋',
        pos: 'noun',
        exampleEn: 'We walked across the long bridge.',
        exampleJa: '私たちは長い橋を歩いて渡った。',
        tip: '川や道路の上をつなぐ「橋」のこと。'
      },
      {
        word: 'weather',
        meaning: '天気',
        pos: 'noun',
        exampleEn: 'The weather is sunny and warm today.',
        exampleJa: '今日の天気は晴れて暖かい。',
        tip: 'whether（〜かどうか）とつづりが似ているので注意しよう。'
      },
      {
        word: 'invent',
        meaning: '発明する',
        pos: 'verb',
        exampleEn: 'Edison invented the light bulb.',
        exampleJa: 'エジソンは電球を発明した。',
        tip: '新しい道具や仕組みを初めて作り出すときに使うよ。'
      },
      {
        word: 'neighbor',
        meaning: '隣人・近所の人',
        pos: 'noun',
        exampleEn: 'Our neighbor gave us fresh oranges.',
        exampleJa: '近所の人が新鮮なオレンジをくれた。',
        tip: 'neighborhood は「近所・地域」という意味になるよ。'
      },
      {
        word: 'journey',
        meaning: '長い旅',
        pos: 'noun',
        exampleEn: 'They started a long journey by train.',
        exampleJa: '彼らは電車で長い旅を始めた。',
        tip: 'trip（短い旅行）より遠くへ行く長めの旅に使うことが多いよ。'
      },
      {
        word: 'discover',
        meaning: '発見する',
        pos: 'verb',
        exampleEn: 'Scientists discovered a new star.',
        exampleJa: '科学者たちは新しい星を発見した。',
        tip: 'dis（取り除く）＋cover（覆い）で「隠れていたものを見つける」イメージ。'
      },
      {
        word: 'protect',
        meaning: '守る・保護する',
        pos: 'verb',
        exampleEn: 'We must protect wild animals.',
        exampleJa: '私たちは野生動物を守らなければならない。',
        tip: 'protect A from B で「BからAを守る」という形がよく出るよ。'
      },
      {
        word: 'library',
        meaning: '図書館',
        pos: 'noun',
        exampleEn: 'I borrowed two books from the library.',
        exampleJa: '図書館で本を2冊借りた。',
        tip: '本屋（bookstore）と混同しないようにしよう。'
      },
      {
        word: 'season',
        meaning: '季節',
        pos: 'noun',
        exampleEn: 'Autumn is my favorite season.',
        exampleJa: '秋は私の一番好きな季節だ。',
        tip: 'spring / summer / autumn / winter の4つが four seasons。'
      },
      {
        word: 'island',
        meaning: '島',
        pos: 'noun',
        exampleEn: 'Okinawa is a beautiful island.',
        exampleJa: '沖縄は美しい島だ。',
        tip: '真ん中の s は発音せず「アイランド」と読むよ。'
      },
      {
        word: 'forest',
        meaning: '森・森林',
        pos: 'noun',
        exampleEn: 'Many birds live in this forest.',
        exampleJa: '多くの鳥がこの森に住んでいる。',
        tip: 'woods（林・小さな森）より広く大きな森を指すよ。'
      },
      {
        word: 'promise',
        meaning: '約束・約束する',
        pos: 'noun',
        exampleEn: 'You should always keep your promise.',
        exampleJa: 'いつでも約束を守るべきだ。',
        tip: 'keep a promise（約束を守る）、break a promise（約束を破る）。'
      },
      {
        word: 'brave',
        meaning: '勇敢な',
        pos: 'adj',
        exampleEn: 'The brave firefighter saved the puppy.',
        exampleJa: '勇敢な消防士が子犬を助けた。',
        tip: 'こわいことにも立ち向かう「勇気がある」様子を表すよ。'
      },
      {
        word: 'honest',
        meaning: '正直な',
        pos: 'adj',
        exampleEn: 'She is an honest and kind friend.',
        exampleJa: '彼女は正直で親切な友達だ。',
        tip: '最初の h は発音しない（オネスト）ので、冠詞は an honest になるよ。'
      },
      {
        word: 'quiet',
        meaning: '静かな',
        pos: 'adj',
        exampleEn: 'Please be quiet in the museum.',
        exampleJa: '博物館では静かにしてください。',
        tip: 'quite（かなり）とつづりがそっくりなので e と t の順番に気をつけよう。'
      },
      {
        word: 'collect',
        meaning: '集める',
        pos: 'verb',
        exampleEn: 'He likes to collect rare stamps.',
        exampleJa: '彼は珍しい切手を集めるのが好きだ。',
        tip: 'コレクション（collection）の元になっている動詞だよ。'
      },
      {
        word: 'prepare',
        meaning: '準備する',
        pos: 'verb',
        exampleEn: 'Mom is preparing dinner in the kitchen.',
        exampleJa: '母は台所で夕食を準備している。',
        tip: 'prepare for 〜 で「〜の準備をする」と覚えておこう。'
      },
      {
        word: 'remember',
        meaning: '覚えている・思い出す',
        pos: 'verb',
        exampleEn: 'I remember my first day of school.',
        exampleJa: '学校の初日のことを覚えている。',
        tip: '反対の意味は forget（忘れる）だよ。'
      },
      {
        word: 'surprise',
        meaning: '驚き・驚かせる',
        pos: 'noun',
        exampleEn: 'The birthday party was a big surprise.',
        exampleJa: '誕生日パーティーは大きな驚きだった。',
        tip: 'be surprised at 〜 で「〜に驚く」という意味になるよ。'
      },
      {
        word: 'village',
        meaning: '村',
        pos: 'noun',
        exampleEn: 'My grandparents live in a small village.',
        exampleJa: '祖父母は小さな村に住んでいる。',
        tip: 'city（都市）→ town（町）→ village（村）の順に小さくなるよ。'
      },
      {
        word: 'museum',
        meaning: '博物館・美術館',
        pos: 'noun',
        exampleEn: 'We saw dinosaur bones at the museum.',
        exampleJa: '博物館で恐竜の骨を見た。',
        tip: 'art museum と言えば「美術館」のことになるよ。'
      },
      {
        word: 'recycle',
        meaning: 'リサイクルする・再利用する',
        pos: 'verb',
        exampleEn: 'Let us recycle plastic bottles.',
        exampleJa: 'ペットボトルをリサイクルしよう。',
        tip: 're（再び）＋cycle（回す）で「資源をもう一度活かす」意味だよ。'
      },
      {
        word: 'healthy',
        meaning: '健康な・体に良い',
        pos: 'adj',
        exampleEn: 'Eating vegetables keeps you healthy.',
        exampleJa: '野菜を食べると健康でいられる。',
        tip: 'health（健康）に y がついて形容詞になった形だよ。'
      },
      {
        word: 'excited',
        meaning: 'わくわくした・興奮した',
        pos: 'adj',
        exampleEn: 'The kids were excited about the trip.',
        exampleJa: '子どもたちは旅行にわくわくしていた。',
        tip: '人がわくわくするときは excited、物事が面白いときは exciting を使うよ。'
      },
      {
        word: 'together',
        meaning: '一緒に',
        pos: 'adv',
        exampleEn: 'Let us work together to finish it.',
        exampleJa: 'それを終わらせるために一緒に取り組もう。',
        tip: 'get together で「集まる」という便利な表現になるよ。'
      }
    ],

    junior_high: [
      {
        word: 'predict',
        meaning: '予測する・予言する',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'It is difficult to predict the weather accurately.',
        exampleJa: '天気を正確に予測するのは難しい。',
        collocation: '類義語: forecast / expect ｜ コロケーション: predict the future'
      },
      {
        word: 'ancient',
        meaning: '古代の・大昔の',
        pos: 'adj',
        posJa: '形容詞',
        exampleEn: 'We learned about ancient Egypt in history class.',
        exampleJa: '歴史の授業で古代エジプトについて学んだ。',
        collocation: '類義語: historic / antique ｜ コロケーション: ancient civilization'
      },
      {
        word: 'require',
        meaning: '必要とする・要求する',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'This job requires strong communication skills.',
        exampleJa: 'この仕事には高いコミュニケーション能力が必要だ。',
        collocation: '類義語: need / demand ｜ コロケーション: require effort / time'
      },
      {
        word: 'influence',
        meaning: '影響・影響を与える',
        pos: 'noun',
        posJa: '名詞・動詞',
        exampleEn: 'Music has a great influence on my mood.',
        exampleJa: '音楽は私の気分に大きな影響を与える。',
        collocation: '類義語: impact / effect ｜ コロケーション: have an influence on 〜'
      },
      {
        word: 'compare',
        meaning: '比較する・比べる',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'Compare these two graphs carefully.',
        exampleJa: 'これら2つのグラフを注意深く比較しなさい。',
        collocation: '類義語: contrast ｜ コロケーション: compare A with B'
      },
      {
        word: 'effort',
        meaning: '努力・取り組み',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'Her daily effort led to great success.',
        exampleJa: '彼女の毎日の努力が大きな成功につながった。',
        collocation: '類義語: attempt / endeavor ｜ コロケーション: make an effort to 〜'
      },
      {
        word: 'environment',
        meaning: '環境',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'We should reduce waste to protect the environment.',
        exampleJa: '環境を守るためにゴミを減らすべきだ。',
        collocation: '類義語: surroundings ｜ コロケーション: natural / learning environment'
      },
      {
        word: 'achieve',
        meaning: '達成する・成し遂げる',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'He worked hard to achieve his goal.',
        exampleJa: '彼は目標を達成するために一生懸命努力した。',
        collocation: '類義語: accomplish / reach ｜ コロケーション: achieve a goal / success'
      },
      {
        word: 'benefit',
        meaning: '利益・恩恵・役立つ',
        pos: 'noun',
        posJa: '名詞・動詞',
        exampleEn: 'Regular exercise brings many health benefits.',
        exampleJa: '定期的な運動は多くの健康上の利点をもたらす。',
        collocation: '類義語: advantage / gain ｜ コロケーション: benefit from 〜'
      },
      {
        word: 'century',
        meaning: '世紀（100年間）',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'This castle was built in the 17th century.',
        exampleJa: 'この城は17世紀に建てられた。',
        collocation: '関連語: decade（10年）/ millennium（1000年） ｜ in the 21st century'
      },
      {
        word: 'communicate',
        meaning: '意思疎通する・伝える',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'We can communicate with people all over the world.',
        exampleJa: '私たちは世界中の人々と意思疎通ができる。',
        collocation: '類義語: interact / convey ｜ コロケーション: communicate with 〜'
      },
      {
        word: 'decrease',
        meaning: '減少する・減らす',
        pos: 'verb',
        posJa: '動詞・名詞',
        exampleEn: 'The number of visitors decreased due to the rain.',
        exampleJa: '雨のため来場者数が減少した。',
        collocation: '対義語: increase ｜ 類義語: decline / drop'
      },
      {
        word: 'encourage',
        meaning: '励ます・促す',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'My teacher always encourages me to try new things.',
        exampleJa: '先生はいつも新しいことに挑戦するよう私を励ましてくれる。',
        collocation: '類義語: motivate / support ｜ コロケーション: encourage A to do'
      },
      {
        word: 'feature',
        meaning: '特徴・特色',
        pos: 'noun',
        posJa: '名詞・動詞',
        exampleEn: 'What is the main feature of this new smartphone?',
        exampleJa: 'この新しいスマートフォンの主な特徴は何ですか？',
        collocation: '類義語: characteristic / trait ｜ コロケーション: key feature'
      },
      {
        word: 'generation',
        meaning: '世代',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'This recipe has been passed down for generations.',
        exampleJa: 'このレシピは何世代にもわたって受け継がれている。',
        collocation: 'コロケーション: younger generation / generation gap / next generation'
      },
      {
        word: 'improve',
        meaning: '改善する・上達する',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'Reading every day will improve your vocabulary.',
        exampleJa: '毎日読むことで語彙力が上達するだろう。',
        collocation: '類義語: enhance / upgrade ｜ コロケーション: improve skills / quality'
      },
      {
        word: 'material',
        meaning: '材料・素材・資料',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'These bags are made from recycled materials.',
        exampleJa: 'これらのバッグはリサイクル素材で作られている。',
        collocation: '類義語: substance / resource ｜ コロケーション: raw materials / study material'
      },
      {
        word: 'opportunity',
        meaning: '機会・チャンス',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'Studying abroad is a wonderful opportunity.',
        exampleJa: '留学は素晴らしい機会だ。',
        collocation: '類義語: chance / occasion ｜ コロケーション: take an opportunity'
      },
      {
        word: 'persuade',
        meaning: '説得する',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'She persuaded her brother to join the club.',
        exampleJa: '彼女は弟を説得してクラブに入らせた。',
        collocation: '類義語: convince ｜ コロケーション: persuade A to do'
      },
      {
        word: 'recognize',
        meaning: '認識する・見覚えがある',
        pos: 'verb',
        posJa: '動詞',
        exampleEn: 'I recognized his voice immediately on the phone.',
        exampleJa: '電話口ですぐに彼の声だと分かった。',
        collocation: '類義語: identify / acknowledge ｜ コロケーション: recognize the importance'
      },
      {
        word: 'solution',
        meaning: '解決策・解答',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'We need to find a practical solution to the problem.',
        exampleJa: 'その問題に対する実用的な解決策を見つける必要がある。',
        collocation: '類義語: answer / remedy ｜ コロケーション: a solution to 〜'
      },
      {
        word: 'tradition',
        meaning: '伝統・しきたり',
        pos: 'noun',
        posJa: '名詞',
        exampleEn: 'Eating soba on New Year’s Eve is a Japanese tradition.',
        exampleJa: '大晦日にそばを食べるのは日本の伝統だ。',
        collocation: '類義語: custom / heritage ｜ コロケーション: follow / keep a tradition'
      },
      {
        word: 'valuable',
        meaning: '貴重な・価値のある',
        pos: 'adj',
        posJa: '形容詞',
        exampleEn: 'Thank you for your valuable advice.',
        exampleJa: '貴重なアドバイスをありがとう。',
        collocation: '類義語: precious / priceless ｜ コロケーション: valuable experience'
      },
      {
        word: 'essential',
        meaning: '不可欠な・極めて重要な',
        pos: 'adj',
        posJa: '形容詞',
        exampleEn: 'Water is essential for all living things.',
        exampleJa: '水はすべての生き物にとって不可欠だ。',
        collocation: '類義語: vital / indispensable ｜ コロケーション: be essential to / for 〜'
      },
      {
        word: 'independent',
        meaning: '独立した・自立した',
        pos: 'adj',
        posJa: '形容詞',
        exampleEn: 'She became financially independent after graduation.',
        exampleJa: '彼女は卒業後、経済的に自立した。',
        collocation: '対義語: dependent ｜ コロケーション: be independent of 〜'
      }
    ],

    high_school: [
      {
        word: 'ambiguous',
        meaning: '曖昧な・多義的な',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '複数の解釈ができてしまい、どれが意図か特定できないニュアンス。',
        exampleEn: 'His ambiguous reply left everyone confused.',
        exampleJa: '彼の曖昧な返答は皆を困惑させた。',
        confused: 'vague は「ぼんやりして不明瞭」、ambiguous は「2通り以上に解釈できる」。'
      },
      {
        word: 'inevitable',
        meaning: '避けられない・必然的な',
        pos: 'adj',
        posJa: '形容詞',
        nuance: 'どれだけ対策しても起こることを止められない不可避さ。',
        exampleEn: 'Change is an inevitable part of technological progress.',
        exampleJa: '変化は技術進歩において避けられない一部だ。',
        confused: 'evitable（避けうる）の否定形。invaluable（非常に貴重な）と接頭辞の意味を混同注意。'
      },
      {
        word: 'sustain',
        meaning: '維持する・支える',
        pos: 'verb',
        posJa: '動詞',
        nuance: '長期的にエネルギーや仕組みを保ち続ける（sustainable の語源）。',
        exampleEn: 'The soil can no longer sustain large crops.',
        exampleJa: 'その土壌はもはや大量の作物を支えられない。',
        confused: 'maintain は「点検・保守して保つ」、sustain は「生命・成長・継続を根底から支える」。'
      },
      {
        word: 'consequence',
        meaning: '（行動の）結果・帰結',
        pos: 'noun',
        posJa: '名詞',
        nuance: 'ある選択や行動のあとに生じる結果。やや重い・否定的な文脈でもよく使う。',
        exampleEn: 'You must accept the consequences of your decision.',
        exampleJa: '自分の決断の結果を受け入れなければならない。',
        confused: 'sequence（連続・順序）と混同注意。result より「因果の帰結」を強調。'
      },
      {
        word: 'arbitrary',
        meaning: '恣意的な・独断的な',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '明確な根拠やルールがなく、個人の気分や気まぐれで決めること。',
        exampleEn: 'The deadline seemed completely arbitrary.',
        exampleJa: 'その締め切りはまったく根拠のないものに思えた。',
        confused: 'random は「無作為（統計的）」、arbitrary は「理由のない独断・気まぐれ」。'
      },
      {
        word: 'compromise',
        meaning: '妥協・妥協する',
        pos: 'noun',
        posJa: '名詞・動詞',
        nuance: '双方が少しずつ譲り合って合意点を探ること。品質を損なう意味でも使う。',
        exampleEn: 'Both sides finally reached a fair compromise.',
        exampleJa: '双方はついに公正な妥協点に達した。',
        confused: 'promise（約束）とつづりが似るが、com（共に）＋promise で「歩み寄り」の意味。'
      },
      {
        word: 'allocate',
        meaning: '割り当てる・配分する',
        pos: 'verb',
        posJa: '動詞',
        nuance: '限られた予算・時間・人員などを目的別に計画的に振り分けること。',
        exampleEn: 'The city allocated more funds to public schools.',
        exampleJa: '市は公立学校により多くの予算を割り当てた。',
        confused: 'locate（位置を特定する）と混同注意。allocate は資源配分。'
      },
      {
        word: 'coherent',
        meaning: '首尾一貫した・筋の通った',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '文章や主張の各部分が論理的につながり、分かりやすくまとまっている状態。',
        exampleEn: 'She presented a coherent argument during the debate.',
        exampleJa: '彼女は討論で筋の通った主張を展開した。',
        confused: 'inherent（固有の・本来備わった）とつづりが似ているが意味は別。'
      },
      {
        word: 'controversial',
        meaning: '議論を呼ぶ・物議を醸す',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '賛否が大きく分かれ、激しい議論や対立を生むテーマに使う。',
        exampleEn: 'The new tax policy proved highly controversial.',
        exampleJa: 'その新しい税制は大きな物議を醸す結果となった。',
        confused: 'contradictory（矛盾した）と混同注意。controversial は「賛否両論」。'
      },
      {
        word: 'deteriorate',
        meaning: '悪化する・劣化する',
        pos: 'verb',
        posJa: '動詞',
        nuance: '健康・関係・品質・環境などが時間とともに次第に悪くなっていくこと。',
        exampleEn: 'Air quality deteriorated rapidly during the dry season.',
        exampleJa: '乾季の間に大気の質が急速に悪化した。',
        confused: 'decline は「数値の低下や衰退」、deteriorate は「状態や質の悪化」。'
      },
      {
        word: 'eloquent',
        meaning: '雄弁な・説得力のある',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '言葉選びや話し方が洗練されていて、聞き手の心を強く動かすこと。',
        exampleEn: 'He delivered an eloquent speech on human rights.',
        exampleJa: '彼は人権について説得力のある雄弁なスピーチを行った。',
        confused: 'fluent（流暢な）は「淀みなく話せる」、eloquent は「表現力・説得力が高い」。'
      },
      {
        word: 'fluctuate',
        meaning: '変動する・上下する',
        pos: 'verb',
        posJa: '動詞',
        nuance: '価格・気温・需要などが波のように上がったり下がったり不規則に動くこと。',
        exampleEn: 'Oil prices fluctuate depending on global demand.',
        exampleJa: '原油価格は世界需要に応じて変動する。',
        confused: 'vary（多様に異なる）より「時間経過での上下の揺れ動き」を強調。'
      },
      {
        word: 'hypothesis',
        meaning: '仮説',
        pos: 'noun',
        posJa: '名詞',
        nuance: 'まだ証明されていないが、実験や観察で検証するための仮の説明。',
        exampleEn: 'The experiment was designed to test her hypothesis.',
        exampleJa: 'その実験は彼女の仮説を検証するために設計された。',
        confused: 'theory（理論）は証拠に裏打ちされた体系、hypothesis は検証前の「仮説」。'
      },
      {
        word: 'implement',
        meaning: '実行する・導入する',
        pos: 'verb',
        posJa: '動詞',
        nuance: '計画・政策・ルールなどを単なる案で終わらせず、現場で実際に運用すること。',
        exampleEn: 'The company will implement the new safety rules next month.',
        exampleJa: 'その会社は来月、新しい安全規則を導入する。',
        confused: 'complement（補完する）や supplement（補足する）とつづり混同に注意。'
      },
      {
        word: 'legitimate',
        meaning: '正当な・合法的な',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '法律・ルール・道理に照らして妥当で認められるニュアンス。',
        exampleEn: 'Customers raised legitimate concerns about data privacy.',
        exampleJa: '顧客はデータプライバシーについて正当な懸念を提起した。',
        confused: 'legal（法律上の）より広く、「道理にかなって妥当な」という意味も含む。'
      },
      {
        word: 'mitigate',
        meaning: '軽減する・和らげる',
        pos: 'verb',
        posJa: '動詞',
        nuance: '災害・リスク・痛みなどの深刻な悪影響を少しでも小さく抑えること。',
        exampleEn: 'Planting trees helps mitigate urban heat.',
        exampleJa: '植樹は都市の暑さを和らげるのに役立つ。',
        confused: 'migrate（移住する・移行する）とつづりが非常に似ているので注意。'
      },
      {
        word: 'notorious',
        meaning: '悪名高い',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '悪い理由や不祥事・渋滞などで広く知れ渡っていること。',
        exampleEn: 'This intersection is notorious for heavy traffic jams.',
        exampleJa: 'この交差点はひどい渋滞で悪名高い。',
        confused: 'famous（有名な）は中立・肯定的、notorious は必ずマイナス面で有名。'
      },
      {
        word: 'obsolete',
        meaning: '時代遅れの・廃れた',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '新しい技術や方法が登場したために、もはや使われなくなった状態。',
        exampleEn: 'Floppy disks have become completely obsolete.',
        exampleJa: 'フロッピーディスクは完全に時代遅れになった。',
        confused: 'absolute（絶対的な）と発音・つづりが似ているので見分けよう。'
      },
      {
        word: 'plausible',
        meaning: 'もっともらしい・妥当そうな',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '確証はないが一理あり、十分に起こりえそう・信じられそうな印象。',
        exampleEn: 'That sounds like a plausible explanation for the delay.',
        exampleJa: 'それは遅延の理由としてもっともらしい説明に聞こえる。',
        confused: 'possible（可能な）より「筋が通っていて納得感がある」ニュアンス。'
      },
      {
        word: 'reluctant',
        meaning: '気が進まない・渋る',
        pos: 'adj',
        posJa: '形容詞',
        nuance: 'やりたくない気持ちやためらいがあり、すぐには動きたくない状態。',
        exampleEn: 'He was reluctant to share his personal details.',
        exampleJa: '彼は個人情報を共有することに気が進まなかった。',
        confused: 'relevant（関連のある）と見た目・音が似ているので混同に注意。'
      },
      {
        word: 'substantial',
        meaning: 'かなりの・実質的な',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '量・金額・影響などが無視できないほど大きく、しっかりした実体があること。',
        exampleEn: 'The project made substantial progress this quarter.',
        exampleJa: 'そのプロジェクトは今四半期に大幅な進展を見せた。',
        confused: 'sufficient（十分な）は基準を満たすこと、substantial は「規模が大きい」。'
      },
      {
        word: 'tentative',
        meaning: '仮の・暫定的な',
        pos: 'adj',
        posJa: '形容詞',
        nuance: 'まだ最終確定しておらず、今後の状況次第で変更される可能性がある予定や案。',
        exampleEn: 'We set a tentative date for the autumn festival.',
        exampleJa: '秋祭りの暫定的な日程を決めた。',
        confused: 'attentive（注意深い・気配りのある）と混同しないようにしよう。'
      },
      {
        word: 'undermine',
        meaning: '徐々に弱める・損なう',
        pos: 'verb',
        posJa: '動詞',
        nuance: '足元を掘り崩すように、信頼や基盤を少しずつ弱体化させること。',
        exampleEn: 'Spreading rumors can undermine trust within a team.',
        exampleJa: '噂を広めることはチーム内の信頼を損ないうる。',
        confused: 'underline（下線を引く・強調する）と1文字違いなので注意。'
      },
      {
        word: 'vulnerable',
        meaning: '脆弱な・傷つきやすい',
        pos: 'adj',
        posJa: '形容詞',
        nuance: '攻撃・病気・災害・批判などに対して守りが弱く影響を受けやすい状態。',
        exampleEn: 'Coastal towns are vulnerable to rising sea levels.',
        exampleJa: '沿岸の町は海面上昇に対して脆弱だ。',
        confused: 'valuable（貴重な）と見間違えやすいが、意味はまったく異なる。'
      },
      {
        word: 'prevalent',
        meaning: '広く普及した・流行している',
        pos: 'adj',
        posJa: '形容詞',
        nuance: 'ある地域や時代において、習慣・病気・考え方などが広く見られること。',
        exampleEn: 'Remote work has become prevalent across many industries.',
        exampleJa: 'リモートワークは多くの業界で広く普及した。',
        confused: 'prevent（防ぐ）とは無関係。prevail（普及する・勝る）の形容詞形。'
      }
    ],

    general: [
      {
        word: 'pragmatic',
        meaning: '実用的な・現実主義の',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ギリシャ語 pragma（行為・実務）に由来。理想論より実際の効果を重視。',
        exampleEn: 'The committee adopted a pragmatic approach to budget reform.',
        exampleJa: '委員会は予算改革に対して現実的なアプローチを採用した。',
        synonyms: 'practical / realistic / down-to-earth'
      },
      {
        word: 'ubiquitous',
        meaning: '至る所にある・遍在する',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 ubique（どこにでも）＋-ous（〜の性質を持つ）。',
        exampleEn: 'Smartphones have become ubiquitous in modern daily life.',
        exampleJa: 'スマートフォンは現代の日常生活の至る所に存在するようになった。',
        synonyms: 'omnipresent / pervasive / universal'
      },
      {
        word: 'ephemeral',
        meaning: 'はかない・つかの間の',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ギリシャ語 epi（〜の間）＋hemera（1日）＝「1日しか続かない」。',
        exampleEn: 'Cherry blossoms are admired for their ephemeral beauty.',
        exampleJa: '桜はそのはかない美しさゆえに愛でられている。',
        synonyms: 'fleeting / transient / short-lived'
      },
      {
        word: 'alleviate',
        meaning: '（苦痛や負担を）和らげる',
        pos: 'verb',
        posJa: '動詞',
        etymology: 'ラテン語 ad-（〜へ）＋levis（軽い）＝「重荷を軽くする」。',
        exampleEn: 'New transit lines were built to alleviate urban congestion.',
        exampleJa: '都市の渋滞を緩和するために新しい交通路線が建設された。',
        synonyms: 'ease / relieve / mitigate'
      },
      {
        word: 'paradigm',
        meaning: '枠組み・模範・思考の前提',
        pos: 'noun',
        posJa: '名詞',
        etymology: 'ギリシャ語 para-（横に）＋deiknynai（示す）＝「並べて見せる手本」。',
        exampleEn: 'Generative AI has triggered a paradigm shift in software work.',
        exampleJa: '生成AIはソフトウェア開発におけるパラダイムシフトを引き起こした。',
        synonyms: 'framework / model / archetype'
      },
      {
        word: 'scrutinize',
        meaning: '精査する・綿密に調べる',
        pos: 'verb',
        posJa: '動詞',
        etymology: 'ラテン語 scrutari（細部まで探し調べる）に由来。',
        exampleEn: 'Auditors will scrutinize every expense report.',
        exampleJa: '監査人はすべての経費報告書を綿密に精査する予定だ。',
        synonyms: 'examine closely / inspect / dissect'
      },
      {
        word: 'ambivalent',
        meaning: '相反する感情を抱いた',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 ambi-（両方）＋valere（力を持つ）＝「両極の感情が拮抗」。',
        exampleEn: 'Many residents felt ambivalent about the rapid redevelopment.',
        exampleJa: '多くの住民は急速な再開発に対して複雑な（賛否両面の）感情を抱いた。',
        synonyms: 'conflicted / torn / mixed'
      },
      {
        word: 'benevolent',
        meaning: '慈悲深い・善意のある',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 bene（良く）＋volens（望む）＝「他者の幸いを願う」。',
        exampleEn: 'A benevolent donor funded scholarships for local students.',
        exampleJa: '慈善心に富む寄付者が地元学生のための奨学金を支援した。',
        synonyms: 'compassionate / charitable / benign'
      },
      {
        word: 'candid',
        meaning: '率直な・ありのままの',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 candidus（純白の・曇りのない）＝「隠し立てのない」。',
        exampleEn: 'We appreciated her candid feedback on the proposal.',
        exampleJa: '提案書に対する彼女の率直なフィードバックに感謝した。',
        synonyms: 'frank / forthright / outspoken'
      },
      {
        word: 'discrepancy',
        meaning: '食い違い・不一致',
        pos: 'noun',
        posJa: '名詞',
        etymology: 'ラテン語 dis-（離れて）＋crepare（鳴る）＝「音が調和しない」。',
        exampleEn: 'The accountant noticed a discrepancy between the two ledgers.',
        exampleJa: '会計士は2つの帳簿の間の食い違いに気づいた。',
        synonyms: 'inconsistency / mismatch / divergence'
      },
      {
        word: 'exacerbate',
        meaning: '（問題や症状を）悪化させる',
        pos: 'verb',
        posJa: '動詞',
        etymology: 'ラテン語 ex-（強意）＋acerbus（苦い・厳しい）＝「さらに厳しくする」。',
        exampleEn: 'Prolonged drought could exacerbate regional food shortages.',
        exampleJa: '長引く干ばつは地域の食糧不足をさらに悪化させうる。',
        synonyms: 'aggravate / worsen / intensify'
      },
      {
        word: 'fastidious',
        meaning: '細部にこだわる・几帳面な',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 fastidium（潔癖・嫌悪）に由来し「妥協しない厳密さ」へ。',
        exampleEn: 'The curator is fastidious about lighting and humidity control.',
        exampleJa: 'その学芸員は照明と湿度管理に極めて厳密にこだわる。',
        synonyms: 'meticulous / painstaking / exacting'
      },
      {
        word: 'gregarious',
        meaning: '社交的な・群れを好む',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 grex（群れ）＋-arious＝「仲間と集まるのを好む」。',
        exampleEn: 'His gregarious personality made networking effortless.',
        exampleJa: '彼の社交的な性格のおかげで人脈づくりが容易だった。',
        synonyms: 'sociable / outgoing / convivial'
      },
      {
        word: 'hegemony',
        meaning: '覇権・主導権',
        pos: 'noun',
        posJa: '名詞',
        etymology: 'ギリシャ語 hegemon（指導者・先導者）に由来。',
        exampleEn: 'Historians studied the economic hegemony of maritime empires.',
        exampleJa: '歴史家たちは海洋帝国の経済的覇権を研究した。',
        synonyms: 'dominance / supremacy / leadership'
      },
      {
        word: 'idiosyncrasy',
        meaning: '特有の癖・個性的な特徴',
        pos: 'noun',
        posJa: '名詞',
        etymology: 'ギリシャ語 idios（固有の）＋synkrasis（気質の配合）。',
        exampleEn: 'Every programming language has its own quirks and idiosyncrasies.',
        exampleJa: 'どのプログラミング言語にも独自の癖や特有の仕様がある。',
        synonyms: 'quirk / eccentricity / peculiarity'
      },
      {
        word: 'juxtapose',
        meaning: '並置する・並べて対比する',
        pos: 'verb',
        posJa: '動詞',
        etymology: 'ラテン語 juxta（隣に）＋フランス語 poser（置く）。',
        exampleEn: 'The exhibition juxtaposes classical paintings with digital art.',
        exampleJa: 'その展覧会は古典絵画とデジタルアートを並置して対比させている。',
        synonyms: 'place side by side / contrast / set against'
      },
      {
        word: 'lucid',
        meaning: '明快な・分かりやすい',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 lux（光）に由来し「光が差し込むように明晰な」。',
        exampleEn: 'The author gives a lucid overview of quantum mechanics.',
        exampleJa: '著者は量子力学について明快な概観を示している。',
        synonyms: 'clear / articulate / intelligible'
      },
      {
        word: 'magnanimous',
        meaning: '度量の大きい・寛大な',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 magnus（大きい）＋animus（魂・心）＝「心が大きい」。',
        exampleEn: 'She was magnanimous in victory and praised her opponent.',
        exampleJa: '彼女は勝利の際も寛大で、対戦相手を称賛した。',
        synonyms: 'generous / noble / forgiving'
      },
      {
        word: 'nuance',
        meaning: '微妙な差異・繊細なニュアンス',
        pos: 'noun',
        posJa: '名詞',
        etymology: 'フランス語 nuer（雲のように陰影をつける）← ラテン語 nubes（雲）。',
        exampleEn: 'Literary translation demands sensitivity to cultural nuance.',
        exampleJa: '文芸翻訳には文化的な微妙なニュアンスへの感性が求められる。',
        synonyms: 'subtlety / shade of meaning / distinction'
      },
      {
        word: 'ostentatious',
        meaning: '派手で見せびらかすような',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 ostentare（誇示する・見せびらかす）に由来。',
        exampleEn: 'They preferred modest design over ostentatious luxury.',
        exampleJa: '彼らは誇示的な豪華さより控えめなデザインを好んだ。',
        synonyms: 'showy / flamboyant / pretentious'
      },
      {
        word: 'pernicious',
        meaning: '極めて有害な・じわじわ害を及ぼす',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 per-（完全に）＋nex（破滅・死）に由来。',
        exampleEn: 'Misinformation can have a pernicious effect on public trust.',
        exampleJa: '誤情報は社会の信頼に対してじわじわと深刻な悪影響を及ぼしうる。',
        synonyms: 'harmful / destructive / insidious'
      },
      {
        word: 'quintessential',
        meaning: '典型的な・真髄を表す',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 quinta essentia（第五元素＝最も純粋な本質）。',
        exampleEn: 'Kyoto is often described as the quintessential historic city.',
        exampleJa: '京都はしばしば歴史都市の真髄として語られる。',
        synonyms: 'archetypal / classic / definitive'
      },
      {
        word: 'resilient',
        meaning: '回復力のある・しなやかな',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 re-（再び）＋salire（跳ねる）＝「跳ね返って元に戻る」。',
        exampleEn: 'Diversified supply chains are more resilient to shocks.',
        exampleJa: '分散化されたサプライチェーンは衝撃に対してより高い回復力を持つ。',
        synonyms: 'adaptable / hardy / buoyant'
      },
      {
        word: 'serendipity',
        meaning: '思いがけない幸運な発見',
        pos: 'noun',
        posJa: '名詞',
        etymology: 'スリランカの古名 Serendip の童話「3人の王子」に由来する造語。',
        exampleEn: 'Many breakthroughs in science began with pure serendipity.',
        exampleJa: '科学における多くの大発見は純粋な偶然の幸運から始まった。',
        synonyms: 'happy accident / good fortune / kismet'
      },
      {
        word: 'tenacious',
        meaning: '粘り強い・不屈の',
        pos: 'adj',
        posJa: '形容詞',
        etymology: 'ラテン語 tenere（しっかり握る）に由来＝「簡単には手放さない」。',
        exampleEn: 'Her tenacious research finally uncovered the missing archive.',
        exampleJa: '彼女の粘り強い調査がついに失われていた資料を見つけ出した。',
        synonyms: 'persistent / determined / resolute'
      }
    ]
  };

  // DOM 参照
  const el = {
    screenStart: document.getElementById('screen-start'),
    screenQuiz: document.getElementById('screen-quiz'),
    screenResult: document.getElementById('screen-result'),
    levelGrid: document.getElementById('level-grid'),
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    quizLevelBadge: document.getElementById('quiz-level-badge'),
    quizProgressText: document.getElementById('quiz-progress-text'),
    quizScoreText: document.getElementById('quiz-score-text'),
    btnQuitQuiz: document.getElementById('btn-quit-quiz'),
    quizProgressBar: document.getElementById('quiz-progress-bar'),
    quizProgressFill: document.getElementById('quiz-progress-fill'),
    kindergartenVisual: document.getElementById('kindergarten-visual'),
    kindergartenVisualStage: document.getElementById('kindergarten-visual-stage'),
    questionPrompt: document.getElementById('question-prompt'),
    questionWord: document.getElementById('question-word'),
    btnSpeak: document.getElementById('btn-speak'),
    speechNote: document.getElementById('speech-note'),
    choicesGrid: document.getElementById('choices-grid'),
    feedbackPanel: document.getElementById('feedback-panel'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackAnswer: document.getElementById('feedback-answer'),
    explanationBody: document.getElementById('explanation-body'),
    btnNext: document.getElementById('btn-next'),
    resultBadge: document.getElementById('result-badge'),
    resultLevelLabel: document.getElementById('result-level-label'),
    resultHeading: document.getElementById('result-heading'),
    resultSubtitle: document.getElementById('result-subtitle'),
    resultScore: document.getElementById('result-score'),
    resultNewBest: document.getElementById('result-new-best'),
    resultBestScore: document.getElementById('result-best-score'),
    btnRetry: document.getElementById('btn-retry'),
    btnBackStart: document.getElementById('btn-back-start'),
    reviewPerfect: document.getElementById('review-perfect'),
    reviewList: document.getElementById('review-list')
  };

  // ゲーム状態
  const state = {
    selectedLevel: 'kindergarten',
    questions: [],
    currentIndex: 0,
    score: 0,
    answered: false,
    missedItems: [],
    speechSupported: false
  };

  // GA4 安全送信
  function trackEvent(eventName, params) {
    try {
      const payload = Object.assign({ game_name: 'vocab_quiz' }, params || {});
      if (window.GaTracker && typeof window.GaTracker.track === 'function') {
        window.GaTracker.track(eventName, payload);
      } else if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, payload);
      }
    } catch (_err) {
      // GA4 未配置・file:// 直開き時でもゲーム進行を止めない
    }
  }

  // localStorage 安全読み書き
  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // プライベートブラウズやストレージ制限時は無視
    }
  }

  function getBestScore(levelId) {
    const raw = safeGetStorage(STORAGE_BEST_PREFIX + levelId);
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0 || num > TOTAL_QUESTIONS) {
      return null;
    }
    return Math.floor(num);
  }

  function saveBestScore(levelId, score) {
    const prev = getBestScore(levelId);
    const isNewBest = prev === null || score > prev;
    const nextBest = isNewBest ? score : prev;
    if (isNewBest) {
      safeSetStorage(STORAGE_BEST_PREFIX + levelId, String(score));
    }
    return { bestScore: nextBest, isNewBest: isNewBest };
  }

  function getRecentHistory(levelId) {
    const raw = safeGetStorage(STORAGE_HISTORY_PREFIX + levelId);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveRecentHistory(levelId, pickedWords) {
    const prev = getRecentHistory(levelId);
    const merged = prev.concat(pickedWords);
    const trimmed = merged.slice(-HISTORY_LIMIT);
    try {
      safeSetStorage(STORAGE_HISTORY_PREFIX + levelId, JSON.stringify(trimmed));
    } catch (_err) {
      // Ignore serialization or storage errors
    }
  }

  // 配列シャッフル（Fisher-Yates）
  function shuffle(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getLevelMeta(levelId) {
    for (let i = 0; i < LEVELS.length; i += 1) {
      if (LEVELS[i].id === levelId) return LEVELS[i];
    }
    return LEVELS[0];
  }

  // Web Speech API 安全読み上げ
  function detectSpeechSupport() {
    try {
      return (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance === 'function'
      );
    } catch (_err) {
      return false;
    }
  }

  function speakWord(word, triggerBtn) {
    if (!state.speechSupported || !word) return;
    try {
      const synth = window.speechSynthesis;
      if (!synth || typeof synth.speak !== 'function') return;
      synth.cancel();

      const utter = new window.SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = state.selectedLevel === 'kindergarten' ? 0.85 : 0.95;

      const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
      if (Array.isArray(voices) && voices.length > 0) {
        const enUsVoice =
          voices.find(function (v) {
            return v.lang === 'en-US';
          }) ||
          voices.find(function (v) {
            return v.lang && v.lang.toLowerCase().indexOf('en') === 0;
          });
        if (enUsVoice) {
          utter.voice = enUsVoice;
        }
      }

      if (triggerBtn) {
        triggerBtn.classList.add('is-speaking');
        utter.onend = function () {
          triggerBtn.classList.remove('is-speaking');
        };
        utter.onerror = function () {
          triggerBtn.classList.remove('is-speaking');
        };
      }

      synth.speak(utter);
    } catch (_err) {
      if (triggerBtn) triggerBtn.classList.remove('is-speaking');
    }
  }

  // 幼稚園レベル向け：大きな正解イラストSVG生成（外部画像不使用）
  function buildKindergartenSvg(item) {
    const bg = item.bg || '#fffbeb';
    const accent = item.accent || '#f59e0b';
    const emoji = item.emoji || '🌟';

    return (
      '<svg viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      item.word +
      '">' +
      '<defs>' +
      '<radialGradient id="kgGlow" cx="50%" cy="45%" r="55%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />' +
      '<stop offset="100%" stop-color="' +
      bg +
      '" stop-opacity="1" />' +
      '</radialGradient>' +
      '</defs>' +
      '<rect width="240" height="150" rx="16" fill="url(#kgGlow)" />' +
      '<circle cx="34" cy="28" r="14" fill="' +
      accent +
      '" opacity="0.16" />' +
      '<circle cx="208" cy="122" r="18" fill="' +
      accent +
      '" opacity="0.16" />' +
      '<circle cx="206" cy="28" r="8" fill="' +
      accent +
      '" opacity="0.22" />' +
      '<circle cx="120" cy="76" r="52" fill="#ffffff" stroke="' +
      accent +
      '" stroke-width="3" stroke-dasharray="6 5" opacity="0.88" />' +
      '<text x="120" y="96" text-anchor="middle" font-size="66">' +
      emoji +
      '</text>' +
      '</svg>'
    );
  }

  // 10問と4択を生成（直近履歴を回避し、同レベル・品詞を意識してダミー選出）
  function buildQuizSession(levelId) {
    const pool = WORD_BANK[levelId] || [];
    const recentWords = getRecentHistory(levelId);
    const recentSet = new Set(recentWords);

    const unseen = pool.filter(function (item) {
      return !recentSet.has(item.word);
    });
    const seen = pool.filter(function (item) {
      return recentSet.has(item.word);
    });

    const selected = shuffle(unseen).slice(0, TOTAL_QUESTIONS);
    if (selected.length < TOTAL_QUESTIONS) {
      const needed = TOTAL_QUESTIONS - selected.length;
      const fill = shuffle(seen).slice(0, needed);
      for (let i = 0; i < fill.length; i += 1) {
        selected.push(fill[i]);
      }
    }

    const pickedWords = selected.map(function (item) {
      return item.word;
    });
    saveRecentHistory(levelId, pickedWords);

    return selected.map(function (correctItem) {
      const samePos = pool.filter(function (cand) {
        return cand.word !== correctItem.word && cand.pos === correctItem.pos;
      });
      const otherPos = pool.filter(function (cand) {
        return cand.word !== correctItem.word && cand.pos !== correctItem.pos;
      });

      const distractors = shuffle(samePos).slice(0, 3);
      if (distractors.length < 3) {
        const extra = shuffle(otherPos).slice(0, 3 - distractors.length);
        for (let i = 0; i < extra.length; i += 1) {
          distractors.push(extra[i]);
        }
      }

      const choices = shuffle([correctItem].concat(distractors)).map(function (item) {
        return {
          word: item.word,
          meaning: item.meaning,
          emoji: item.emoji || '',
          isCorrect: item.word === correctItem.word
        };
      });

      return {
        item: correctItem,
        choices: choices
      };
    });
  }

  // 画面切り替え
  function showScreen(screenEl) {
    el.screenStart.classList.remove('is-active');
    el.screenQuiz.classList.remove('is-active');
    el.screenResult.classList.remove('is-active');
    screenEl.classList.add('is-active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // スタート画面のレベルカード描画
  function renderLevelCards() {
    el.levelGrid.innerHTML = '';

    LEVELS.forEach(function (lvl) {
      const best = getBestScore(lvl.id);
      const isSelected = state.selectedLevel === lvl.id;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card' + (isSelected ? ' is-selected' : '');
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', String(isSelected));
      card.dataset.level = lvl.id;

      const bestText = best === null ? '未挑戦' : 'ベスト ' + best + '/10';
      const bestClass = best === null ? 'level-best-badge' : 'level-best-badge has-score';

      card.innerHTML =
        '<div class="level-card-top">' +
        '<span class="level-icon" aria-hidden="true">' +
        lvl.icon +
        '</span>' +
        '<span class="' +
        bestClass +
        '">' +
        bestText +
        '</span>' +
        '</div>' +
        '<div class="level-name">' +
        lvl.name +
        '</div>' +
        '<div class="level-en">' +
        lvl.enLabel +
        '</div>' +
        '<div class="level-desc">' +
        lvl.desc +
        '</div>';

      card.addEventListener('click', function () {
        state.selectedLevel = lvl.id;
        renderLevelCards();
      });

      el.levelGrid.appendChild(card);
    });
  }

  // クイズ開始
  function startQuiz(levelId) {
    state.selectedLevel = levelId || state.selectedLevel;
    state.questions = buildQuizSession(state.selectedLevel);
    state.currentIndex = 0;
    state.score = 0;
    state.answered = false;
    state.missedItems = [];

    const meta = getLevelMeta(state.selectedLevel);
    el.quizLevelBadge.textContent = meta.icon + ' ' + meta.shortName;
    el.screenQuiz.classList.toggle('is-kindergarten', state.selectedLevel === 'kindergarten');

    trackEvent('game_start', { level: state.selectedLevel });
    showScreen(el.screenQuiz);
    renderCurrentQuestion();
  }

  // 現在の問題を描画
  function renderCurrentQuestion() {
    const q = state.questions[state.currentIndex];
    const item = q.item;
    const qNum = state.currentIndex + 1;
    const isKinder = state.selectedLevel === 'kindergarten';

    state.answered = false;

    el.quizProgressText.textContent = qNum + ' / ' + TOTAL_QUESTIONS;
    el.quizScoreText.textContent = isKinder
      ? 'ほし: ⭐ ' + state.score
      : 'スコア: ' + state.score;
    el.quizProgressBar.setAttribute('aria-valuenow', String(qNum));
    el.quizProgressFill.style.width = (qNum / TOTAL_QUESTIONS) * 100 + '%';

    // 幼稚園レベル特別仕様：問題と同時に正解イラストを表示
    if (isKinder) {
      el.kindergartenVisual.hidden = false;
      el.kindergartenVisualStage.innerHTML = buildKindergartenSvg(item);
      el.questionPrompt.textContent = 'この えいたんごは どれかな？';
    } else {
      el.kindergartenVisual.hidden = true;
      el.kindergartenVisualStage.innerHTML = '';
      el.questionPrompt.textContent = 'この英単語の意味として最も近いものは？';
    }

    el.questionWord.textContent = item.word;
    el.btnSpeak.hidden = !state.speechSupported;
    el.speechNote.hidden = state.speechSupported;

    // 4択ボタン生成
    el.choicesGrid.innerHTML = '';
    q.choices.forEach(function (choice, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.index = String(idx);

      if (isKinder) {
        btn.innerHTML =
          '<span class="choice-emoji" aria-hidden="true">' +
          choice.emoji +
          '</span>' +
          '<span class="choice-text">' +
          choice.meaning +
          '</span>';
      } else {
        btn.innerHTML =
          '<span class="choice-key">' +
          CHOICE_KEYS[idx] +
          '</span>' +
          '<span class="choice-text">' +
          choice.meaning +
          '</span>';
      }

      btn.addEventListener('click', function () {
        handleAnswer(idx);
      });

      el.choicesGrid.appendChild(btn);
    });

    el.feedbackPanel.hidden = true;
    el.feedbackPanel.className = 'feedback-panel';
  }

  // 解説HTML生成（レベル別に内容を出し分け）
  function buildExplanationRows(levelId, item) {
    const rows = [];

    if (levelId === 'kindergarten') {
      rows.push({
        label: 'いみ と れいぶん',
        value: item.word + ' ＝ ' + item.meaning,
        sub: item.exampleEn + '（' + item.exampleJa + '）'
      });
      if (item.tip) {
        rows.push({
          label: 'おぼえかたヒント',
          value: item.tip,
          sub: ''
        });
      }
    } else if (levelId === 'elementary') {
      rows.push({
        label: '例文',
        value: item.exampleEn,
        sub: item.exampleJa
      });
      if (item.tip) {
        rows.push({
          label: 'ワンポイント解説',
          value: item.tip,
          sub: ''
        });
      }
    } else if (levelId === 'junior_high') {
      rows.push({
        label: '品詞',
        value: item.posJa || item.pos,
        sub: ''
      });
      rows.push({
        label: '例文',
        value: item.exampleEn,
        sub: item.exampleJa
      });
      if (item.collocation) {
        rows.push({
          label: '類義語・コロケーション',
          value: item.collocation,
          sub: ''
        });
      }
    } else if (levelId === 'high_school') {
      rows.push({
        label: 'ニュアンス解説（' + (item.posJa || item.pos) + '）',
        value: item.nuance,
        sub: ''
      });
      rows.push({
        label: '例文',
        value: item.exampleEn,
        sub: item.exampleJa
      });
      if (item.confused) {
        rows.push({
          label: '混同しやすい語との違い',
          value: item.confused,
          sub: ''
        });
      }
    } else {
      rows.push({
        label: '語源・成り立ち（' + (item.posJa || item.pos) + '）',
        value: item.etymology,
        sub: ''
      });
      rows.push({
        label: '教養例文',
        value: item.exampleEn,
        sub: item.exampleJa
      });
      if (item.synonyms) {
        rows.push({
          label: '類義語',
          value: item.synonyms,
          sub: ''
        });
      }
    }

    return rows;
  }

  // 回答処理
  function handleAnswer(selectedIndex) {
    if (state.answered) return;
    state.answered = true;

    const q = state.questions[state.currentIndex];
    const item = q.item;
    const chosen = q.choices[selectedIndex];
    const isCorrect = Boolean(chosen && chosen.isCorrect);
    const isKinder = state.selectedLevel === 'kindergarten';

    if (isCorrect) {
      state.score += 1;
    } else {
      state.missedItems.push(item);
    }

    trackEvent('vocab_answer', {
      level: state.selectedLevel,
      is_correct: isCorrect,
      question_index: state.currentIndex + 1
    });

    el.quizScoreText.textContent = isKinder
      ? 'ほし: ⭐ ' + state.score
      : 'スコア: ' + state.score;

    const buttons = el.choicesGrid.querySelectorAll('.choice-btn');
    buttons.forEach(function (btn, idx) {
      btn.disabled = true;
      const choice = q.choices[idx];
      if (choice.isCorrect) {
        btn.classList.add('is-correct');
      } else if (idx === selectedIndex) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dimmed');
      }
    });

    // フィードバック演出
    el.feedbackPanel.className = 'feedback-panel';
    if (isKinder) {
      el.feedbackPanel.classList.add('is-kinder-positive');
      if (isCorrect) {
        el.feedbackIcon.textContent = '💮';
        el.feedbackTitle.textContent = 'はなまる！ だいせいかい！';
      } else {
        el.feedbackIcon.textContent = '🌟';
        el.feedbackTitle.textContent = 'ナイスチャレンジ！ つぎも がんばろう！';
      }
      el.feedbackAnswer.textContent =
        item.emoji + ' ' + item.word + ' は「' + item.meaning + '」だよ';
    } else if (isCorrect) {
      el.feedbackPanel.classList.add('is-correct');
      el.feedbackIcon.textContent = '⭕';
      el.feedbackTitle.textContent = '正解！';
      el.feedbackAnswer.textContent = item.word + ' ＝ ' + item.meaning;
    } else {
      el.feedbackPanel.classList.add('is-wrong');
      el.feedbackIcon.textContent = '✖️';
      el.feedbackTitle.textContent = 'おしい！ 正解を確認しよう';
      el.feedbackAnswer.textContent = '正解：' + item.word + ' ＝ ' + item.meaning;
    }

    // 解説描画
    el.explanationBody.innerHTML = '';
    const rows = buildExplanationRows(state.selectedLevel, item);
    rows.forEach(function (row) {
      const box = document.createElement('div');
      box.className = 'exp-row';

      const labelEl = document.createElement('span');
      labelEl.className = 'exp-label';
      labelEl.textContent = row.label;
      box.appendChild(labelEl);

      const valEl = document.createElement('span');
      valEl.className = 'exp-value';
      valEl.textContent = row.value;
      box.appendChild(valEl);

      if (row.sub) {
        const subEl = document.createElement('span');
        subEl.className = 'exp-sub';
        subEl.textContent = row.sub;
        box.appendChild(subEl);
      }

      el.explanationBody.appendChild(box);
    });

    const isLast = state.currentIndex >= TOTAL_QUESTIONS - 1;
    el.btnNext.innerHTML = isLast
      ? '<span>結果を見る</span><span aria-hidden="true">🏆</span>'
      : '<span>次の問題へ</span><span aria-hidden="true">→</span>';

    el.feedbackPanel.hidden = false;
  }

  // 次の問題 or リザルト遷移
  function goNext() {
    if (!state.answered) return;
    if (state.currentIndex < TOTAL_QUESTIONS - 1) {
      state.currentIndex += 1;
      renderCurrentQuestion();
    } else {
      finishQuiz();
    }
  }

  // 称号判定
  function getResultRank(score, isKinder) {
    if (score === TOTAL_QUESTIONS) {
      return isKinder
        ? {
            badge: '👑',
            title: 'えいごマスター！ ぜんもんせいかい！',
            subtitle: 'すごすぎるよ！ きらきらおうかんを プレゼント！'
          }
        : {
            badge: '👑',
            title: 'パーフェクト・マスター',
            subtitle: '全問正解！このレベルの語彙力を完全に習得しています。'
          };
    }
    if (score >= 8) {
      return isKinder
        ? {
            badge: '🏅',
            title: 'はなまるキッズ！',
            subtitle: 'とっても じょうずに できたね！ あとすこしで まんてんだよ！'
          }
        : {
            badge: '🏅',
            title: 'エクセレント・スカラー',
            subtitle: '素晴らしい成績です！あと少しでパーフェクト達成です。'
          };
    }
    if (score >= 5) {
      return isKinder
        ? {
            badge: '🌟',
            title: 'がんばりスター！',
            subtitle: 'たくさん わかったね！ もういちど あそぶと もっと おぼえられるよ！'
          }
        : {
            badge: '🌟',
            title: 'ナイス・チャレンジャー',
            subtitle: '着実に力が付いています。下の復習リストを見直して再挑戦しよう！'
          };
    }
    return isKinder
      ? {
          badge: '🌱',
          title: 'わくわくチャレンジャー！',
          subtitle: 'さいごまで がんばったね！ いっしょに ことばを おぼえよう！'
        }
      : {
          badge: '🌱',
          title: 'ボキャブラリー・ビギナー',
          subtitle: 'まずは出会った単語を覚えるところから。復習リストを活用しよう！'
        };
  }

  // リザルト画面表示
  function finishQuiz() {
    const meta = getLevelMeta(state.selectedLevel);
    const isKinder = state.selectedLevel === 'kindergarten';
    const bestResult = saveBestScore(state.selectedLevel, state.score);
    const rank = getResultRank(state.score, isKinder);

    trackEvent('game_end', {
      level: state.selectedLevel,
      score: state.score,
      total: TOTAL_QUESTIONS,
      best_score: bestResult.bestScore
    });

    el.resultBadge.textContent = rank.badge;
    el.resultLevelLabel.textContent = meta.icon + ' ' + meta.name;
    el.resultHeading.textContent = rank.title;
    el.resultSubtitle.textContent = rank.subtitle;
    el.resultScore.textContent = String(state.score);
    el.resultNewBest.hidden = !bestResult.isNewBest;
    el.resultBestScore.textContent =
      'ベストスコア: ' + bestResult.bestScore + ' / ' + TOTAL_QUESTIONS;

    // 復習リスト描画
    el.reviewList.innerHTML = '';
    if (state.missedItems.length === 0) {
      el.reviewPerfect.hidden = false;
    } else {
      el.reviewPerfect.hidden = true;
      state.missedItems.forEach(function (item) {
        const li = document.createElement('li');
        li.className = 'review-item';

        const top = document.createElement('div');
        top.className = 'review-item-top';

        const wordWrap = document.createElement('div');
        wordWrap.className = 'review-word-wrap';

        const wordSpan = document.createElement('span');
        wordSpan.className = 'review-word';
        wordSpan.lang = 'en';
        wordSpan.textContent = (item.emoji ? item.emoji + ' ' : '') + item.word;

        const meaningSpan = document.createElement('span');
        meaningSpan.className = 'review-meaning';
        meaningSpan.textContent = item.meaning;

        wordWrap.appendChild(wordSpan);
        wordWrap.appendChild(meaningSpan);
        top.appendChild(wordWrap);

        if (state.speechSupported) {
          const speakBtn = document.createElement('button');
          speakBtn.type = 'button';
          speakBtn.className = 'review-speak-btn';
          speakBtn.textContent = '🔊 発音';
          speakBtn.setAttribute('aria-label', item.word + ' の発音を聞く');
          speakBtn.addEventListener('click', function () {
            speakWord(item.word, speakBtn);
          });
          top.appendChild(speakBtn);
        }

        const note = document.createElement('p');
        note.className = 'review-note';
        note.textContent = item.exampleEn + '（' + item.exampleJa + '）';

        li.appendChild(top);
        li.appendChild(note);
        el.reviewList.appendChild(li);
      });
    }

    renderLevelCards();
    showScreen(el.screenResult);
  }

  // イベント登録・初期化
  function bindEvents() {
    el.btnStartQuiz.addEventListener('click', function () {
      startQuiz(state.selectedLevel);
    });

    el.btnQuitQuiz.addEventListener('click', function () {
      renderLevelCards();
      showScreen(el.screenStart);
    });

    el.btnSpeak.addEventListener('click', function () {
      const q = state.questions[state.currentIndex];
      if (q && q.item) {
        speakWord(q.item.word, el.btnSpeak);
      }
    });

    el.btnNext.addEventListener('click', goNext);

    el.btnRetry.addEventListener('click', function () {
      startQuiz(state.selectedLevel);
    });

    el.btnBackStart.addEventListener('click', function () {
      renderLevelCards();
      showScreen(el.screenStart);
    });

    // キーボード操作サポート（1〜4で回答、Enterで次へ）
    document.addEventListener('keydown', function (event) {
      if (!el.screenQuiz.classList.contains('is-active')) return;
      if (!state.answered) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3 };
        if (Object.prototype.hasOwnProperty.call(keyMap, event.key)) {
          handleAnswer(keyMap[event.key]);
        }
      } else if (event.key === 'Enter') {
        event.preventDefault();
        goNext();
      }
    });
  }

  function init() {
    state.speechSupported = detectSpeechSupport();
    renderLevelCards();
    bindEvents();
    trackEvent('game_app_loaded', { game_name: 'vocab_quiz' });
  }

  init();
})();
